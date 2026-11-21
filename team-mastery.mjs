export const STARTER = {
  id: 'dove', name: 'Dove’s Promise', boss: 'Malachar',
  effect: 'heal', description: 'Restores the company and wards the weakest companion.',
  weak: 'HollowWretch'
};

export const TRAINING_ZONES = [
  {name:'Sunlit Meadow', art:'assets/World-Earth-2.jpg', world:0, trait:'Open ground · straightforward encounters', hp:1, attack:1, guard:0},
  {name:'Thornwood Trail', art:'assets/book/training.jpg', world:0, trait:'Tangled paths · foes hit harder', hp:.96, attack:1.15, guard:0},
  {name:'Crystal Hollow', art:'assets/book/snow.jpg', world:2, trait:'Crystal cover · tougher guards', hp:1.05, attack:.95, guard:3},
  {name:'Windwatch Bluffs', art:'assets/book/thunder.jpg', world:3, trait:'Exposed ledges · quick, hard-hitting foes', hp:.85, attack:1.22, guard:0},
  {name:'Lanternfen', art:'assets/book/shadow.jpg', world:5, trait:'Deep shadows · creatures endure longer', hp:1.20, attack:.9, guard:1}
];

const entries = [
  ['AshhornStag','Ashhorn Stag','Dawnstride','Frostveil Warden',0,'strike','Sends a swift charge of light.'],
  ['BriarClawBear','Briar Claw Bear','Shelter of the Grove','Cinder Crown',1,'ward','Shields the entire company.'],
  ['BrightCap','Bright Cap','Breath of Discernment','Icewing',0,'cleanse','Clears the fog of battle and interrupts the foe.'],
  ['CrystalBackTortoise','Crystal Back Tortoise','Crystal Covenant','Tidebound Oracle',2,'pierce','Breaks the foe’s guard.'],
  ['DreadwingVulture','Dreadwing Vulture','Wings of Watchfulness','Stormwing Herald',3,'cleanse','Interrupts a coming strike.'],
  ['HollowWretch','Hollow Wretch','Steadfast Hope','Ashhorn Inferno',4,'heal','Restores health to wounded companions.'],
  ['Rockshade','Rockshade','Rock of Refuge','Thunderstone Colossus',2,'ward','Shields the entire company.'],
  ['Shadowthorn','Shadowthorn','Light in the Shadow','Corrupted Wolf',4,'strike','Drives back darkness with a burst of light.'],
  ['StonehideRhino','Stonehide Rhino','Unbroken Shield','Stoneheart Warden',3,'pierce','Opens a gap in even the heaviest guard.'],
  ['Thornback','Thornback','Path of Patience','Floodfang',0,'pierce','Wearies the foe and weakens its guard.'],
  ['VineboundGuardian','Vinebound Guardian','Roots of Fellowship','Dawn Guardian',1,'heal','Restores the company through shared resolve.']
];

export const MONSTER_SKILLS = entries.map(([id,monster,name,boss,zoneIndex,effect,description]) => ({
  id,monster,name,boss,zoneIndex,effect,description,zone:TRAINING_ZONES[zoneIndex].name,art:TRAINING_ZONES[zoneIndex].art
}));
export const MASTERY_SKILLS = [STARTER, ...MONSTER_SKILLS];
export const MASTERY_CAP = 10;
export const DOVE_MAX_CREDITS = 250;

