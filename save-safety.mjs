// Recovery history only: this module never writes the primary save key.
// Callers must select the scope of the account that owns the current payload.
const LIMIT=3;
const copy=value=>JSON.parse(JSON.stringify(value));
const canonical=value=>{
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).filter(key=>key!=='savedAt').sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';
  return JSON.stringify(value);
};
const identity=text=>{
  // A stable content identifier, not a security signature. Full canonical
  // content is also compared before deduplication.
  let first=0x811c9dc5,second=0x9e3779b9;
  for(let i=0;i<text.length;i++){
    const code=text.charCodeAt(i);
    first=Math.imul(first^code,16777619);
    second=Math.imul(second^code,2246822519);
  }
  return 'snapshot-'+(first>>>0).toString(16).padStart(8,'0')+(second>>>0).toString(16).padStart(8,'0')+'-'+text.length.toString(36);
};
const byteLength=text=>typeof TextEncoder==='function'?new TextEncoder().encode(text).length:text.length*2;
const metadata=entry=>({id:entry.id,reason:entry.reason,capturedAt:entry.capturedAt,bytes:entry.bytes});
const storageError=error=>error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED'||[22,1014].includes(error?.code)
  ?'Not enough storage for a recovery snapshot. Your existing saves were kept.'
  :'Recovery storage is unavailable. Your existing saves were kept.';

/**
 * Three distinct, validated, account-scoped recovery snapshots.
 *
 * Methods always return result objects; no payload is logged. `list()` and
 * `latest()` expose metadata only. `capture()` stores exact JSON data but
 * deduplicates semantically identical data with different object-key order or
 * `savedAt` timestamps. `force` refreshes that snapshot without duplicating it.
 *
 * `restore(id)` only prepares a recovery: it returns a fresh validated payload
 * and first protects a valid current primary save. The caller must explicitly
 * apply the payload. `currentBackup.raw` permits caller-controlled rollback;
 * treat it as private save data, never a log message.
 */
