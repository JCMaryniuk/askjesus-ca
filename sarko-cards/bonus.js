// Prompt, Scripture reference, correct choice and two distractors.
const bank=[
['Who built the ark?','Genesis 6','Noah','Joseph','Peter'],
['What did Noah see in the sky as a promise?','Genesis 9','🌈 Rainbow','🪁 Kite','🌙 Moon'],
['What did David use to defeat Goliath?','1 Samuel 17','A sling and stone','A net','A bow'],
['Where was Jesus born?','Luke 2','Bethlehem','Rome','Jericho'],
['Which animals surrounded Daniel in the den?','Daniel 6','🦁 Lions','🐻 Bears','🐍 Snakes'],
['What swallowed Jonah?','Jonah 1','🐟 A great fish','🦁 A lion','🐊 A crocodile'],
['Who climbed a tree to see Jesus?','Luke 19','Zacchaeus','Noah','Joseph'],
['What did Jesus calm while in a boat?','Mark 4','🌊 A storm','🔥 A fire','🐝 A swarm'],
['How many loaves did Jesus use to feed the five thousand?','John 6','🍞 Five','🍞 Two','🍞 Ten'],
['What did the lost sheep’s shepherd do?','Luke 15','Looked for it','Went fishing','Took a nap'],
['Who was the mother of Jesus?','Luke 1','Mary','Ruth','Esther'],
['Which bird brought Noah an olive leaf?','Genesis 8','🕊️ Dove','🦉 Owl','🦆 Duck'],
['What did Jesus turn water into at a wedding?','John 2','Wine','Milk','Honey'],
['Who led Israel out of Egypt?','Exodus 14','Moses','David','Solomon'],
['What did the good Samaritan do for the injured man?','Luke 10','Cared for him','Ignored him','Ran away'],
['Which of these is a fruit of the Spirit?','Galatians 5','Kindness','Jealousy','Anger'],
['How many apostles did Jesus choose?','Luke 6','Twelve','Five','Three'],
['Where was baby Moses hidden?','Exodus 2','In a basket','In a tree','In a tent'],
['What did Solomon ask God to give him?','1 Kings 3','Wisdom','Gold','A palace'],
['What did Jesus wash for his disciples?','John 13','Their feet','Their coats','Their boats']
]
export function question(index,shuffle,seat=0,people=1){
return victoryQuestion(index,seat,shuffle,people)
}
export function stat(h,i){
if(i===0)h.atk=(h.atk||0)+1
if(i===1)h.def=(h.def||0)+1
if(i===2){h.max+=3;if(h.hp)h.hp+=3}
return ['+1 Attack','+1 Defense','+3 Health'][i]
}
export function answer(q,h,i,log){
if(!Number.isInteger(i)||i< -1)return false
if(i===-1)return 'done'
if(q.levels){
 if(i<3||i>5)return false
 const picked=q.levels[i-3]
 delete q.levels
 Object.assign(q,picked,{level:i-2})
 return 'show'
}
if(!q.answers||q.claimed||i>=(q.chosen==null?q.answers.length:3))return false
if(q.chosen===undefined&&i>=0){
q.chosen=i
log(h.name+' finished a Bible question.')
return 'show'
}
if(q.chosen!==q.correct)return false
const n=q.level||1
if(i===0)h.atk=(h.atk||0)+n
if(i===1)h.def=(h.def||0)+n
if(i===2){const hp=q.legacy?3:n;h.max+=hp;if(h.hp)h.hp+=hp}
q.claimed=true
log(h.name+' earned +'+n+' '+['Attack','Defense','Max Health'][i]+' for this run')
return 'done'
}

