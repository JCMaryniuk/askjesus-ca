export const TRAINING_ZONES = [
  {name:'Sunlit Meadow', art:'assets/World-Earth-2.jpg', world:0, trait:'Open ground · straightforward encounters', hp:1, attack:1, guard:0},
  {name:'Thornwood Trail', art:'assets/book/training.jpg', world:0, trait:'Tangled paths · foes hit harder', hp:.96, attack:1.15, guard:0},
  {name:'Crystal Hollow', art:'assets/book/snow.jpg', world:2, trait:'Crystal cover · tougher guards', hp:1.05, attack:.95, guard:3},
  {name:'Windwatch Bluffs', art:'assets/book/thunder.jpg', world:3, trait:'Exposed ledges · quick, hard-hitting foes', hp:.85, attack:1.22, guard:0},
  {name:'Lanternfen', art:'assets/book/shadow.jpg', world:5, trait:'Deep shadows · creatures endure longer', hp:1.20, attack:.9, guard:1}
];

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

export const CREATURES=[["AshhornStag","Ashhorn Stag",0],["BriarClawBear","Briar Claw Bear",1],["BrightCap","Bright Cap",0],["CrystalBackTortoise","Crystal Back Tortoise",2],["DreadwingVulture","Dreadwing Vulture",3],["HollowWretch","Hollow Wretch",4],["Rockshade","Rockshade",2],["Shadowthorn","Shadowthorn",4],["StonehideRhino","Stonehide Rhino",3],["Thornback","Thornback",0],["VineboundGuardian","Vinebound Guardian",1]].map(([id,monster,zoneIndex])=>({id,monster,name:monster,zoneIndex,zone:TRAINING_ZONES[zoneIndex].name,art:TRAINING_ZONES[zoneIndex].art}));
export function monsterVariant(elite=false, random=Math.random) {
  const size = elite ? 2 : Math.round((.88 + random()*.38)*100)/100;
  return {elite, size, strength:size};
}

export function masteryProgress(raw){return {storyBosses:[...new Set(raw?.storyBosses||[])],survivalBosses:[...new Set(raw?.survivalBosses||[])]};}