export class SaveSafety {
  constructor({storage,key,validate,scope='guest'}={}){
    this.storage=storage;this.key=key;this.validate=validate;this.scope=scope;
    this._status={state:'idle',message:'Recovery is ready.',at:null};
    this._configurationError=null;
    try{
      if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof key!=='string'||!key||typeof validate!=='function'||typeof scope!=='string'||!scope)throw Error();
      this.recoveryKey=key+':recovery-v1:'+encodeURIComponent(scope);
    }catch{this._configurationError='Recovery storage is not configured.';this._setStatus('error',this._configurationError);}
  }

  get status(){return {...this._status};}

  _setStatus(state,message){this._status={state,message,at:new Date().toISOString()};}
  _failure(error,extra={}){this._setStatus('error',error);return {ok:false,error,...extra};}

  _payload(payload){
    try{
      const raw=JSON.stringify(payload);
      if(typeof raw!=='string')return null;
      const data=JSON.parse(raw);
      // A validator cannot mutate the exact data that will be preserved.
      if(this.validate(JSON.parse(raw))!==true)return null;
      const content=canonical(data);
      return {payload:data,raw,content,id:identity(content),bytes:byteLength(raw)};
    }catch{return null;}
  }

  _read(){
    if(this._configurationError)return {ok:false,error:this._configurationError,unavailable:true,entries:[]};
    let raw;
    try{raw=this.storage.getItem(this.recoveryKey);}catch(error){return {ok:false,error:storageError(error),unavailable:true,entries:[]};}
    if(raw===null)return {ok:true,raw:null,entries:[],damaged:0};
    let envelope;
    try{envelope=JSON.parse(raw);}catch{return {ok:false,error:'Recovery history is damaged.',raw,entries:[],damaged:true};}
    if(envelope?.version!==1||!Array.isArray(envelope.entries))return {ok:false,error:'Recovery history is damaged.',raw,entries:[],damaged:true};
    const entries=[],ids=new Set();let damaged=0;
    for(const candidate of envelope.entries){
      const data=this._payload(candidate?.payload);
      if(!data||candidate.id!==data.id||typeof candidate.reason!=='string'||typeof candidate.capturedAt!=='string'||!Number.isFinite(Date.parse(candidate.capturedAt))){damaged++;continue;}
      if(ids.has(candidate.id)){damaged++;continue;}
      ids.add(candidate.id);
      if(entries.length<LIMIT)entries.push({...metadata(candidate),bytes:data.bytes,payload:data.payload,content:data.content});
    }
    return {ok:true,raw,entries,damaged};
  }

  list(){
    try{
      const history=this._read();
      if(!history.ok)return this._failure(history.error,{entries:[]});
      return {ok:true,entries:history.entries.map(metadata),...(history.damaged?{warning:'Some damaged recovery snapshots were skipped.'}:{})};
    }catch{return this._failure('Recovery history could not be read.',{entries:[]});}
  }

  latest(){
    const result=this.list();
    return result.ok?{ok:true,entry:result.entries[0]||null,...(result.warning?{warning:result.warning}:{})}:{...result,entry:null};
  }

  capture(payload,reason='Autosave',{force=false}={}){
    try{
      if(this._configurationError)return this._failure(this._configurationError);
      const data=this._payload(payload);
      if(!data)return this._failure('Save data is invalid. No recovery snapshot was written.');
      const history=this._read();
      if(history.unavailable)return this._failure(history.error);
      const matching=history.entries.find(entry=>entry.id===data.id);
      if(matching&&matching.content!==data.content)return this._failure('This recovery snapshot could not be identified safely.');
      if(matching&&!force){
        this._setStatus('saved','Recovery is up to date.');
        return {ok:true,id:matching.id,skipped:true,entry:metadata(matching)};
      }
      const label=typeof reason==='string'?reason.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,100):'';
      const entry={id:data.id,reason:label||'Autosave',capturedAt:new Date().toISOString(),bytes:data.bytes,payload:data.payload};
      const entries=[entry,...history.entries.filter(previous=>previous.id!==data.id).map(({content,...previous})=>previous)].slice(0,LIMIT);
      const next=JSON.stringify({version:1,entries});
      this._setStatus('saving','Saving a recovery snapshot…');
      // Web Storage setItem is atomic: a failed replacement retains the whole
      // previous envelope. Never remove an old entry to make room beforehand.
      try{this.storage.setItem(this.recoveryKey,next);}catch(error){return this._failure(storageError(error));}
      try{
        if(this.storage.getItem(this.recoveryKey)!==next)return this._failure('The recovery snapshot could not be verified.');
      }catch{return this._failure('The recovery snapshot could not be verified.');}
      this._setStatus('saved','Recovery snapshot saved.');
      return {ok:true,id:entry.id,skipped:false,entry:metadata(entry),...(history.damaged?{warning:'Damaged recovery history was replaced only after the new snapshot was saved.'}:{})};
    }catch{return this._failure('The recovery snapshot could not be saved. Your primary save was not changed.');}
  }

  restore(id){
    try{
      if(typeof id!=='string'||!id)return this._failure('Choose a recovery snapshot first.');
      const history=this._read();
      if(!history.ok)return this._failure(history.error);
      const target=history.entries.find(entry=>entry.id===id);
      if(!target)return this._failure('That recovery snapshot is unavailable or damaged.');
      const selected=this._payload(target.payload);
      if(!selected)return this._failure('That recovery snapshot is no longer valid.');
      let raw;
      try{raw=this.storage.getItem(this.key);}catch{return this._failure('Your current save could not be read. Recovery was not prepared.');}
      let current=null;
      if(raw!==null){try{current=this._payload(JSON.parse(raw));}catch{}}
      let currentBackup=null,warning;
      if(current){
        const protectedSave=this.capture(current.payload,'Before recovery',{force:true});
        if(!protectedSave.ok)return this._failure('Your current save could not be protected. Recovery was not prepared.');
        currentBackup={...protectedSave.entry,raw,storageKey:this.recoveryKey};
      }else if(raw!==null)warning='Your current save is damaged. It was left unchanged; the selected recovery is valid.';
      this._setStatus('idle','Recovery is prepared. Your current save has not been replaced.');
      return {ok:true,id:target.id,payload:copy(selected.payload),currentBackup,...(warning?{warning}:{})};
    }catch{return this._failure('Recovery could not be prepared. Your current save was not changed.');}
  }
}
