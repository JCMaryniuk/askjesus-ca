import {test} from 'node:test'
import assert from 'node:assert/strict'
import {act,start,continueRun,learned,canClimb,weaponAttack,shieldBonus,tameNeed,skillLimit} from './game.js'
import {storyFiles,skillVoices} from './story.js'
const team=id=>start([id],'Campaign',1,'loadout')
const play=(s,action,card=-1,more={})=>act(s,{seat:0,ally:0,action,card,...more})
test('Dual weapons, shield restrictions, Fruit swaps and Auto',()=>{
 for(let id=0;id<8;id++){
  const s=team(id),h=s.party[0]
  h.packGear=[id,id,24,25,8,9]
  assert(play(s,'Equip',129))
  assert.equal(weaponAttack(h),[1,4].includes(id)?6:3)
  assert.equal(shieldBonus(h),[0,4].includes(id)?3:0)
  assert.equal(h.fruit,8)
  assert(play(s,'Equip',105))
  assert(h.manual&&h.packGear.includes(8))
  assert.equal(h.fruit,9)
  assert.equal(s.turn,0)
  if(![0,4].includes(id))assert(!play(s,'Equip',88))
  if(![1,4].includes(id))assert(!play(s,'Equip',32+id))
 }
})
test('Story gifts, unique picks, independent rest and exact Survival transfer',()=>{
 const s=team(4),h=s.party[0]
 assert(!play(s,'LearnSkill',1))
 s.total=3;assert(play(s,'LearnSkill',1));assert(!play(s,'LearnSkill',2))
 s.total=6;assert(!play(s,'LearnSkill',1));assert(play(s,'LearnSkill',2))
 assert.deepEqual(learned(h),[0,1,2])
 s.foe.hp=s.foe.max=500;h.hp=h.max=80
 assert(play(s,'Skill',-1,{cast:2}));assert(!play(s,'Skill',-1,{cast:2}))
 assert(play(s,'Skill',-1,{cast:1}));assert(!play(s,'Skill',-1,{cast:3}))
 Object.assign(h,{atk:3,def:4,bonus:8,shield:2,weapon:4,offhand:4,guardItem:25,pet:{id:9,level:2},fruit:10})
 const before=structuredClone(h)
 s.end='First Light restored';assert(continueRun(s));assert.equal(skillLimit(s),3)
 for(const k of ['atk','def','max','hp','bonus','shield','weapon','offhand','guardItem','pet','fruit','active','extraSkills','resting','damage','help','plans'])assert.deepEqual(h[k],before[k])
})
test('Cooking and taming bonuses',()=>{
 const s=team(0);s.party[0].hand=[17]
 assert(play(s,'Use',0,{cooking:5}));assert.equal(s.party[0].bonus,8)
 assert.deepEqual([0,1,4].map(l=>tameNeed(11,0,50,l)),[5,4,3])
})
test('No jump for close encounters or free loot for a jump',()=>{
 const s=start([0,1,2,3],'Survival',4,'trial')
 for(const h of s.party)h.atk=25
 for(const h of s.party)delete h.deck
 const snap=JSON.stringify(s)
 assert(canClimb(s));assert.equal(JSON.stringify(s),snap)
 s.foe.hp=400;s.foe.power=16
 assert(!canClimb(s));assert(!play(s,'Climb',10))
 Object.assign(s,JSON.parse(snap))
 assert(play(s,'Climb',10));assert.equal(s.w,11);assert(s.unranked);assert.equal(s.total,0);assert(!canClimb(s))
})
test('Only cast recordings are served',()=>{
 assert.equal(skillVoices.length,8)
 assert(storyFiles.length>=27&&storyFiles.every(x=>/^opening-[\w-]+\.mp3$/.test(x)))
})
test('Empty bags can win or miss a boss or normal capture with unchanged dice',()=>{
 for(const boss of [true,false]){
  const outcomes=new Set()
  for(let k=0;k<48;k++){
   const s=start([0],boss?'Challenge':'Survival',1,'empty'+k,11)
   if(boss){
    play(s,'Gather');s.foe.hp=1;play(s,'Strike')
    assert(s.bossOffer)
   }
   s.party[0].hand=[]
   assert(play(s,'Tame',1,{taming:1}))
   const {roll,tame}=s.last
   assert.equal(tame.spent,0)
   if(boss)assert.equal(tame.need,4)
   assert.equal(tame.won,roll>=tame.need)
   outcomes.add(tame.won)
  }
  assert.equal(outcomes.size,2)
 }
})
test('Extra Attack scales skills and both HP pools help a heal',()=>{
 const s=start([0,1],'Campaign',2,'heals')
 const [h,x]=s.party
 h.max=20;x.max=25;x.hp=1
 s.foe.power=0;s.foe.hp=80
 assert(play(s,'Skill',-1,{ally:1}))
 assert.equal(x.hp,11)
 const w=team(1)
 Object.assign(w.party[0],{atk:4,weapon:1,offhand:1})
 w.foe.hp=60
 assert(play(w,'Skill'))
 assert.equal(w.foe.hp,45)
})
