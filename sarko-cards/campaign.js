// Abridged from SARKO 17 Chapter Publication Reference. Each group precedes one encounter.
import {ending} from './finale.js'
import {bookScenes} from './game.js'
export const chapters=["Sarko’s Awakening", "The Town of First Light", "The Mentor of Iron", "Synergy", "The Gathering of Light", "The Apostle", "Seeds in the Rain", "The Weight of the Journey", "The Hidden Garden", "Fractures", "Strength Through Surrender", "The Dragon King", "Breath of Heaven", "The King of Lies", "The Fall of the Dragon King", "The City of Light", "The Undying Earth"]
const groups=[
 [
  {
   "chapter": 1,
   "frame": 0,
   "title": "Before First Light",
   "words": "Years before the storm, Sarko froze while the flood swept through his village. Nobody blamed him. He still blamed himself.",
   "lines": []
  },
  {
   "chapter": 1,
   "frame": 1,
   "title": "A room with his name",
   "words": "One stormy night he fell asleep at home. When he opened his eyes, he was in Chadash Adamah. A word was carved above the door.",
   "lines": [
    [
     "Sarko",
     "Where am I? The storm... I thought the water would never end.",
     "opening-wake-0.mp3"
    ],
    [
     "Sarko",
     "My name is above the door. Someone expected me?",
     "opening-wake-1.mp3"
    ]
   ]
  },
  {
   "chapter": 1,
   "frame": 1,
   "title": "A new reflection",
   "words": "Beside the wall stood a suit of white and gold armour. How could a little lion ever fill it? Then Sarko caught sight of himself in the mirror.",
   "lines": [
    [
     "Sarko",
     "That armour is enormous. I could never... wait. My paws. My reflection. I am not the small lion I remember.",
     "opening-wake-2.mp3"
    ],
    [
     "Sarko",
     "A dove on my forehead. It is warm. I should be frightened, but somehow I feel safe.",
     "opening-wake-3.mp3"
    ]
   ]
  },
  {
   "chapter": 1,
   "frame": 27,
   "title": "A knock at the door",
   "words": "The mark on his forehead glowed on his right paw, too. Sarko buckled on the breastplate and lifted the shield.",
   "lines": [
    [
     "Sarko",
     "White metal, gold trim... and it fits. Even this shield feels as though it was made for me.",
     "opening-wake-4.mp3"
    ],
    [
     "Sarko",
     "Someone is knocking. Uh... come in?",
     "opening-wake-5.mp3"
    ]
   ]
  },
  {
   "chapter": 1,
   "frame": 28,
   "title": "Waiz",
   "words": "A grey wolf stood outside, two swords strapped across his back.",
   "lines": [
    [
     "Waiz",
     "Hello! My name is Waiz! And judging by that expression, you have approximately a thousand questions.",
     "opening-wake-6.mp3"
    ],
    [
     "Sarko",
     "I am Sarko. You could say that. Is this really my home?",
     "opening-wake-7.mp3"
    ],
    [
     "Waiz",
     "For now, yes. You are in First Light, in Chadash Adamah—the New Earth. Take a breath. You are safe here.",
     "opening-wake-8.mp3"
    ]
   ]
  },
  {
   "chapter": 1,
   "frame": 29,
   "title": "Across the mountains",
   "words": "Waiz led Sarko to the doorway. Beyond the rooftops, something shone on the horizon.",
   "lines": [
    [
     "Sarko",
     "That light beyond the mountains... it is beautiful. What is it?",
     "opening-firstLightView-0.mp3"
    ],
    [
     "Waiz",
     "The Heavenly City. Every Child of God journeys toward it. But listen carefully: nobody reaches it alone.",
     "opening-firstLightView-1.mp3"
    ],
    [
     "Sarko",
     "So I need to become stronger before I can go there?",
     "opening-firstLightView-2.mp3"
    ],
    [
     "Waiz",
     "Stronger, yes. But not proud. No one receives every gift. A Shepherd protects and heals. An Evangelist guides and encourages. Together, we cover one another's weaknesses.",
     "opening-firstLightView-3.mp3"
    ]
   ]
  },
  {
   "chapter": 1,
   "frame": 29,
   "title": "A Shepherd’s calling",
   "words": "Sarko had always been the one left standing at the edge of the crowd. He tried to picture someone counting on him.",
   "lines": [
    [
     "Sarko",
     "A Shepherd... that is what I am? And my team would actually need me?",
     "opening-firstLightView-4.mp3"
    ],
    [
     "Waiz",
     "They will. Your light is meant to help others stand when they are wounded or afraid. Miraculous Heal is a gift for them as much as for you.",
     "opening-firstLightView-5.mp3"
    ]
   ]
  },
  {
   "chapter": 2,
   "frame": 2,
   "title": "The town of First Light",
   "words": "Waiz went looking for their teacher. As Sarko explored the town, strangers stopped to welcome him. Then he heard a familiar voice.",
   "lines": [
    [
     "Sarko",
     "Everyone smiles at me as though I belong here. I have not done anything to earn it yet.",
     "opening-meetDiago-0.mp3"
    ],
    [
     "Waiz",
     "Sarko! Found you! Told you I would catch up. This is Diago.",
     "opening-meetDiago-1.mp3"
    ],
    [
     "Diago",
     "I am Diago. Teacher class. You are the new Shepherd.",
     "opening-meetDiago-2.mp3"
    ],
    [
     "Sarko",
     "What if I freeze when the others need me?",
     "opening-meetDiago-5.mp3"
    ],
    [
     "Diago",
     "Then we practice before that moment comes. You are not here to prove you are stronger than your companions. If your pack lives, you win.",
     "opening-meetDiago-6.mp3"
    ]
   ]
  },
  {
   "chapter": 3,
   "frame": 2,
   "title": "A mark on the armour",
   "words": "Diago struck before Sarko was ready. Again and again the bear broke through his guard. Finally Sarko blocked, countered and left a small mark on Diago’s armour. The bear smiled. “Again.” Day after day, Sarko trained until his paws ached.",
   "lines": []
  },
  {
   "chapter": 3,
   "frame": 2,
   "title": "The canyon",
   "words": "In the canyon, a pack of Hollow Wretches closed around Waiz. Sarko remembered the flood. This time he stepped forward. Light burst from his paw as he called for Miraculous Heal.",
   "lines": []
  }
 ],
 [
  {
   "chapter": 4,
   "frame": 3,
   "title": "Two different gifts",
   "words": "Back on the training ground, Diago raised iron and stone constructs. One swung straight at Waiz. Sarko had a moment to decide where to stand.",
   "lines": []
  },
  {
   "chapter": 4,
   "frame": 4,
   "title": "A space in the line",
   "words": "Sarko stepped left. Waiz slipped behind the shield, then out the other side with both swords drawn. The wolf had trusted him to be there before he moved.",
   "lines": [
    [
     "Diago",
     "Plant your feet. Watch the enemy and your companions. Your shield buys them time; their gifts help you hold the line.",
     "opening-training-3.mp3"
    ]
   ],
   "track": "page-4.mp3"
  }
 ],
 [
  {
   "chapter": 5,
   "frame": 5,
   "title": "The Gathering of Light",
   "words": "After training, Waiz took Sarko to the guild hall. A cheetah with a spear and a pink axolotl with a bow turned to greet them.",
   "lines": [
    [
     "Waiz",
     "Home at last! Everyone, meet Sarko. He survived Diago’s training. Mostly.",
     "opening-guild-0.mp3"
    ],
    [
     "Amaya",
     "Surviving is a beginning. I am Amaya. My spear will hold the flank.",
     "opening-guild-1.mp3"
    ],
    [
     "Hailey",
     "I am Hailey. My bow can reach the threats you cannot. You can count on me.",
     "opening-guild-3.mp3"
    ]
   ]
  },
  {
   "chapter": 5,
   "frame": 5,
   "title": "A place at the table",
   "words": "Magnar, the rhino, greeted Sarko as his shield brother. Near the stairs stood Naomi, a white deer. For the first time, the heroes around the table felt like friends.",
   "lines": [
    [
     "Naomi",
     "I am Naomi. I carry a crossbow, but listening is also part of protecting our friends.",
     "opening-guild-4.mp3"
    ]
   ]
  },
  {
   "chapter": 5,
   "frame": 6,
   "title": "The broken dove",
   "words": "The wall gave way. A black panther stepped through the dust. On his forehead was a shattered version of Sarko’s mark.",
   "lines": [
    [
     "Malachar",
     "So... Heaven chose another. Tell me, Shepherd: how long before your light breaks?",
     "opening-malachar-0.mp3"
    ],
    [
     "Sarko",
     "You will not take them. Everyone, stay together!",
     "opening-malachar-1.mp3"
    ]
   ]
  }
 ],
 [
  {
   "chapter": 6,
   "frame": 7,
   "title": "The Apostle",
   "words": "Sarko’s Miraculous Heal had strengthened every weapon in the room. Even that had barely slowed Malachar. Then Naomi looked toward the door.",
   "lines": [
    [
     "Naomi",
     "He is here.",
     "opening-levi-0.mp3"
    ],
    [
     "Levi",
     "I leave for one supply run, and you nearly destroy headquarters.",
     "opening-levi-1.mp3"
    ],
    [
     "Waiz",
     "For the record, the evil panther started it.",
     "opening-levi-2.mp3"
    ]
   ]
  },
  {
   "chapter": 6,
   "frame": 7,
   "title": "Formation seven",
   "words": "Levi called for Formation Seven. He put Sarko and Magnar in front. The tiger knew how Malachar fought. He had once been his teacher. Together the company forced the panther back.",
   "lines": [
    [
     "Malachar",
     "When we meet again, I will not be alone.",
     "opening-aftermath-0.mp3"
    ]
   ]
  },
  {
   "chapter": 7,
   "frame": 8,
   "title": "Seeds in the rain",
   "words": "Malachar escaped. Rain dripped through the broken rafters into a row of soup bowls. Waiz set down a plank, emptied a bowl, and picked up the same plank again.",
   "lines": [
    [
     "Waiz",
     "I am carrying this board. It is emotionally heavy.",
     "opening-repairs-3.mp3"
    ],
    [
     "Amaya",
     "You are carrying one board. Here—bring it to the damaged wall.",
     "opening-repairs-4.mp3"
    ],
    [
     "Hailey",
     "The wall is crooked on purpose. Artistic design.",
     "opening-repairs-5.mp3"
    ]
   ],
   "track": "page-8.mp3"
  },
  {
   "chapter": 7,
   "frame": 9,
   "title": "The seed",
   "words": "Outside, Levi pressed a seed into Sarko’s palm. Below them, neighbors passed dry timber hand to hand. The lion looked at the split shell and then at his friends.",
   "lines": [
    [
     "Levi",
     "A seed remains alone unless it enters the ground. Before something greater can grow, the seed must first break. Breaking hurts, but it is not the end.",
     "opening-seeds-2.mp3"
    ]
   ],
   "track": "page-9.mp3"
  },
  {
   "chapter": 7,
   "frame": 28,
   "title": "The evening before departure",
   "words": "Levi told them to be ready at sunrise. Before they left, Diago finally explained why he pushed them so hard.",
   "lines": [
    [
     "Levi",
     "We leave at sunrise. The Heavenly City awaits. The road will test your fear, your trust, and your hope. Nobody walks it alone.",
     "opening-departure-0.mp3"
    ],
    [
     "Diago",
     "I trained others before you. I lost people I wanted to protect. That is why I push you so hard.",
     "opening-departure-1.mp3"
    ]
   ]
  },
  {
   "chapter": 8,
   "frame": 20,
   "title": "The weight of the journey",
   "words": "“You still carry the storm,” Naomi said. She showed Sarko his younger self sitting alone, and the light beside him. “He was there…” he whispered. “Always,” she answered. “Sometimes Shepherds need reminding too.”",
   "lines": []
  },
  {
   "chapter": 9,
   "frame": 29,
   "title": "The hidden path",
   "words": "At a damaged settlement the company stopped to help. Hailey repaired the water supply while Sarko eased sore muscles.",
   "lines": [
    [
     "Sarko",
     "We spent the morning repairing fences and helping tired families. For once, protecting people meant ordinary kindness.",
     "opening-gardenGift-0.mp3"
    ],
    [
     "Naomi",
     "That matters too. The light is not only for a battlefield.",
     "opening-gardenGift-1.mp3"
    ]
   ]
  },
  {
   "chapter": 9,
   "frame": 10,
   "title": "An invitation",
   "words": "Beyond the settlement, the friends stopped beside a stream. Light filled the clearing and an angel revealed a hidden path.",
   "lines": [
    [
     "Angel",
     "Bearer of restoration, you carry the light of renewal. There is little time. Those who walk in unity may receive what lies within—but only those who remain as one.",
     "opening-gardenInvite-2.mp3"
    ],
    [
     "Naomi",
     "The Hidden Garden...",
     "opening-gardenInvite-3.mp3"
    ],
    [
     "Levi",
     "I thought it was legend. Lower your shield, Sarko. This is an invitation.",
     "opening-gardenInvite-4.mp3"
    ]
   ]
  },
  {
   "chapter": 9,
   "frame": 10,
   "title": "Seven Evolution Shards",
   "words": "Seven Evolution Shards floated beneath a silver tree. A shard dissolved into Sarko’s chest. Golden threads linked him to his friends. Then Diago turned toward the trees.",
   "lines": [
    "book:0:0",
    "book:0:1",
    "book:0:2"
   ]
  }
 ],
 [
  {
   "chapter": 10,
   "frame": 11,
   "title": "The teacher and his student",
   "words": "Malachar stepped into the garden. He addressed Levi, the Apostle who had taught him to protect others.",
   "lines": [
    "book:1:0",
    "book:1:1",
    "book:1:2",
    "book:1:3"
   ]
  },
  {
   "chapter": 10,
   "frame": 12,
   "title": "A familiar formation",
   "words": "The company recognized the marks on their opponents. They had once walked the same road.",
   "lines": [
    "book:1:4",
    "book:1:5"
   ]
  }
 ],
 [
  {
   "chapter": 10,
   "frame": 13,
   "title": "The fallen lion",
   "words": "The lion with the fractured dove was a glimpse of what Sarko could become. As their enemies pressed closer, Malachar named the fears each friend had tried to hide.",
   "lines": [
    [
     "Malachar",
     "Waiz hides fear behind laughter. Amaya carries guilt. Hailey fears failure. Your Apostle blames himself for every soul he cannot save.",
     "opening-fractures-4.mp3"
    ],
    [
     "Sarko",
     "He is not striking our armor. He is striking the things we hide from one another.",
     "opening-fractures-5.mp3"
    ]
   ]
  }
 ],
 [
  {
   "chapter": 11,
   "frame": 14,
   "title": "The first admission",
   "words": "Malachar had pulled their formation apart. The golden threads of Shared Burden began to break. Waiz was the first to stop pretending he was fine.",
   "lines": [
    [
     "Waiz",
     "I joke because I hate feeling weak. I lost focus. I need your help.",
     "opening-surrender-0.mp3"
    ],
    [
     "Amaya",
     "I judged you for mistakes I make myself. I carried pressure like pride instead of trust.",
     "opening-surrender-1.mp3"
    ]
   ]
  },
  {
   "chapter": 11,
   "frame": 15,
   "title": "Shared burden",
   "words": "Hailey lowered her bow. Magnar struggled to his feet. As they spoke, the threads between them began to hold.",
   "lines": [
    [
     "Hailey",
     "I am afraid of failing you. So I force things and pretend I am in control.",
     "opening-surrender-2.mp3"
    ],
    [
     "Magnar",
     "I thought strength meant carrying everything alone. Shield brother shares the burden. So should I.",
     "opening-surrender-3.mp3"
    ],
    [
     "Naomi",
     "Pride isolates. Humility reconnects.",
     "opening-surrender-4.mp3"
    ]
   ]
  },
  {
   "chapter": 11,
   "frame": 16,
   "title": "Grace",
   "words": "Sarko could stand beside his friends without controlling every outcome. The company closed ranks around him.",
   "lines": [
    [
     "Levi",
     "God does not unite perfect souls. He unites surrendered ones.",
     "opening-surrender-5.mp3"
    ],
    "book:2:0",
    "book:2:1",
    "book:2:2"
   ]
  }
 ],
 [
  {
   "chapter": 12,
   "frame": 17,
   "title": "The Dragon King",
   "words": "Malachar staggered back. A black dragon blotted out the sky. On its back stood a white tiger wearing a crown. Malachar bowed.",
   "lines": [
    [
     "Malachar",
     "My king.",
     "opening-rexArrival-0.mp3"
    ],
    [
     "Levi",
     "Rex Draconum. Why reveal yourself now?",
     "opening-rexArrival-1.mp3"
    ],
    [
     "Rex",
     "Because hope grows dangerous when ignored. Allow me to correct your expectations.",
     "opening-rexArrival-2.mp3"
    ]
   ]
  },
  {
   "chapter": 12,
   "frame": 17,
   "title": "A shattered sanctuary",
   "words": "Rex broke through Sarko’s protection with a single blow. Malachar moved to finish the fight.",
   "lines": [
    [
     "Sarko",
     "My sanctuary... he shattered it without trying.",
     "opening-rexArrival-3.mp3"
    ],
    [
     "Malachar",
     "My king, we can finish them.",
     "opening-rexAfter-0.mp3"
    ],
    [
     "Rex",
     "No. They are not ready. The Heavenly City will reveal whether their faith was ever real.",
     "opening-rexAfter-1.mp3"
    ]
   ]
  },
  {
   "chapter": 12,
   "frame": 16,
   "title": "The teacher stays",
   "words": "Rex flew away with Malachar. Diago stood between his exhausted students and the creatures still advancing. Sarko refused to leave his teacher behind.",
   "lines": [
    [
     "Sarko",
     "Divine Restoration. Come back to the light, everyone.",
     "opening-rexAfter-2.mp3"
    ],
    [
     "Naomi",
     "The Spirit of God sustains us.",
     "opening-rexAfter-3.mp3"
    ],
    [
     "Levi",
     "And through the Son, we stand. This was not the end of our road.",
     "opening-rexAfter-4.mp3"
    ],
    [
     "Sarko",
     "This is not just power. It is purpose.",
     "opening-rexAfter-5.mp3"
    ]
   ]
  },
  {
   "chapter": 13,
   "frame": 18,
   "title": "Breath of Heaven",
   "words": "Creatures of stone and root flooded the garden. Levi was trapped. Magnar was down. Hailey steadied her bow and took one breath.",
   "lines": [
    [
     "Hailey",
     "There are too many angles. I am afraid I will miss when you need me most.",
     "opening-breath-0.mp3"
    ],
    [
     "Hailey",
     "Celestial Rain!",
     "opening-breath-2.mp3"
    ]
   ]
  }
 ],
 [
  {
   "chapter": 13,
   "frame": 18,
   "title": "One arrow at a time",
   "words": "The arrows became a sky full of stars. Hailey lowered her bow. Her paws were still shaking.",
   "lines": [
    [
     "Hailey",
     "I almost did not shoot.",
     "opening-breath-3.mp3"
    ],
    [
     "Sarko",
     "But you did. We move forward together.",
     "opening-breath-4.mp3"
    ]
   ]
  },
  {
   "chapter": 13,
   "frame": 16,
   "title": "Stand firm",
   "words": "The creatures regrouped, but this time the company held. Levi called out above the noise. A voice answered from Heaven.",
   "lines": [
    [
     "Levi",
     "Stand firm in faith. You do not have to carry this alone.",
     "opening-breath-1.mp3"
    ],
    [
     "Angel",
     "Faithful ones... continue.",
     "opening-breath-5.mp3"
    ]
   ]
  }
 ],
 [
  {
   "chapter": 14,
   "frame": 19,
   "title": "The King of Lies",
   "words": "Beyond the garden, Naomi stopped in the canyon. Rex had returned. This time he came with an offer.",
   "lines": [
    "book:3:2",
    "book:3:3",
    "book:3:4",
    "book:3:5",
    "book:3:6"
   ]
  },
  {
   "chapter": 14,
   "frame": 19,
   "title": "The offer",
   "words": "Rex knew what Sarko wanted most. If his healing had no limits, no one would ever slip beyond his reach again.",
   "lines": [
    [
     "Sarko",
     "If my healing had no limits... could I keep everyone safe?",
     "opening-kingLies-1.mp3"
    ],
    [
     "Rex",
     "What if you no longer served Heaven, but surpassed it?",
     "opening-kingLies-3.mp3"
    ]
   ]
  },
  {
   "chapter": 14,
   "frame": 20,
   "title": "The choice",
   "words": "“Creation does not surpass its Creator,” Levi answered. The promise still tugged at Sarko. Then Naomi cried out.",
   "lines": [
    [
     "Naomi",
     "Sarko, do not listen. He is using your fear of failure.",
     "opening-kingLies-2.mp3"
    ],
    [
     "Sarko",
     "I remember what carried us here. Love—not control.",
     "opening-kingLies-5.mp3"
    ]
   ]
  },
  {
   "chapter": 15,
   "frame": 22,
   "title": "The first strike",
   "words": "Above the canyon, Rex raised his hand. The dragon opened its jaws.",
   "lines": [
    "book:4:0",
    "book:4:1",
    "book:4:2",
    "book:4:3",
    "book:4:4"
   ]
  },
  {
   "chapter": 15,
   "frame": 21,
   "title": "The cost of standing together",
   "words": "The dragon’s blast shattered Hailey’s bow and struck her arm. Sarko ran to her.",
   "lines": [
    [
     "Naomi",
     "Hailey! Sarko, she needs you!",
     "opening-restoration-0.mp3"
    ],
    [
     "Sarko",
     "Divine Restoration! Stay with us.",
     "opening-restoration-1.mp3"
    ],
    [
     "Hailey",
     "That was unpleasant. My bow—there. I can still fight.",
     "opening-restoration-2.mp3"
    ],
    [
     "Waiz",
     "She said that so calmly!",
     "opening-restoration-3.mp3"
    ]
   ]
  },
  {
   "chapter": 15,
   "frame": 22,
   "title": "Love restores",
   "words": "Hailey picked up another bow. For the first time, Rex hesitated.",
   "lines": [
    [
     "Rex",
     "You restored what was destroyed...",
     "opening-restoration-4.mp3"
    ],
    [
     "Sarko",
     "I supported her. The regeneration is part of how the Creator made her. Love restores what power destroys.",
     "opening-restoration-5.mp3"
    ],
    [
     "Levi",
     "Now! Every opening, cover one another. Together!",
     "opening-restoration-6.mp3"
    ]
   ]
  }
 ]
]
const bookLine=(c,n)=>{const [file,name,words]=bookScenes[c][n];return [name,words,file+'.mp3']}
for(const group of groups)for(const p of group)p.lines=p.lines.map(l=>{
 if(Array.isArray(l))return l
 const [,c,n]=l.split(':')
 return bookLine(c,n)
})
const closing=ending.map((p,i)=>({...p,closing:true,chapter:i<5?15:i<13?16:17,lines:p.lines.slice()}))
closing[4].lines.push(bookLine(5,3))
closing[6].lines.splice(1,0,bookLine(5,5))
closing[7].lines.push(...[10,11,12].map(i=>bookLine(5,i)))
// The invitation comes before the group kneels, and Cassiel speaks before the embrace.
closing[10].lines.push(closing[11].lines.shift())
closing[10].cue='Stay with Jesus'
closing[11].words='The whole team knelt. Jesus stepped forward and reached down to Sarko.'
closing[11].track=null
closing[18].frame=11
closing[18].words='Light surrounded Rex and he was gone. Distant trumpets sounded. Jesus looked toward the gates.'
closing[18].track=null
const arrival=closing[18].lines.splice(1)
closing[19].cue='Look toward the roads'
closing.splice(19,0,{chapter:17,closing:true,frame:10,title:'An old friend',words:'Six travellers appeared on the western road. At the back was a tiger with a scar across one eye. Levi froze.',lines:arrival,cue:'Listen to Cassiel'})
closing.at(-1).epilogue='Their journey toward the City was over. But their purpose had only just begun.'
groups.push(closing)
export const campaignFiles=[...new Set(groups.flat(2).flatMap(p=>p.lines.map(l=>l[2])).filter(f=>f.startsWith('opening-')))]
export function campaignPages(g){
 return groups[g.end==='First Light restored'?10:Math.max(0,Math.min(9,g.total))]
}
export function chapterLabel(g){
 const group=campaignPages(g),a=group[0].chapter,b=group.at(-1).chapter
 return a===b?'Chapter '+a+' · '+chapters[a-1]:'Chapters '+a+'–'+b
}
