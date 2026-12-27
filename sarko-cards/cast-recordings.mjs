import {closingVoices} from './finale.js'
import {lessons} from "./lesson.js"
// Run from the repository root. Never include keys in the browser build.
import {voiceScript,encounters} from './story.js'
import {readFileSync,existsSync,mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
const dir=new URL('./voice/',import.meta.url)
const tasks=new Map([...voiceScript(),...closingVoices])
import {campaignPages} from './campaign.js'
for(let total=0;total<=10;total++){
 const pages=campaignPages({total,end:total===10?'First Light restored':''})
 pages.forEach((scene,i)=>{
  if(!scene.track)tasks.set('page-book-'+total+'-'+i+'.mp3',['Narrator',scene.words])
  else if(tasks.get(scene.track)?.[1]!==scene.words)throw Error('Narration mismatch '+scene.track)
  if(scene.epilogue)tasks.set('page-epilogue.mp3',['Narrator',scene.epilogue])
 })
}
tasks.set('page-rest.mp3',['Narrator','The lantern dims, but hope remains. Rest, heroes. The road will be here when you return.'])
const lesson=Object.values(lessons).flat()
const roles=['Narrator',...encounters.slice(0,11).map(row=>row[0]),'Cassiel']
const preferred=['Brian','Liam','Daniel','Arnold','River','Charlotte','Callum','Jessica','Charlie','Patrick','Roger','Aria','George']
const hash=s=>createHash('sha256').update(s).digest('hex')
const old=JSON.parse(readFileSync(new URL('../assets/dialogue/voice-cast.json',import.meta.url))).cast
const key=process.env.ELEVENLABS_API_KEY
const overrides=JSON.parse(process.env.SARKO_VOICE_IDS||'{}')
const first=s=>s.toLowerCase().trim().split(/[ ,–—-]/)[0]
const usedNames=new Set(Object.values(old).map(first))
const headers={'xi-api-key':key,'Content-Type':'application/json'}
const manifestURL=new URL('cast-index.json',dir)
const manifest=existsSync(manifestURL)?JSON.parse(readFileSync(manifestURL)):{roles:{},clips:{}}
console.log(tasks.size+' scripted clips for '+roles.length+' distinct voices')
if(!key)throw Error('Set ELEVENLABS_API_KEY in the private recording environment.')
const voices=[]
let after
do{
 const url=new URL('https://api.elevenlabs.io/v2/voices')
 url.searchParams.set('page_size','100')
 if(after)url.searchParams.set('next_page_token',after)
 const r=await fetch(url,{headers})
 if(!r.ok)throw Error('ElevenLabs voice list unavailable. HTTP '+r.status)
 const page=await r.json()
 voices.push(...page.voices)
 after=page.has_more?page.next_page_token:null
}while(after)
const occupied=new Set(voices.filter(v=>usedNames.has(first(v.name))).map(v=>v.voice_id))
const assignments={}
for(const [i,role] of roles.entries()){
 const id=manifest.roles[role]||overrides[role]
 const v=voices.find(v=>id?v.voice_id===id:v.category==='premade'&&first(v.name)===first(preferred[i]))
 if(!v||occupied.has(v.voice_id)||usedNames.has(first(v.name))){
  if(id)throw Error('Unavailable or duplicate voice for '+role)
  continue
 }
 assignments[role]=v;occupied.add(v.voice_id);usedNames.add(first(v.name))
}
for(const role of roles){
 if(assignments[role])continue
 let v=voices.find(v=>v.category==='premade'&&!occupied.has(v.voice_id)&&!usedNames.has(first(v.name)))
 if(!v&&role==='Cassiel'){
  v=voices.find(x=>x.name==='Cassiel - SARKO'&&!occupied.has(x.voice_id))
  if(!v&&process.argv.includes('--render')){
   const voice_description='Warm weathered older male with a soft gravelly baritone, clear Canadian English, relaxed pacing, dry humor underneath deep emotion as he greets an old friend. Quiet clean studio recording.'
   const post=async(path,body)=>{
    const r=await fetch('https://api.elevenlabs.io/v1/text-to-voice'+path,{method:'POST',headers,body:JSON.stringify(body)})
    if(!r.ok){console.log('Cassiel design '+path+' HTTP '+r.status);return}
    return r.json()
   }
   const sample=await post('/design',{voice_description,auto_generate_text:true})
   const generated_voice_id=sample?.previews?.[0]?.generated_voice_id
   if(generated_voice_id)v=await post('',{voice_description,voice_name:'Cassiel - SARKO',generated_voice_id})
  }
  if(!v?.voice_id){
   console.log('Cassiel pending; recording the rest of the cast')
   for(const [file,[who]] of tasks)if(who==='Cassiel')tasks.delete(file)
   continue
  }
 }
 if(!v)throw Error('Distinct cast incomplete. Add a separate voice for '+role+' in ElevenLabs.')
 assignments[role]=v;occupied.add(v.voice_id);usedNames.add(first(v.name))
}
for(const [role,v] of Object.entries(assignments)){
 manifest.roles[role]=v.voice_id
 console.log(role+' — '+v.name)
}
const castIDs=new Set(Object.values(assignments).map(v=>v.voice_id))
for(const role of new Set([...lesson,...closingVoices.values()].filter(([role])=>!roles.includes(role)).map(row=>row[0]))){
 const matches=voices.filter(v=>manifest.roles[role]?v.voice_id===manifest.roles[role]:first(v.name)===first(old[role]))
 if(matches.length!==1||castIDs.has(matches[0].voice_id))throw Error("Missing or duplicate campaign voice for "+role)
 manifest.roles[role]=matches[0].voice_id;castIDs.add(matches[0].voice_id)
 console.log(role+" — "+matches[0].name)
}
if(lesson.some(([role])=>!manifest.roles[role]))throw Error("Incomplete campaign voice match")
lesson.forEach((row,i)=>tasks.set("lesson-"+i+".mp3",row))
const queue=[]
for(const [file,[role,text]] of tasks){
 const id=manifest.roles[role]
 if(!id)throw Error("Missing locked voice for "+role)
 const digest=hash(JSON.stringify([id,text]))
 if(manifest.clips[file]===digest&&existsSync(new URL(file,dir)))continue
 queue.push({file,role,id,text,digest})
}
console.log(queue.length+' recordings, '+queue.reduce((n,t)=>n+t.text.length,0)+' characters')
if(!process.argv.includes('--render'))process.exit(0)
mkdirSync(dir,{recursive:true})
for(const {file,role,id,text,digest} of queue){
 const url='https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(id)+'?output_format=mp3_44100_128'
 const r=await fetch(url,{method:'POST',headers,body:JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:role==='Narrator'?.42:.5,similarity_boost:.8,style:.15,use_speaker_boost:true}})})
 if(!r.ok||!r.headers.get('content-type')?.startsWith('audio/'))throw Error('Recording failed at '+file+' HTTP '+r.status)
 const bytes=new Uint8Array(await r.arrayBuffer())
 if(bytes.length<1200)throw Error('Incomplete clip '+file)
 const tmp=new URL(file+'.part',dir)
 writeFileSync(tmp,bytes);renameSync(tmp,new URL(file,dir))
 manifest.clips[file]=digest
 writeFileSync(manifestURL,JSON.stringify(manifest,null,2)+'\n')
 console.log('Recorded '+file)
}
