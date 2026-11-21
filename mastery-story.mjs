import {BOSS_HABITATS} from './mastery-habitats.mjs';

const bookArt = file => `assets/book/${file}`;
const worldArt = (world, second = false) => `assets/World-${world}${second ? '-2' : ''}.jpg`;
const dialogue = (title, chapter, art, lines) => ({title, chapter, art, lines, voiced: true});

export const MASTERY_TUTORIAL = 'mastery-tutorial';
export const MASTERY_GARDEN_RETREAT = 'mastery-garden-retreat';
export const MASTERY_MALACHAR_REMATCH = 'mastery-malachar-rematch';
export const masteryUnlockScene = monsterType => `mastery-unlock-${monsterType}`;
export const masteryRoadScene = boss => `mastery-road-${boss.toLowerCase().replace(/ +/g, '-')}`;
export const masteryBeforeBossScene = boss => boss === 'Malachar'
  ? MASTERY_MALACHAR_REMATCH
  : `mastery-before-${boss.toLowerCase().replace(/ +/g, '-')}`;

const monsterLessons = {
  AshhornStag: ['Ashhorn Stag', 'I saw the deer gather before a storm. They stood firm until the wind gave them an opening.', 'Keep the company healthy before its next charge.'],
  BriarClawBear: ['Briar Claw Bear', 'In the thorns I saw a path open only when two hands lifted the bramble together.', 'Save a ward for its mauling rush.'],
  BrightCap: ['Bright Cap', 'I saw spores hanging in the air like snow. A little light showed a clear path beneath them.', 'Its spores can injure the whole company. Prepare a healing skill.'],
  CrystalBackTortoise: ['Crystal Back Tortoise', 'The crystal shell caught the light on one side at a time. It turned when we stopped pressing it.', 'Its shell grows harder as it turns. Make your early attacks count.'],
  DreadwingVulture: ['Dreadwing Vulture', 'I saw a wing shadow pass over the road. It doubled back where none of us was watching.', 'Check your companions after each dive.'],
  HollowWretch: ['Hollow Wretch', 'I heard hurried steps in a dark passage. When one traveller stopped to listen, the others found their footing.', 'Its lunge can wound one companion badly. Keep healing ready.'],
  Rockshade: ['Rockshade', 'A stone across the road looked immovable until I saw the little cracks holding its weight.', 'Strike early, before it has time to build up its guard.'],
  Shadowthorn: ['Shadowthorn', 'The shadows in the wood kept drawing us apart. I could still hear the voice of the friend beside me.', 'Its burst of thorns can hit everybody at once.'],
  StonehideRhino: ['Stonehide Rhino', 'I saw dust rise along a straight road. A traveller stepped aside and left a clear lane for every friend.', 'Ward and heal your companions when it drives in with its horn.'],
  Thornback: ['Thornback', 'I saw a boar dig in near the water. It could hold the bank or turn into the charge, but it could not do both.', 'Be ready to help the companion it charges.'],
  VineboundGuardian: ['Vinebound Guardian', 'I saw roots knot around a bridge. One was still green. When the company freed it, the whole bridge settled.', 'Save some healing for the whole company when the roots come down.']
};