const victoryBank=`What did God call the light on the first day?|Genesis 1:5|Day|Morning|Sky
What did God use to form the first man?|Genesis 2:7|Dust from the ground|Water from a river|Wood from a tree
Who asked God whether he was responsible for his brother Abel?|Genesis 4:9|Cain|Seth|Enoch
What did the dove bring back to Noah after the flood?|Genesis 8:11|An olive leaf|A fig leaf|A grapevine
Why did the builders at Babel stop building their city?|Genesis 11:7–9|They could no longer understand each other|Their stones ran out|A flood swept it away
What did God ask Abram to count to picture how many descendants he would have?|Genesis 15:5|Stars|Trees|Sheep
When three visitors promised Sarah a son, how did she react inside the tent?|Genesis 18:10–12|She laughed|She sang|She wept
Which animal did Abraham find caught by its horns in a thicket?|Genesis 22:13|A ram|A young bull|A wild goat
What did Rebekah offer to do after giving Abraham’s servant a drink?|Genesis 24:18–20|Water his camels|Bake him bread|Wash his clothes
What did Esau trade for a meal of bread and lentil stew?|Genesis 25:29–34|His birthright|His hunting bow|His flock
In Jacob’s dream at Bethel, what reached from earth to heaven?|Genesis 28:12|A stairway|A cedar tree|A pillar of fire
What new name did Jacob receive after wrestling through the night?|Genesis 32:28|Israel|Judah|Ephraim
In Joseph’s first dream, what bowed down to his bundle of grain?|Genesis 37:5–8|His brothers’ bundles|Eleven stars|Seven cows
What did the seven thin cows in Pharaoh’s dream stand for?|Genesis 41:26–30|Seven years of famine|Seven enemy kings|Seven years of plenty
Which brother offered to stay in Egypt as a slave in Benjamin’s place?|Genesis 44:33|Judah|Reuben|Simeon
Who discovered baby Moses among the reeds of the Nile?|Exodus 2:5–6|Pharaoh’s daughter|Moses’ aunt|Pharaoh’s wife
Why did God tell Moses to take off his sandals by the burning bush?|Exodus 3:5|He stood on holy ground|He was about to cross water|He was entering a tent
Who helped Moses speak to Pharaoh?|Exodus 4:14–16 and 7:1–2|Aaron|Joshua|Caleb
What guided the Israelites through the wilderness at night?|Exodus 13:21|A pillar of fire|A shining star|A golden lamp
What food did the Israelites gather from the ground each morning?|Exodus 16:14–21, 31|Manna|Barley|Figs
Who helped Aaron hold up Moses’ hands during the battle with Amalek?|Exodus 17:12|Hur|Joshua|Jethro
Which craftsman did God choose to lead the work on the tabernacle alongside Oholiab?|Exodus 31:1–6|Bezalel|Gideon|Eleazar
What did two scouts carry between them on a pole from the valley of Eshcol?|Numbers 13:23|A cluster of grapes|A jar of honey|A basket of wheat
Which animal spoke to Balaam on the road?|Numbers 22:28|His donkey|His horse|His ox
What did Rahab hang in her window so her household would be spared?|Joshua 2:18–21|A scarlet cord|A white robe|A bronze bell
How many times did Israel march around Jericho on the seventh day?|Joshua 6:15|Seven|Six|Twelve
Which judge settled disputes under a palm tree?|Judges 4:4–5|Deborah|Samuel|Gideon
What did Gideon’s men hide inside their empty jars before the surprise attack?|Judges 7:16|Torches|Trumpets|Stones
What did Samson find in the body of the lion he had killed?|Judges 14:8–9|Bees and honey|A bird’s nest|A silver coin
Who traveled with Naomi to Bethlehem instead of returning to her own people?|Ruth 1:14–19|Ruth|Orpah|Hannah
In whose fields did Ruth gather leftover grain?|Ruth 2:3|Boaz’s|Jesse’s|Elkanah’s
Who helped young Samuel understand that God was calling him?|1 Samuel 3:8–10|Eli|Saul|David
What was David doing when Samuel asked Jesse to send for him?|1 Samuel 16:11|Watching sheep|Practicing with a sling|Playing music for Saul
How many smooth stones did David choose from the stream before facing Goliath?|1 Samuel 17:40|Five|Three|Seven
Which son of Saul made a covenant of friendship with David?|1 Samuel 18:1–4|Jonathan|Abner|Ish-bosheth
Which prophet told David a story about a rich man taking a poor man’s only lamb?|2 Samuel 12:1–7|Nathan|Samuel|Elijah
When God offered Solomon a gift, what did he ask for to help him govern?|1 Kings 3:9|A discerning heart|A larger army|A long life
Which birds brought Elijah food near the brook Kerith?|1 Kings 17:4–6|Ravens|Doves|Eagles
On which mountain did Elijah challenge the prophets of Baal?|1 Kings 18:19–20|Mount Carmel|Mount Sinai|Mount Nebo
How many times did Naaman wash in the Jordan before he was healed?|2 Kings 5:14|Seven|Three|Ten
What lost tool part did Elisha make float in the river?|2 Kings 6:5–7|An iron axe head|A bronze hook|A plow blade
What job did Nehemiah hold before he returned to rebuild Jerusalem’s walls?|Nehemiah 1:11|Cupbearer to the king|Captain of the guard|Temple musician
Who urged Queen Esther to speak to the king on behalf of her people?|Esther 4:13–14|Mordecai|Haman|Ezra
In Psalm 23, where does the shepherd lead the writer to rest and drink?|Psalm 23:2|Green pastures and quiet waters|A palace and a fountain|A vineyard and a well
According to Proverbs, what kind of answer helps calm anger?|Proverbs 15:1|A gentle answer|A clever insult|A louder reply
What everyday object did Jeremiah watch a potter reshape?|Jeremiah 18:3–4|A clay vessel|A woven basket|A copper cup
What covered the valley in Ezekiel’s vision before God brought it to life?|Ezekiel 37:1–3|Dry bones|Broken shields|Dead trees
What did Daniel and his friends request for their ten-day food test?|Daniel 1:12|Vegetables and water|Bread and milk|Fish and honey
What did God send to shut the lions’ mouths while Daniel was in the den?|Daniel 6:22|An angel|A strong wind|A cloud
Which city did Jonah finally visit to deliver God’s warning?|Jonah 3:2–4|Nineveh|Tarshish|Jericho
Which angel told Mary she would give birth to Jesus?|Luke 1:26–31|Gabriel|Michael|An unnamed angel
What name did Zechariah write on a tablet for his newborn son?|Luke 1:59–63|John|Joseph|Samuel
Where did Mary lay Jesus after he was born?|Luke 2:7|In a manger|In a basket|On a throne
Who was watching flocks at night when an angel announced Jesus’ birth?|Luke 2:8–12|Shepherds|Farmers|Fishermen
Which gift did the wise men bring along with gold and frankincense?|Matthew 2:11|Myrrh|Silver|Olive oil
Where did Joseph take Mary and Jesus to escape King Herod?|Matthew 2:13–15|Egypt|Samaria|Syria
Where did Mary and Joseph find twelve-year-old Jesus after searching for him?|Luke 2:46|In the temple|At a city gate|By the Jordan
What food did John the Baptist eat in the wilderness?|Matthew 3:4|Locusts and wild honey|Bread and fish|Dates and figs
What did the Spirit of God look like when descending on Jesus at his baptism?|Matthew 3:16|A dove|A flame|An eagle
How long did Jesus fast in the wilderness before the tempter approached him?|Matthew 4:2–3|Forty days and nights|Seven days and nights|Twelve days and nights
What were Peter and Andrew doing when Jesus called them to follow him?|Matthew 4:18–20|Casting a fishing net|Collecting taxes|Tending sheep
What did Jesus say peacemakers would be called?|Matthew 5:9|Children of God|Teachers of the law|Keepers of the gate
In Jesus’ story about two builders, what protected the wise builder’s house in a storm?|Matthew 7:24–25|A foundation on rock|A roof of cedar|A wall of stones
What work was Matthew doing when Jesus called him?|Matthew 9:9|Collecting taxes|Making tents|Fishing
What did four friends open up to lower a man who could not walk down to Jesus?|Mark 2:3–4|A roof|A city gate|A window
What was Jesus doing in the boat when a violent storm began?|Mark 4:37–38|Sleeping|Teaching|Fishing
In the parable of the sower, what happened to the seed that fell on the path?|Mark 4:4|Birds ate it|Thorns choked it|It grew deep roots
Which small seed did Jesus compare to the kingdom of God?|Mark 4:30–32|Mustard|Barley|Wheat
What did a boy offer before Jesus fed five thousand people?|John 6:8–9|Five loaves and two fish|Two loaves and five fish|Seven loaves and three fish
How many baskets of leftovers did the disciples gather after feeding the five thousand?|John 6:12–13|Twelve|Seven|Five
Which disciple stepped out of the boat to walk on water toward Jesus?|Matthew 14:28–29|Peter|John|Thomas
Who appeared with Jesus when his face shone like the sun on the mountain?|Matthew 17:2–3|Moses and Elijah|David and Solomon|Abraham and Isaac
In Jesus’ parable, who stopped to help a wounded traveler after two others passed by?|Luke 10:30–34|A Samaritan|A priest|A Levite
What did Mary do while her sister Martha was busy preparing for their guest?|Luke 10:39–40|Listened to Jesus|Drew water|Went to the market
How many sheep did the shepherd leave behind to search for the missing one?|Luke 15:4|Ninety-nine|Ninety|Ten
When the younger son returned home, what did his father do while the son was still far away?|Luke 15:20|Ran to embrace him|Sent a servant to question him|Shut the gate
How many of the ten men healed of leprosy came back to thank Jesus?|Luke 17:15–18|One|Three|All ten
What kind of tree did Zacchaeus climb to see Jesus over the crowd?|Luke 19:4|A sycamore-fig tree|An olive tree|A palm tree
Where did Jesus perform his first sign by turning water into wine?|John 2:1–11|Cana|Bethany|Nazareth
Who visited Jesus at night to ask about his teaching?|John 3:1–2|Nicodemus|Zacchaeus|Jairus
What did Jesus first ask the Samaritan woman at the well to give him?|John 4:7|A drink|A loaf of bread|A coin
How long had Lazarus been in the tomb when Jesus arrived in Bethany?|John 11:17|Four days|Two days|Seven days
Which disciple objected when Jesus began washing the disciples’ feet?|John 13:6–8|Peter|Philip|Andrew
What did Jesus call his followers in the picture of himself as a vine?|John 15:5|Branches|Roots|Seeds
What was the name of the place where Jesus prayed just before his arrest?|Matthew 26:36|Gethsemane|Golgotha|Emmaus
Who was made to carry Jesus’ cross on the way to Golgotha?|Mark 15:21|Simon of Cyrene|Joseph of Arimathea|Simon Peter
Who asked Pilate for Jesus’ body and placed it in a tomb?|Matthew 27:57–60|Joseph of Arimathea|James son of Zebedee|Andrew
Who first thought the risen Jesus was the gardener?|John 20:14–16|Mary Magdalene|Martha|Joanna
When did the two travelers to Emmaus recognize the risen Jesus?|Luke 24:30–31|When he broke bread|When they reached a well|When he entered the town
Which disciple was absent when the risen Jesus first appeared to the gathered disciples in John’s account?|John 20:24|Thomas|Peter|Philip
Who was chosen by lot to take Judas’s place among the apostles?|Acts 1:23–26|Matthias|Barnabas|Stephen
What sound filled the house when the Holy Spirit came at Pentecost?|Acts 2:2|A powerful rushing wind|A trumpet blast|A crashing wave
At which temple gate did Peter and John meet a man who could not walk?|Acts 3:2–4|The Beautiful Gate|The Sheep Gate|The Water Gate
Which prophet’s book was the Ethiopian official reading when Philip approached his chariot?|Acts 8:28–30|Isaiah|Jeremiah|Daniel
Near which city did Saul see a bright light and hear Jesus speak?|Acts 9:3–5|Damascus|Jerusalem|Antioch
What did the disciples use to lower Saul through an opening in the city wall at night?|Acts 9:25|A basket|A fishing net|A wooden chair
What did Lydia sell before she welcomed Paul and his companions into her home?|Acts 16:14–15|Purple cloth|Perfume|Pottery
What were Paul and Silas doing just before an earthquake shook the prison at midnight?|Acts 16:25–26|Praying and singing|Sleeping|Writing letters
What trade did Paul share with Aquila and Priscilla in Corinth?|Acts 18:2–3|Making tents|Building boats|Working silver
In Paul’s description of the armor of God, what does the shield represent?|Ephesians 6:16|Faith|Truth|Salvation`.split('\n').map(row=>row.split('|'))
function classic(n,seat,shuffle){
let deck=shuffle('victory-deck',victoryBank.length)
let [prompt,verse,...answers]=victoryBank[deck[(n+13*seat)%deck.length]]
let order=shuffle('victory-'+n+'-'+seat,3)
return {prompt,verse,answers:order.map(i=>answers[i]),correct:order.indexOf(0),number:n}
}
// One-based source rows. Classify detailed names, places and numbers separately.
const hardRows=new Set([9,13,15,21,22,23,25,26,27,28,31,35,36,39,40,41,42,46,48,52,55,58,62,64,70,72,77,79,82,85,86,87,89,91,93,94,97,99])
const decks=[bank,victoryBank.filter((_,i)=>!hardRows.has(i+1)),victoryBank.filter((_,i)=>hardRows.has(i+1))]
function tiered(n,seat,shuffle){
 const levels=decks.map((deck,d)=>{
  const order=shuffle('level-'+d+'-'+Math.floor(n/deck.length),deck.length)
  const [prompt,verse,...choices]=deck[order[(n+seat)%deck.length]]
  const choicesOrder=shuffle('choices-'+d+'-'+seat+'-'+n,3)
  return {prompt,verse,answers:choicesOrder.map(i=>choices[i]),correct:choicesOrder.indexOf(0)}
 })
 return {number:n,levels}
}
export function publicQuiz(q){
 if(!q)return q
 if(q.levels)return {number:q.number,levels:true}
 const copy={...q}
 if(copy.chosen==null)delete copy.correct
 return copy
}
export function restoreLegacyQuiz(s,seat,shuffle){
 const q=s.questionsBySeat?.[seat]
 if(q?.levels)Object.assign(q,classic(q.number,seat,shuffle),{levels:null,legacy:true})
}


