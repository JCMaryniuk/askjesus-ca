import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pages} from './story.js'
import {frame,lifePanel,selectSkill} from './life-view.js'
import {heroes} from './game.js'
test('27 story scenes follow the correct page and route',()=>{
 for(const branch of [0,1]){
  let n=0
  for(let total=0;total<=10;total++)for(const page of pages({total,end:total===10?'First Light restored':null,story:{route:[branch,branch]}})){
   assert.equal(page[5],n++)
   if(page[1]==='The Apostle')assert.equal(page[5],7)
  }
  assert.equal(n,27)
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
