// Gentle score transitions. Dialogue ducking updates the target during a fade.
const players=new WeakMap();
const stateFor=audio=>{if(!players.has(audio))players.set(audio,{target:.24,revision:0,fading:false});return players.get(audio);};
export function setScoreLevel(audio,volume){const state=stateFor(audio);state.target=Math.max(0,Math.min(1,volume));if(!state.fading)audio.volume=state.target;}
export function stopScore(audio){const state=stateFor(audio);state.revision++;state.fading=false;audio.pause();}
export async function transitionScore(audio,url,allowed=()=>true){
 const state=stateFor(audio),revision=++state.revision;state.fading=true;
 const fade=(from,to,duration)=>new Promise(resolve=>{const start=performance.now();const step=now=>{if(revision!==state.revision||!allowed()){resolve(false);return;}const amount=Math.min(1,(now-start)/duration);audio.volume=Math.max(0,Math.min(1,from+(to()-from)*amount));if(amount<1)requestAnimationFrame(step);else resolve(true);};requestAnimationFrame(step);});
 if(audio.getAttribute('src')&&!audio.paused&&!await fade(audio.volume,()=>0,180))return;
 if(revision!==state.revision||!allowed()){state.fading=false;return;}
 audio.src=url;audio.loop=true;audio.volume=0;
 try{await audio.play();}catch{state.fading=false;return;}
 await fade(0,()=>state.target,360);if(revision===state.revision)state.fading=false;
}
