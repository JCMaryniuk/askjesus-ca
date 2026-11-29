// Provider-independent synchronization. Never infer ownership from an email.
export class CloudSync {
  constructor({api,storage,capture,apply,valid,changed=()=>{}}) {
    Object.assign(this,{api,storage,capture,apply,valid,changed});
    this.user=null;this.record=null;this.remote=null;this.status='guest';this.busy=false;this.generation=0;
  }
  read(key){if(key==='sarko-cloud-recovery')return this.recoveryPayload();try{return JSON.parse(this.storage.getItem(key));}catch{return null;}}
  put(key,value){this.storage.setItem(key,JSON.stringify(value));}
  key(){return 'sarko-cloud-cache:'+this.user.id;}
  notify(status){this.status=status;this.changed();}
  payloadOwner(payload){const owner=payload?.files?.recoveryOwner??payload?.recoveryOwner;return typeof owner==='string'&&owner?owner:null;}
  recoveryScope(){return this.user?.id||this.payloadOwner(this.capture())||this.read('sarko-cloud-active')||'guest';}
  rememberRecovery(payload,owner){
    if(!this.valid(payload)||typeof owner!=='string'||!owner)throw Error('Recovery ownership is unavailable.');
    if(this.payloadOwner(payload)&&this.payloadOwner(payload)!==owner)throw Error('Recovery ownership does not match these files.');
    this.put('sarko-cloud-recovery:'+encodeURIComponent(owner),{version:1,owner,payload});
  }
  recoveryPayload(owner){
    try{
      const expected=this.recoveryScope();owner??=expected;
      if(typeof owner!=='string'||!owner||owner!==expected)return null;
      const entry=this.read('sarko-cloud-recovery:'+encodeURIComponent(owner));
      if(entry?.version===1&&entry.owner===owner&&this.valid(entry.payload)&&(!this.payloadOwner(entry.payload)||this.payloadOwner(entry.payload)===owner))return structuredClone(entry.payload);
      // Old global recovery files have no reliable historical owner unless
      // they carry explicit ownership metadata. Never infer that owner from
      // whichever account happens to be signed in now.
      let legacy;try{legacy=JSON.parse(this.storage.getItem('sarko-cloud-recovery'));}catch{}
      if(this.valid(legacy)&&this.payloadOwner(legacy)===owner)return structuredClone(legacy);
      if(owner==='guest'){
        const guest=this.read('sarko-guest-backup');
        if(this.valid(guest)&&this.payloadOwner(guest)==='guest')return structuredClone(guest);
      }
      return null;
    }catch{return null;}
  }
  applyOwned(payload,owner){
    const result=this.apply(payload,owner);
    if(result===false||result?.ok===false)throw Error('The save could not be applied. Your previous files were kept.');
    const applied=this.capture();
    if(!this.valid(applied)||this.payloadOwner(applied)&&this.payloadOwner(applied)!==owner)throw Error('The save owner could not be verified.');
    // Ownership flags follow the successful primary-file transaction, never
    // precede it. The primary payload's explicit owner remains authoritative
    // if local storage later refuses the flag/cache write.
    if(owner==='guest')this.storage.removeItem('sarko-cloud-active');
    else this.put('sarko-cloud-active',owner);
    return applied;
  }
  matchesUser(payload){const owner=this.payloadOwner(payload);return !owner||owner===this.user?.id;}
  async connect(user){
    const generation=++this.generation;
    this.user=user;this.record=null;this.remote=null;
    try{
      this.cacheUnverifiedProgress();
      const current=this.capture(),owner=this.payloadOwner(current)||this.read('sarko-cloud-active')||'guest';
      if(owner!=='guest'&&owner!==user.id){
        const guest=this.read('sarko-guest-backup');
        if(!guest||!this.valid(guest))throw Error('The guest files are unavailable. Your current account files were kept.');
        this.applyOwned(guest,'guest');
      }
      const currentPayload=this.capture(),currentOwner=this.payloadOwner(currentPayload)||this.read('sarko-cloud-active')||'guest';
      if(currentOwner==='guest')this.put('sarko-guest-backup',currentPayload);
      const cached=this.read(this.key());
      if(cached&&this.valid(cached.payload)){
        const adopted=this.applyOwned(cached.payload,user.id);
        const record={...cached,payload:adopted};
        this.put(this.key(),record);this.record=record;
      }
    }catch(error){
      this.record=null;this.notify('choose');throw error;
    }
    this.notify('checking');
    try{const remote=await this.api.read();if(generation!==this.generation)return;
      if(remote&&!this.valid(remote.payload))throw Error('Cloud save is not compatible with this game version.');
      this.remote=remote;
      if(!this.record){this.notify('choose');return;}
      if((remote?.revision||0)!==this.record.revision){
        if(this.record.dirty)this.notify('conflict');
        else if(remote)this.useRemote();
        else this.notify('conflict');
      }else this.notify(this.record.dirty?'pending':'synced');
    }catch{if(generation===this.generation)this.notify('offline');}
  }
  useRemote(){
    if(!this.user)throw Error('Sign in before loading account files.');
    if(!this.remote||!this.valid(this.remote.payload))throw Error('No compatible cloud save.');
    this.record=null;
    try{
      const current=this.capture(),owner=this.payloadOwner(current)||this.read('sarko-cloud-active')||'guest';
      this.rememberRecovery(current,owner);
      const adopted=this.applyOwned(this.remote.payload,this.user.id);
      const record={revision:this.remote.revision,payload:adopted,dirty:false};
      this.put(this.key(),record);this.record=record;this.notify('synced');
    }catch(error){this.record=null;this.notify('choose');throw error;}
  }
  async useLocal(){
    if(!this.user)throw Error('Sign in before adopting device files.');
    this.record=null;
    try{
      const current=this.capture();
      if(!this.valid(current))throw Error('The device files are not compatible.');
      if(this.remote?.payload){
        // The authenticated provider row belongs to this user even if a
        // pre-ownership release uploaded a stale metadata label.
        const previous=structuredClone(this.remote.payload);
        if(previous.files)previous.files.recoveryOwner=this.user.id;
        else if(this.payloadOwner(previous))previous.recoveryOwner=this.user.id;
        this.rememberRecovery(previous,this.user.id);
      }else this.rememberRecovery(current,this.payloadOwner(current)||this.read('sarko-cloud-active')||'guest');
      // Uploading device files is explicit consent to adopt them into this
      // account. Apply with that owner first, then capture the adopted payload.
      const adopted=this.applyOwned(current,this.user.id);
      const record={revision:this.remote?.revision||0,payload:adopted,dirty:true};
      this.put(this.key(),record);this.record=record;
    }catch(error){this.record=null;this.notify('choose');throw error;}
    this.notify('pending');await this.flush();
  }
  localSaved(){
    if(!this.user){this.cacheUnverifiedProgress();return;}
    if(!this.record||this.status==='choose')return;
    const payload=this.capture();if(!this.valid(payload)||!this.matchesUser(payload)||!this.matchesUser(this.record.payload))return;
    this.record.payload=payload;this.record.dirty=true;this.put(this.key(),this.record);
    if(!['conflict','checking'].includes(this.status))this.notify('pending');
  }
  // Expired login or offline reload must still retain changes under the
  // original account's local cache. This never grants authenticated access.
  cacheUnverifiedProgress(){
    const payload=this.capture(),active=this.payloadOwner(payload)||this.read('sarko-cloud-active');if(typeof active!=='string'||active==='guest')return;
    const key='sarko-cloud-cache:'+active,record=this.read(key);
    if(!record||!this.valid(record.payload)||!this.valid(payload))return;
    if(JSON.stringify(record.payload)!==JSON.stringify(payload)){
      record.payload=payload;record.dirty=true;this.put(key,record);
    }
  }
  async flush(){
    if(this.busy||!this.user||!this.record||!this.record.dirty||['conflict','choose','checking'].includes(this.status))return;
    if(!this.matchesUser(this.record.payload)||!this.matchesUser(this.capture())){this.record=null;this.notify('choose');return;}
    this.busy=true;const generation=this.generation;const record=this.record;const payload=structuredClone(record.payload);
    try{const result=await this.api.write(record.revision,payload);if(generation!==this.generation)return;
      if(!result.ok){this.remote=await this.api.read();if(generation!==this.generation)return;this.notify('conflict');return;}
      record.revision=result.revision;record.dirty=JSON.stringify(record.payload)!==JSON.stringify(payload);
      this.put(this.key(),record);this.notify(record.dirty?'pending':'synced');
    }catch{if(generation===this.generation)this.notify('offline');}
    finally{this.busy=false;}
  }
  disconnect(){
    ++this.generation;this.user=null;this.record=null;this.remote=null;
    try{
      this.cacheUnverifiedProgress();
      const guest=this.read('sarko-guest-backup');
      if(guest&&this.valid(guest))this.applyOwned(guest,'guest');
      else if(this.payloadOwner(this.capture())&&this.payloadOwner(this.capture())!=='guest')throw Error('The guest files are unavailable. Your account files were kept on this device.');
      else this.storage.removeItem('sarko-cloud-active');
    }catch(error){this.notify('offline');throw error;}
    this.notify('guest');
  }
}