const roadBeats = {
  'Stoneheart Warden': ['The gate stands open', 5, worldArt('Earth'), [
    ['Diago', 'The Warden has fallen. Look back at the bridge. We can take our neighbours across it safely now.', 'warm'],
    ['Sarko', 'I kept looking for the moment I would stop being afraid. I think I was learning to keep going with you beside me.', 'thoughtful']
  ]],
  Floodfang: ['The crossing belongs to everyone', 8, worldArt('Water'), [
    ['Amaya', 'The current is calmer. Tie a rope to the old pier before we move on. The next people down this road will need it.', 'serious'],
    ['Naomi', 'I saw light farther upriver, flashing in the water beside the spillway. The Oracle waits where the river bends.', 'thoughtful']
  ]],
  'Tidebound Oracle': ['A light beside the stream', 9, worldArt('Water', true), [
    ['Hailey', 'The last rush of water carried a basket out of the reeds. Someone upriver has lost more than a crossing.', 'worried'],
    ['Sarko', 'Let’s find who needs it. The city is still ahead of us, and we have time to stop beside the stream.', 'determined']
  ]],
  Icewing: ['Tracks in the snow', 13, worldArt('Snow'), [
    ['Waiz', 'No more wings above us. Those tracks are still fresh, though. Someone crossed here before the snow fell.', 'thoughtful'],
    ['Hailey', 'Follow the tracks by the cliff. I can see shelter ahead, and we have enough to share if they’re still there.', 'warm']
  ]],
  'Frostveil Warden': ['The road from the pass', 13, worldArt('Snow', true), [
    ['Isaac', 'I can see the road from here. It runs straight between those thunderheads.', 'serious'],
    ['Diago', 'Then we walk it slowly. Stay close enough to hear the next person call.', 'warm']
  ]],
  'Thunderstone Colossus': ['The space between storms', 13, worldArt('Thunder'), [
    ['Naomi', 'At the crest I saw a pause between each flash. Outside the pause the sky was full of wings.', 'thoughtful'],
    ['Levi', 'Take that pause to get everyone across. We can meet the Herald with our company intact.', 'determined']
  ]],
  'Stormwing Herald': ['The camp beyond the ridge', 13, worldArt('Thunder', true), [
    ['Grace', 'The storm’s passed! I can almost smell supper. Wait, does the whole valley smell like a forge?', 'surprised'],
    ['Amaya', 'We’re coming to the firelands. Fill our water skins here. Help me check what the others are carrying.', 'serious']
  ]],
  'Ashhorn Inferno': ['A path through the ash', 13, worldArt('Fire'), [
    ['Sarko', 'There are footprints in the ash. Small ones. Someone got through here while the stag was still guarding the pass.', 'worried'],
    ['Grace', 'Then we follow them to somewhere safe. The Cinder Crown can wait long enough for us to make sure.', 'determined']
  ]],
  'Cinder Crown': ['When the fire falls quiet', 14, worldArt('Fire', true), [
    ['Diago', 'The fires are falling quiet. The next road goes through country Malachar knows better than we do.', 'serious'],
    ['Sarko', 'Then we remember what he forgot. When someone is hurting, we stay with them.', 'determined']
  ]],
  'Corrupted Wolf': ['A voice in the dark', 14, worldArt('Shadow'), [
    ['Waiz', 'I knew what it was about to do. I used to run that way when I was scared too.', 'sad'],
    ['Naomi', 'I heard your voice under the noise. Keep calling to us. Malachar is near, and he wants each of us to think we stand alone.', 'gentle']
  ]],
  Malachar: ['What the mark reminds us', 14, worldArt('Shadow', true), [
    ['Sarko', 'He remembered the good God had done, even if he could no longer see how it could reach him.', 'sad'],
    ['Levi', 'When Rex speaks, remember whose voice called you out of the storm. We’ll need every gift we’ve practised on this road.', 'serious']
  ]],
  'Dawn Guardian': ['At the mouth of the canyon', 14, worldArt('Light'), [
    ['Naomi', 'I see a road through the canyon and a city above it. Between us and the city, I see crimson fire.', 'worried'],
    ['Sarko', 'Rex is waiting. Before we go in, look at one another. This is the company God gave us for the road.', 'determined']
  ]],
  'Rex Draconum': ['The city beyond the canyon', 16, bookArt('city-gates-anatomy-v3.png'), [
    ['Sarko', 'The way is open. All the roads are coming together here.', 'wonder'],
    ['Waiz', 'Then let’s take the last few steps together too.', 'warm']
  ]]
};

const beforeBossBeats = {
  'Stoneheart Warden': [
    ['Diago', 'Do you see the wagons waiting below the bridge? They have been there since dawn. The Warden will not let them pass.', 'serious'],
    ['Sarko', 'I remember waiting for help in the rain. Let’s open the way for them.', 'determined']
  ],
  Floodfang: [
    ['Amaya', 'Floodfang broke the ferry’s mooring. There are families waiting on both banks, and the water is still rising.', 'worried'],
    ['Sarko', 'Keep your eyes on the people as well as the current. We’re here to get them home.', 'determined']
  ],
  'Tidebound Oracle': [
    ['Naomi', 'I saw a child holding an empty cup. That spillway feeds the wells downstream, and the Oracle is damming it up.', 'gentle'],
    ['Sarko', 'Then we open the spillway. Those people shouldn’t have to wait through another dry night.', 'determined']
  ],
  Icewing: [
    ['Hailey', 'The shelter is just up ahead. Icewing keeps diving between it and the travellers on the trail.', 'worried'],
    ['Levi', 'Stay close. We’ll draw it away from the trail so those people can get inside.', 'serious']
  ],
  'Frostveil Warden': [
    ['Isaac', 'See those little lights across the pass? The watch is still burning through its fuel. The Warden has cut off their supply road.', 'serious'],
    ['Sarko', 'Then we keep those lights burning. Ready your shield, brother.', 'determined']
  ],
  'Thunderstone Colossus': [
    ['Naomi', 'I saw the ridge shake every time the Colossus set down its feet. The stone is coming loose above the houses below.', 'worried'],
    ['Diago', 'Bring its attention toward us. We can keep it away from the edge.', 'determined']
  ],
  'Stormwing Herald': [
    ['Levi', 'The Herald drives the storm back over the road each time the wind starts to settle. The people at the crossing have nowhere else to go.', 'serious'],
    ['Hailey', 'Then we’ll hold through one more storm, for them.', 'determined']
  ],
  'Ashhorn Inferno': [
    ['Grace', 'I thought the lights were campfires, but those are roofs down in the valley. The stag is scattering flames across the only way out.', 'worried'],
    ['Sarko', 'We’ll clear the pass. Keep a lane open so the families can get through.', 'determined']
  ],
  'Cinder Crown': [
    ['Diago', 'The Cinder Crown is holding the workers inside the forge yard. Look for them through the smoke.', 'serious'],
    ['Waiz', 'I see them. I’ll stay close, Diago. Let’s give them a way out.', 'determined']
  ],
  'Corrupted Wolf': [
    ['Waiz', 'He sounds like he’s looking for his pack. Every time the travellers try to call to him, he charges them.', 'sad'],
    ['Sarko', 'Stay with me, Waiz. We’ll protect the travellers and do what we can for him.', 'gentle']
  ],
  'Dawn Guardian': [
    ['Naomi', 'I see pilgrims huddled by the last bridge. They came this far, and the Guardian bars the way to the city even for those who carry the dove.', 'worried'],
    ['Sarko', 'Then we’ll stand in the open together. We can give them a reason to take another step.', 'determined']
  ],
  'Rex Draconum': [
    ['Levi', 'Rex is waiting at the mouth of the canyon. If we turn back, every pilgrim behind us will meet him here.', 'serious'],
    ['Sarko', 'We’ve come through a long road for the people behind us. Everyone, stay where you can see a friend.', 'determined']
  ]
};

