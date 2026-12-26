import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pages,storyArt,encounters,voiceScript,storyFiles,narrationKey} from './story.js'
import {frame,lifePanel,selectSkill} from './life-view.js'
import {heroes,bosses} from './game.js'
test('28 story scenes follow the correct page and route',()=>{
 for(const branch of [0,1]){
  let n=0
  for(let total=0;total<=10;total++)for(const page of pages({total,end:total===10?'First Light restored':null,story:{route:[branch,branch]}})){
   assert.equal(page[5],n===2?27:n>2?n-1:n)
   n++
   assert.equal(voiceScript().get(narrationKey(page[5],[branch,branch]))[1],page[2])
   assert(storyFiles.includes(page[6]))
   if(page[1]==='The Apostle')assert.equal(page[5],7)
  }
  assert.equal(n,28)
 }
})
test('Every hero has seven scenes and three distinct taming stages',()=>{
 for(let heroId=0;heroId<8;heroId++){
  const opts={heroId,id:'test'+heroId,slot:1,mine:true,name:heroes[heroId][0],reward:'shield'}
  const menu=lifePanel({step:0,score:0},opts)
  assert.equal(menu.match(/class="plate"/g).length,7)
  for(let i=0;i<7;i++){
   selectSkill(i)
   const view=lifePanel({step:0,score:0},opts)
   assert(view.includes(frame(heroId,i)[0]+'.webp'))
   if(heroId)assert.equal(frame(heroId,i)[0],'hero'+heroId)
   for(let step=0;step<6;step++){
    const [sheet,k]=frame(heroId,i,{step,phase:'active'})
    assert(k>=0&&k<9)
    if(heroId)assert(['closeArt','hero'+heroId].includes(sheet))
   }
  }
  assert.equal(new Set([{}, {step:1}, {phase:'won'}].map(a=>frame(heroId,6,a).join())).size,3)
 }
})
test('Sarko is the lion in the flood and training, Levi appears in The Apostle',()=>{
 for(const hero of heroes){
  const sequence=[0,1,2].flatMap(total=>pages({total,story:{route:[]},party:[hero]}))
  assert.equal(sequence[0][3],'Sarko')
  assert.equal(storyArt(sequence[0][5]),'unmarked.webp')
  assert.equal(storyArt(sequence[1][5]),'morning.webp')
  assert(!/shield|armour/i.test(sequence[1][2]))
  assert.equal(storyArt(sequence[2][5]),'armour.webp')
  assert.match(sequence[2][2],/shield/)
  for(const p of sequence.slice(3,6))assert.equal(storyArt(p[5]),'sarko-origin.webp')
  const levi=sequence.find(p=>p[1]==='The Apostle')
  assert.equal(levi[3],'Levi')
  assert.equal(storyArt(levi[5]),'chapter1.webp')
 }
})
test('Every boss has a story, its own line and a recorded reply',()=>{
 assert.deepEqual(encounters.map(x=>x[0]),bosses)
 const script=voiceScript()
 assert.equal(script.size,54)
 for(const [i,[name,story,lead,reply]] of encounters.entries()){
  assert.equal(script.get('boss-'+i+'.mp3')[1],story)
  assert.notEqual(lead[0],reply[0])
  assert(storyFiles.includes(reply[2]))
  if(i<11)assert.deepEqual(script.get(lead[2]),[name,lead[1]])
  else assert(storyFiles.includes(lead[2]))
 }
})
