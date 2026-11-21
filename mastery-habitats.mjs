const trainingHabitat = (name, image, world) => ({name, art: `assets/habitats/${image}.jpg`, world});
const roadHabitat = (name, image, world) => ({name, art: `assets/World-${image}.jpg`, world});

// Each creature has its own clearing within the larger First Light training zone.
export const MONSTER_HABITATS = {
  AshhornStag: trainingHabitat('Dawnfield', 'dawnfield', 0),
  BriarClawBear: trainingHabitat('Bramble Run', 'bramble-run', 0),
  BrightCap: trainingHabitat('Sporeglade', 'sporeglade', 0),
  CrystalBackTortoise: trainingHabitat('Crystal Shelf', 'crystal-shelf', 2),
  DreadwingVulture: trainingHabitat('Windwatch Perch', 'windwatch-perch', 3),
  HollowWretch: trainingHabitat('Lantern Pools', 'lantern-pools', 5),
  Rockshade: trainingHabitat('Flint Cleft', 'flint-cleft', 2),
  Shadowthorn: trainingHabitat('Duskmire', 'duskmire', 5),
  StonehideRhino: trainingHabitat('Highstone Run', 'highstone-run', 3),
  Thornback: trainingHabitat('Reedbank', 'reedbank', 0),
  VineboundGuardian: trainingHabitat('Rootbridge', 'rootbridge', 0)
};

// The campaign bosses sit on the road's existing illustrated landscapes.
// The first Malachar confrontation uses the story-specific guild arena.
export const BOSS_HABITATS = {
  'Stoneheart Warden': roadHabitat('Stoneheart Bridge', 'Earth', 0),
  Floodfang: roadHabitat('Flooded Crossing', 'Water', 1),
  'Tidebound Oracle': roadHabitat('Oracle’s Spillway', 'Water-2', 1),
  Icewing: roadHabitat('Icewing Strait', 'Snow', 2),
  'Frostveil Warden': roadHabitat('Frostveil Pass', 'Snow-2', 2),
  'Thunderstone Colossus': roadHabitat('Thunderstone Ridge', 'Thunder', 3),
  'Stormwing Herald': roadHabitat('Storm Summit', 'Thunder-2', 3),
  'Ashhorn Inferno': roadHabitat('Ember Pass', 'Fire', 4),
  'Cinder Crown': roadHabitat('Cinder Throne', 'Fire-2', 4),
  'Corrupted Wolf': roadHabitat('Moonlit Ruins', 'Shadow', 5),
  Malachar: roadHabitat('Shadow Pass', 'Shadow-2', 5),
  'Dawn Guardian': roadHabitat('Dawn Gate', 'Light', 6),
  'Rex Draconum': roadHabitat('The Last Approach', 'Light-2', 6)
};
