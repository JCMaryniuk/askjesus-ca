// Run with node --import ./test-company.mjs test-isaac.mjs to use the campaign test loader.
import assert from 'node:assert/strict'
import {heroes,start,restoreHeroNames,bookScenes} from './sarko-cards/game.js'
import {campaignPages} from './sarko-cards/campaign.js'
import {ending,closingVoices} from './sarko-cards/finale.js'
import {title,fromTable,newBook} from './sarko-cards/company-rules.js'
assert.equal(title(3),'Isaac')
assert.deepEqual(heroes.map((h,i)=>title(i)),heroes.map(h=>h[0]))
const team=[0,3,6,4]
const save=start(team,'Campaign',4,456)
assert.equal(save.party[1].name,'Isaac')
save.total=6
save.log=['Isaac blocks.','Sarko heals Isaac.']
const old=JSON.parse(JSON.stringify(save).replaceAll('Isaac','Magnar'))
restoreHeroNames(old)
restoreHeroNames(old)
assert.deepEqual(old,save)
assert.deepEqual(fromTable(old).ids,team)
assert.equal(fromTable(old).step,6)
assert.deepEqual(newBook(team).ids,team)
const pages=Array.from({length:11},(_,total)=>campaignPages({total,end:total===10?'First Light restored':null})).flat()
assert.doesNotMatch(JSON.stringify([pages,ending,bookScenes,[...closingVoices]]),/Magnar/)
assert.equal(closingVoices.get('page-end-14-0.mp3')[1],'You will help establish strongholds of protection.')
console.log('Isaac checked across',pages.length,'pages, existing and new saves, hero list and finale')
