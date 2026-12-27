import {heroes,bosses,skills,moves} from './game.js'

// Keep save IDs independent of filenames. Rows follow Card Arena's hero order.
const heroMoves=[
 ['miraculous_heal','radiant_mark','sanctuary','light_of_renewal'],
 ['opening_strike','crosswind_flurry','twin_blade_counter','courageous_witness'],
 ['resolute_cleave','stand_together','groundbreaker','mentors_measure'],
 ['stonewall_brace','earthbreaker','stand_for_another','hammer_riposte'],
 ['formation_seven','apostles_advance','rallying_command','guiding_parry'],
 ['weak_point_thrust','sweeping_guard','piercing_current','renewed_focus'],
 ['discernment','guided_bolt','sheltering_word','steadfast_counsel'],
 ['piercing_star','celestial_rain','retreating_shot','regenerative_focus']
]
const guards=['shield_guard','twin_blade_counter','guarding_lesson','stonewall_brace','guiding_parry','watchful_counter','foresight','retreating_shot']
const beasts=[...bosses,'CorruptedWolf','AshhornStag','DreadwingVulture',
 'Shadowthorn','Rockshade','Thornback','BriarClawBear','BrightCap','CrystalBackTortoise',
 'HollowWretch','StonehideRhino','VineboundGuardian','CorruptedWolf','CorruptedWolf',
 'CorruptedWolf','Thunderstone Colossus','Dawn Guardian','@Sarko','Malachar','Serpent',
 'Gorilla','Rockshade','VineboundGuardian']
// Custom encounters share animation skeletons. Keep their palette and equipment separate.
const tints={1:0x56caff,5:0xa090ff,6:0x96ebff,7:0xff6224,9:0xff8834,13:0x7d6beb,25:0x7867b2,
 26:0xc63168,27:0xb4d5ed,28:0xb8dbfa,29:0x64bc56,30:0x8f274b,31:0x391551,33:0x373240,34:0x9668ce,35:0x9935cb}
export function resolve(cast,key){
 const hero=key[0]==='h',pet=key[0]==='p',id=Number(key.slice(1))
 const name=hero?heroes[id][0]:beasts[id]
 const source=hero?cast.heroes[name]:name==='@Sarko'?cast.heroes.Sarko:cast.enemies[name]
 const tint=pet?0xffedbd:!hero&&tints[id]
 return {hero,pet,id,name,...source,...(tint?{worldTint:tint,tintStrength:pet?.64:.48,tintFloor:pet?.33:.1}:{})}
}
const variations=[
 ['attack','Shadow Pounce','Ravenous Lunge'],['Tusks','Undertow','Boar Charge'],
 ['Horn Drive','Stone Guard','Quaking Fist'],['Tidal Surge','Shell Turn','Crashing Wave'],
 ['Ice Lance','Frost Guard','Whiteout Charge'],['Wing Rake','Thunderstrike','Tempest Burst'],
 ['attack','Ice Lance','Whiteout Charge'],['Hooking Claw','Ember Guard','Molten Slam'],
 ['Quaking Fist','Stone Guard','Thunderstrike'],['Antler Run','Antler Sweep','Cinder Breath'],
 ['Rootfall','Radiant Ward','Dawn Lance'],['Rex Claw','Tail Sweep','Dragon Breath'],
 ['Heavy Strike','Shadow Ward','Corruption Wave'],['attack','Raking Swipe','Ravenous Lunge'],
 ['attack','Antler Sweep','Antler Run'],['attack','Wing Rake','Dreadwing Dive'],
 ['attack','Shadow Pounce','Thorn Burst'],['attack','DoubleFist','Boulder Throw'],
 ['attack','DoubleFist','Boar Charge'],['attack','DoubleFist','Slam'],
 ['attack','Cap Spring','Spore Burst'],['attack','Burst','Crystal Tremor'],
 ['attack','Hunger Lunge','Burst'],['attack','Horn Toss','Slam'],['Vine Snare','Swipe','Rootfall'],
 ['attack','Shadow Pounce','Dread Howl'],['attack','Ravenous Lunge','Dread Howl'],
 ['attack','Shadow Pounce','Raking Swipe'],['attack','Stone Guard','Thunderstrike'],
 ['attack','Rootfall','Dawn Lance'],['attack','radiant_mark','guardians_covenant'],
 ['attack','Rush','Heavy Strike'],['bite','sweep','venom'],['hook','guard','slam'],
 ['Boulder Throw','DoubleFist','Burst'],['attack','Vine Snare','Rootfall']
]
export function motion(entry,name){
 const {id,actions,hero}=entry
 if(hero){
  const slot=skills[id].findIndex(([label])=>label===name)
  return heroMoves[id][slot]||({Guard:guards[id],Dodge:'dodge',Heal:heroMoves[id][3],Shield:guards[id]})[name]||'attack'
 }
 const i=moves[id].indexOf(name)
 if(i>=0)return variations[id][i]
 if(Object.hasOwn(actions,name))return name
 if(entry.pet)return variations[id][2]
 if(/Ward|Guard/.test(name))return variations[id][1]
 return /Wave|Burst|Sweep|Lance|Breath|Thunder|Toss|Pounce/.test(name)?variations[id][2]:'attack'
}
