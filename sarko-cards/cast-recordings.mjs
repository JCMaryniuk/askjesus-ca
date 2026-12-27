import {closingVoices} from './finale.js'
import {lessons} from "./lesson.js"
// Run from the repository root. Never include keys in the browser build.
import {voiceScript,encounters} from './story.js'
import {readFileSync,existsSync,mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
const dir=new URL('./voice/',import.meta.url)
const tasks=new Map([...voiceScript(),...closingVoices])
const lesson=Object.values(lessons).flat()
const roles=['Narrator','Cassiel',...encounters.slice(0,11).map(row=>row[0])]
const preferred=['Brian','Eric','Liam','Daniel','Arnold','River','Charlotte','Callum','Jessica','Charlie','Patrick','Roger','Aria']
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
 const id=overrides[role]||manifest.roles[role]
 const v=voices.find(v=>id?v.voice_id===id:v.category==='premade'&&first(v.name)===first(preferred[i]))
 if(!v||occupied.has(v.voice_id)||usedNames.has(first(v.name))){
  if(id)throw Error('Unavailable or duplicate voice for '+role)
  continue
 }
 assignments[role]=v;occupied.add(v.voice_id);usedNames.add(first(v.name))
}
for(const role of roles){
 if(assignments[role])continue
 const v=voices.find(v=>v.category==='premade'&&!occupied.has(v.voice_id)&&!usedNames.has(first(v.name)))
 if(!v)throw Error('Distinct cast incomplete. Add a separate voice for '+role+' in ElevenLabs.')
 assignments[role]=v;occupied.add(v.voice_id);usedNames.add(first(v.name))
}
for(const [role,v] of Object.entries(assignments)){
 manifest.roles[role]=v.voice_id
 console.log(role+' — '+v.name)
}
const castIDs=new Set(Object.values(assignments).map(v=>v.voice_id))
for(const role of new Set([...lesson,...closingVoices.values()].filter(([role])=>!roles.includes(role)).map(row=>row[0]))){
 const matches=voices.filter(v=>manifest.roles[role]?v.voice_id===manifest.roles[role]:v.name.trim().toLowerCase()===old[role].toLowerCase())
 if(matches.length!==1||castIDs.has(matches[0].voice_id))throw Error("Missing or duplicate campaign voice for "+role)
 manifest.roles[role]=matches[0].voice_id;castIDs.add(matches[0].voice_id)
 console.log(role+" — "+matches[0].name)
}
if(lesson.some(([role])=>!manifest.roles[role]))throw Error("Incomplete campaign voice match")
lesson.forEach((row,i)=>tasks.set("lesson-"+i+".mp3",row))
const queue=[]
for(const [file,[role,text]] of tasks){
 const id=manifest.roles[role]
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