// Skill names and boss requirements come from the combat rules so the story
// stays accurate when balance changes. Zone art uses the approved game maps.
export function createMasteryScenes({starterName, skills}) {
  const scenes = {
    [MASTERY_TUTORIAL]: dialogue(starterName, 3, bookArt('shield-lesson-dove.png'), [
      ['Sarko', 'I still remember standing in the flood and doing nothing. What if I freeze again when someone needs me?', 'worried'],
      ['Diago', 'When it gets hard, tell us. Stay with us through it. That is how you learn to lean on your companions and how they learn to lean on you.', 'gentle'],
      ['Waiz', 'And when all three of us are out of ideas, we can still pray. God heard you in the storm, Sarko.', 'warm'],
      ['Diago', 'Look at the dove on your forehead. God gave you that strength before you ever raised a shield. We practise so we know how to use what He gives.', 'warm'],
      ['Sarko', 'Then we keep going, a step at a time. I can ask for help and still be someone the others can count on.', 'determined'],
      ['Diago', `${starterName} belongs to your whole company. It grows whenever you defeat a monster. The training grounds around First Light are open. When you’re ready, I’ll meet you on the road.`, 'warm']
    ]),
    [MASTERY_GARDEN_RETREAT]: dialogue('The shadow withdraws', 11, bookArt('garden-fractures-dove.png'), [
      ['Malachar', 'You held the garden. The next time we meet, you will have nowhere to hide.', 'menacing'],
      ['Sarko', 'He’s gone. I thought I had to catch him before he hurt someone else.', 'worried'],
      ['Levi', 'Look behind you, Shepherd. They needed you here, and you stayed.', 'warm'],
      ['Naomi', `Malachar will wait where the hills fall into shadow. Keep practising ${starterName}. It grows every time the company overcomes a monster.`, 'thoughtful']
    ]),
    [MASTERY_MALACHAR_REMATCH]: dialogue('Malachar at the shadow pass', 14, worldArt('Shadow', true), [
      ['Malachar', 'Do you remember the garden, Shepherd? If the light could end your suffering, why did it leave you to struggle?', 'menacing'],
      ['Sarko', 'I asked that too. Every time I thought I could go no farther, someone walked alongside me. I think God was answering me through them.', 'determined'],
      ['Naomi', `I see your light reach his ward. It holds together until the whole company answers. Bring ${starterName} to rank ten and we can face him as one.`, 'gentle']
    ])
  };

  for (const {id, name, boss, art, zone} of skills) {
    const lesson = monsterLessons[id];
    if (!lesson) continue;
    const [monster, vision, tactic] = lesson;
    scenes[masteryUnlockScene(id)] = dialogue(name, 4, art || worldArt('Earth'), [
      ['Naomi', vision, 'thoughtful'],
      ['Naomi', `You’ve learned ${name} from the ${monster}. ${tactic} You can keep practising${zone ? ` at ${zone}` : ' in the training grounds'}.`, 'warm'],
      ['Naomi', `I think ${boss} will test this gift. When it reaches rank ten, you’ll be ready to face that guardian together.`, 'gentle']
    ]);
  }

  for (const [boss, [title, chapter, art, lines]] of Object.entries(roadBeats)) {
    scenes[masteryRoadScene(boss)] = dialogue(title, chapter, art, lines);
    if (beforeBossBeats[boss]) {
      scenes[masteryBeforeBossScene(boss)] = dialogue(`Before ${boss}`, chapter, BOSS_HABITATS[boss].art, beforeBossBeats[boss]);
    }
  }
  return scenes;
}