// Relative strengths keep each species recognizable in every biome.
export const MONSTER_PROFILES = {
  AshhornStag:{health:1,attack:1.16,guard:0,style:'High charge damage'},
  BriarClawBear:{health:1.18,attack:1.09,guard:1,style:'Heavy hits and high health'},
  BrightCap:{health:.86,attack:.91,guard:0,style:'Spores threaten the whole party'},
  CrystalBackTortoise:{health:1.20,attack:.82,guard:4,style:'Armoured shell and rising guard'},
  DreadwingVulture:{health:.82,attack:1.24,guard:0,style:'Heavy dives with low guard'},
  HollowWretch:{health:.94,attack:1.17,guard:0,style:'Hard-hitting hunger lunge'},
  Rockshade:{health:1.15,attack:1,guard:4,style:'Heavy guard and boulder attacks'},
  Shadowthorn:{health:.98,attack:1.08,guard:1,style:'Thorns threaten the whole party'},
  StonehideRhino:{health:1.22,attack:1.02,guard:3,style:'High health and guard'},
  Thornback:{health:1.08,attack:1.12,guard:1,style:'Heavy charge and tusk attacks'},
  VineboundGuardian:{health:1.12,attack:.96,guard:2,style:'Roots threaten the whole party'}
};
const credit = (value, cap) => Number.isSafeInteger(value) ? Math.max(0, Math.min(cap,value)) : 0;

export function masteryProgress(raw) {
  return {
    given: raw?.given === true,
    kills: credit(raw?.kills, Number.MAX_SAFE_INTEGER - 8),
    creature: Object.fromEntries(MONSTER_SKILLS.map(s => [s.id, credit(raw?.creature?.[s.id],100)])),
    storyBosses: [...new Set(Array.isArray(raw?.storyBosses) ? raw.storyBosses.filter(x => typeof x==='string') : [])],
    survivalBosses: [...new Set(Array.isArray(raw?.survivalBosses) ? raw.survivalBosses.filter(x => typeof x==='string') : [])]
  };
}

export function masteryRank(progress, id) {
  if (id === STARTER.id) {
    return progress?.given ? Math.min(MASTERY_CAP, 1 + Math.floor((progress.kills || 0) * 9 / DOVE_MAX_CREDITS)) : 0;
  }
  return Math.min(MASTERY_CAP, Math.floor((progress?.creature?.[id] || 0) / 10));
}

export function masteryReward(progress, enemy, multiplier = 1) {
  if (!enemy || enemy.boss || !Object.hasOwn(progress.creature, enemy.type)) return {credits:0, points:0};
  const credits = (enemy.killCredits ?? (enemy.elite ? 2 : 1)) * multiplier;
  const oldKills = progress.kills;
  const oldRank = masteryRank(progress, enemy.type);
  const oldDoveRank = masteryRank(progress, STARTER.id);
  progress.kills += credits;
  progress.creature[enemy.type] = Math.min(100, progress.creature[enemy.type] + credits);
  return {
    credits,
    points:Math.floor(progress.kills/5)-Math.floor(oldKills/5),
    rank:masteryRank(progress, enemy.type),
    unlocked:oldRank===0 && masteryRank(progress, enemy.type)>0,
    doveRank:masteryRank(progress, STARTER.id),
    doveAdvanced:oldDoveRank < masteryRank(progress, STARTER.id)
  };
}

export function bossRequirements(enemy, phase) {
  if (!enemy?.boss || ['hold','united'].includes(phase)) return [];
  if (enemy.bossId === 'Rex Draconum') return MASTERY_SKILLS;
  return MASTERY_SKILLS.filter(s => s.boss === enemy.bossId);
}

export function unmetMastery(progress, enemy, phase) {
  return bossRequirements(enemy, phase).filter(s => masteryRank(progress, s.id) < MASTERY_CAP);
}

export function monsterVariant(elite=false, random=Math.random) {
  const size = elite ? 2 : Math.round((.88 + random()*.38)*100)/100;
  return {elite, size, strength:size};
}

export function masteryStats(progress) {
  const byEffect = Object.fromEntries(['strike','pierce','ward','heal','cleanse'].map(key=>[key,0]));
  for (const skill of MASTERY_SKILLS) byEffect[skill.effect] += masteryRank(progress, skill.id);
  return {
    attack:1+byEffect.strike*.012+byEffect.pierce*.008,
    max:1+byEffect.ward*.010+byEffect.heal*.008,
    defense:1+byEffect.ward*.018,
    healing:1+byEffect.heal*.012,
    resist:byEffect.cleanse*.004
  };
}
