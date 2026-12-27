// Chapter 15 through The Undying Earth. Stable clip keys keep rerenders incremental.
// The card roster calls Magnar Isaac. Keep his existing rhino voice.
const cast={Magnar:'Isaac'}
export const ending=[]
export const closingVoices=new Map()
function beat(frame,title,words,cue,...speeches){
 const track='page-end-'+ending.length+'.mp3'
 closingVoices.set(track,['Narrator',words])
 const lines=speeches.map(([role,text,old],i)=>{
  const file=old?'opening-'+old+'.mp3':track.replace('.mp3','-'+i+'.mp3')
  if(!old)closingVoices.set(file,[cast[role]||role,text])
  return [role,text,file]
 })
 ending.push({frame,title,words,cue,lines,track})
}
beat(12,'The opening','Every time Rex struck, someone covered the opening. The dragon climbed above the canyon. Hailey drew her bow.','Loose the arrow',
 ['Hailey','Heartseeker!'])
beat(13,'Fortress Descent','The dragon fell. Magnar brought his shield down. Amaya and Waiz rushed in, and Diago broke through the king’s defenses.','Stand with Levi',
 ['Magnar','Fortress Descent!'])
beat(14,'Radiant Judgment','Levi crossed his glowing claws. A cross of light swept through the canyon. The king’s armor split.','Reach out to Rex',
 ['Levi','Radiant Judgment.'])
beat(15,'The Shepherd','Sarko stepped forward. He saw the loneliness behind the king’s anger. He lowered his shield and reached out a paw.','Offer Divine Restoration',
 ['Sarko','Divine Restoration.'])
beat(0,'What love looks like','The dragon dissolved into embers. For a long time Rex stared at his trembling paws.','Stay beside Levi',
 ['Rex','So… this is what unity looks like.','rexDefeat-0'],['Levi','No. This is what love looks like.','rexDefeat-1'])
beat(0,'Alone','Rex looked past Levi at the battered friends holding one another up.','Turn to the others',
 ['Rex','All this time, I thought strength meant never needing anyone.','rexDefeat-2'],['Levi','And where did that road lead you?','rexDefeat-3'],['Rex','Alone.','rexDefeat-4'])
beat(1,'Still together','Waiz surveyed the wreckage. His ears tilted sideways.','Look toward the horizon',
 ['Waiz','Does this count as a team-building exercise?','rexDefeat-6'],['Magnar','Best team building!','rexDefeat-7'],['Hailey','I almost died seven times.'],['Waiz','Only seven? That’s improvement.'])
beat(2,'The City of Light','For the first time since the battle began, they laughed. Then Levi turned. Beyond the canyon, crystal rivers shone through gates of living gold.','Approach the gates',
 ['Naomi','We’re close.'])
beat(3,'Through the gates','The gates swung wide. Magnar sank to his knees. Hailey laughed through her tears. Waiz could manage only one word.','Step into the light',
 ['Angel','The King has awaited your arrival.'],['Waiz','Home.'])
beat(4,'I saw you in the rain','Sarko stopped. The scars in Jesus’ hands shone brighter than the stars. In His eyes was a kindness that reached all the way back to the storm.','Tell Him',
 ['Jesus','I saw you in the rain.','cityWelcome-0'],['Sarko','I thought I had to make up for it.','cityWelcome-1'])
beat(5,'The heart of a Shepherd','Sarko looked down at the shield he had carried across Chadash Adamah. His grip loosened.','Let go of the weight',
 ['Jesus','You were never asked to become everyone’s savior. You were called to follow Me faithfully.','cityWelcome-2'],['Sarko','I can protect them. I can love them. But I am not their Savior.','cityWelcome-3'])
beat(6,'You are home now','The whole team knelt. Jesus bent down, lifted Sarko to his feet and held him close.','Stay in the embrace',
 ['Jesus','Now you understand the heart of a Shepherd.'],['Jesus','No. You are home now.'],['Jesus','Well done.'])
beat(7,'Perfect joy','The Father opened His arms. They ran to Him like children who had been away far too long. He gathered them all in. No striving. No pain. No loneliness. Only joy. Perfect joy.','Look beyond the walls')
beat(8,'The Undying Earth','For once there was no battle waiting beyond the horizon. Below the City, lights moved across distant roads.','Listen',
 ['Sarko','What happens now?'],['Jesus','Now comes responsibility. This world has been restored, but restoration must now spread. For one thousand years, you who carry My mark will reign with Me.'],['Magnar','Reign how?'],['Jesus','Not through domination. Through service.'])
beat(8,'A calling for each','Jesus turned to the friends who had walked this road together.','Stand beside Waiz',
 ['Jesus','Magnar, you will help establish strongholds of protection.'],['Magnar','Shield brother approves.'],['Jesus','Amaya, you will help train defenders. Hailey, you will help restore communities. Naomi, you will help guide those who cannot yet see clearly.'])
beat(8,'To those losing hope','When Jesus spoke his name, the wolf’s ears went up.','Answer the Shepherd’s call',
 ['Jesus','Waiz.'],['Waiz','Uh oh.'],['Jesus','You will encourage those who are losing hope.'],['Waiz','Yeah. I can do that.'])
beat(8,'The Shepherd’s calling','Diago would raise new protectors. Levi would help lead. Then Jesus looked at Sarko.','Look down at the roads',
 ['Jesus','Shepherd, your role remains unchanged.','cityPurpose-0'],['Sarko','Protect people?','cityPurpose-1'],['Jesus','Bring them together.','cityPurpose-2'])
beat(9,'One thousand years','The doors opened. An angel led Rex forward in radiant chains. No crown. No armor. No dragon. Rex looked once at Levi, then at Sarko.','Watch the light close around Rex',
 ['Angel','The prisoner awaits confinement.'],['Jesus','For one thousand years.'])
beat(10,'The western road','Light surrounded Rex, and he was gone. Trumpets sounded. Six travelers approached. At the back walked an older tiger. A scar crossed one eye. Levi froze.','Welcome the travelers',
 ['Jesus','More children are arriving.'],['Levi','Cassiel?'],['Cassiel','Well… Took you long enough.'])
beat(10,'Old friends','For once, the Apostle could barely speak.','Turn toward the roads',
 ['Waiz','You know this guy?'],['Cassiel','We survived training together.'],['Levi','You disappeared.'],['Cassiel','Our road went west. And yours clearly became complicated.'])
beat(11,'The work begins now','More lights appeared on the roads. Then more. Then countless more. Sarko looked at his team. His family.','Results',
 ['Jesus','The work begins now.'])