// Keep the old decks intact for saved Survival replays.
const opening=bank.slice()
opening[8]=['Who baptized Jesus in the Jordan?','Mark 1:9','John','Paul','James']
opening[18]=['Who was the first king of Israel?','1 Samuel 10:24','Saul','David','Solomon']
const extra=[
 'Moses','☀️ Sun','A sword','Nazareth','🐺 Wolves','🦅 An eagle','Matthew','🌋 A volcano','Peter','Built a fence',
 'Elizabeth','🐦 Sparrow','Oil','Joshua','Sent him home alone','Envy','Seven','In a cave','Samuel','Their hands',
 'Evening','Clay bricks','Abel','A palm branch','They lost their tools','Grains of wheat','She danced','A lamb','Feed his sheep','His sandals',
 'A tower','Benjamin','Twelve trees','Seven seasons of war','Levi','Miriam','He was entering a palace','Eleazar','A burning bush','Dates',
 'Caleb','Joshua','A sack of olives','His camel','A blue sash','Forty','Samson','Water','A golden ring','Esther',
 'Saul’s','Nathan','Gathering grain','Twelve','Adonijah','Elisha','More treasure','Sparrows','Mount Zion','Twelve',
 'A silver knife','Royal scribe','Nehemiah','A hill and a tower','A sharp rebuke','A wooden bowl','Fallen pillars','Grain and oil','A pillar of fire','Babylon',
 'A group of angels','Zechariah','On a bed','Merchants','Spices from Sheba','Galilee','At a wedding','Olives and bread','A cloud','Twenty days and nights',
 'Harvesting barley','Judges of Israel','A high tower','Selling grain','A courtyard gate','Eating','It fell into water','Flax','Three loaves and two fish','Ten',
 'Andrew','Enoch and Noah','A soldier','Served the meal','Fifty','Prepared a list of debts','Nine','A cedar','Capernaum','Philip',
 'A rope','Three days','Matthew','Flowers','Bethany','Barabbas','Simon of Cyrene','Salome','When he explained Scripture','Andrew',
 'Silas','A roll of thunder','The East Gate','Ezekiel','Tarsus','A sling','Spices','Sharing a meal','Fishing','Righteousness'
]
const pool=[...opening,...victoryBank]
export function victoryQuestion(n,seat,shuffle,people=1){
 // All seats use the same permutation. The next round continues after the last seat.
 const at=(n*people+seat)%pool.length
 const row=shuffle('table-deck-v2',pool.length)[at]
 const [prompt,verse,right,...wrong]=pool[row]
 wrong.push(extra[row])
 const distractors=shuffle('wrong-'+n+'-'+seat,3).map(i=>wrong[i])
 const levels=[2,3,4].map(count=>{
  const choices=[right,...distractors.slice(0,count-1)]
  const order=shuffle('answers-'+n+'-'+seat+'-'+count,count)
  return {prompt,verse,answers:order.map(i=>choices[i]),correct:order.indexOf(0)}
 })
 return {number:n,levels}
}
export function restoreTieredQuiz(s,seat,shuffle){
 const q=s.questionsBySeat?.[seat]
 if(q?.levels)Object.assign(q,tiered(q.number,seat,shuffle))
}
