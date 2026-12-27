// Prompt, Scripture reference, correct choice and two distractors.
const bank=[
["Who built the ark to survive the flood?","Genesis 6:13–22","Noah","Joseph","Peter"],
["What sign did God put in the clouds after the flood?","Genesis 9:12–17","A rainbow","A kite","The moon"],
["What did David use to knock Goliath down?","1 Samuel 17:49","A sling and a stone","A net","A bow"],
["Where was Jesus born?","Luke 2:4–7","Bethlehem","Rome","Jericho"],
["What animals were in the den with Daniel?","Daniel 6:16–22","Lions","Bears","Snakes"],
["What swallowed Jonah?","Jonah 1:17","A huge fish","A lion","A crocodile"],
["Who climbed a tree to see Jesus?","Luke 19:2–4","Zacchaeus","Noah","Joseph"],
["What did Jesus calm while he was in a boat?","Mark 4:37–39","A storm","A fire","A crowd"],
["Who baptized Jesus in the Jordan River?","Mark 1:9","John the Baptist","Paul","James"],
["What did the shepherd do when he lost one sheep?","Luke 15:4","Went to find it","Went fishing","Took a nap"],
["Who was Jesus’ mother?","Luke 1:30–31","Mary","Ruth","Esther"],
["Which bird brought Noah an olive leaf?","Genesis 8:11","A dove","An owl","A duck"],
["What did Jesus turn water into at a wedding?","John 2:7–11","Wine","Milk","Honey"],
["Who did God send to lead Israel out of Egypt?","Exodus 3:10","Moses","David","Solomon"],
["What did the Samaritan do for the injured man?","Luke 10:33–34","Bandaged his wounds","Called a doctor","Gave him a horse"],
["Which of these does Paul call a fruit of the Spirit?","Galatians 5:19–23","Kindness","Jealousy","Anger"],
["How many apostles did Jesus choose?","Luke 6:13","Twelve","Five","Three"],
["What did Moses’ mother put him in by the river?","Exodus 2:3","A basket","A boat","A wooden box"],
["Who was Israel’s first king?","1 Samuel 10:20–24","Saul","David","Solomon"],
["What did Jesus wash for his disciples?","John 13:5","Their feet","Their coats","Their boats"]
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
q.claimed=true;q.bonus=i
log(h.name+' earned +'+n+' '+['Attack','Defense','Max Health'][i]+' for this run')
return 'done'
}

const victoryBank=`What did God call the light on the first day?|Genesis 1:5|Day|Morning|Sky
What did God use to make the first man?|Genesis 2:7|Dust from the ground|Water from a river|Wood from a tree
Who asked God if he had to look after Abel?|Genesis 4:9|Cain|Seth|Enoch
What did the dove bring back to Noah?|Genesis 8:11|An olive leaf|A fig leaf|A grapevine
Why did the people stop building the city of Babel?|Genesis 11:7–9|They couldn’t understand each other|They ran out of stones|A flood destroyed it
What did God ask Abram to count in the sky?|Genesis 15:5|The stars|The clouds|The birds
What did Sarah do when she heard she would have a son?|Genesis 18:10–12|She laughed|She sang|She wept
What animal did Abraham see caught by its horns?|Genesis 22:13|A ram|A young bull|A wild goat
What did Rebekah offer to do for the servant’s camels?|Genesis 24:18–20|Give them water|Feed them grain|Lead them home
What did Esau sell to Jacob for a meal?|Genesis 25:29–34|His birthright|His hunting bow|His flock
What did Jacob see reaching up to heaven in his dream?|Genesis 28:12|A ladder|A cedar tree|A pillar of fire
What new name did God give Jacob?|Genesis 35:10|Israel|Judah|Ephraim
In Joseph’s dream, what bowed to his bundle of grain?|Genesis 37:5–8|His brothers’ bundles|Eleven stars|Seven cows
What did the seven thin cows in Pharaoh’s dream mean?|Genesis 41:26–30|Seven years without enough food|Seven enemy kings|Seven years of plenty
Who offered to be a slave in Benjamin’s place?|Genesis 44:18, 33|Judah|Reuben|Simeon
Who found baby Moses in a basket by the Nile?|Exodus 2:3–6|Pharaoh’s daughter|Moses’ aunt|Pharaoh’s wife
Why did God tell Moses to take off his sandals?|Exodus 3:5|He stood on holy ground|He was about to cross water|He was entering a tent
Who spoke to Pharaoh for Moses?|Exodus 7:1–2|Aaron|Joshua|Caleb
What did God use to guide Israel at night?|Exodus 13:21|A pillar of fire|A shining star|A golden lamp
What food did God send each morning in the desert?|Exodus 16:14–15, 21, 31|Manna|Barley|Figs
Who helped Aaron hold up Moses’ hands?|Exodus 17:12|Hur|Joshua|Jethro
Who did God choose to work with Oholiab on the tabernacle?|Exodus 31:1–6|Bezalel|Gideon|Eleazar
What fruit did two men carry between them on a pole?|Numbers 13:23|Grapes|Dates|Apples
What animal spoke to Balaam?|Numbers 22:28|A donkey|A horse|An ox
What did Rahab tie in her window?|Joshua 2:18–21|A red cord|A white robe|A bronze bell
How many times did Israel march around Jericho on day seven?|Joshua 6:15|Seven|Six|Twelve
Who judged Israel under a palm tree?|Judges 4:4–5|Deborah|Samuel|Gideon
What did Gideon’s men put inside their jars?|Judges 7:16|Torches|Trumpets|Stones
What did Samson find inside the dead lion?|Judges 14:8–9|Bees and honey|A bird’s nest|A silver coin
Who went to Bethlehem with Naomi?|Ruth 1:14–19|Ruth|Orpah|Hannah
Who owned the field where Ruth gathered grain?|Ruth 2:3|Boaz|Jesse|Elkanah
Who helped Samuel realize God was calling him?|1 Samuel 3:8–10|Eli|Saul|David
What was David doing when Samuel sent for him?|1 Samuel 16:11|Watching sheep|Practicing with a sling|Playing music for Saul
How many stones did David pick up before he fought Goliath?|1 Samuel 17:40|Five|Three|Seven
Which son of Saul became David’s close friend?|1 Samuel 18:1–4|Jonathan|Abner|Ish-bosheth
Which prophet told David about a poor man’s lamb?|2 Samuel 12:1–7|Nathan|Samuel|Elijah
What did Solomon ask God to give him as king?|1 Kings 3:9–12|Wisdom to rule fairly|A bigger army|A long life
Which birds brought Elijah food by the stream?|1 Kings 17:4–6|Ravens|Doves|Eagles
Where did Elijah face the prophets of Baal?|1 Kings 18:19–20|Mount Carmel|Mount Sinai|Mount Nebo
How many times did Naaman dip into the Jordan River?|2 Kings 5:14|Seven|Three|Ten
What did Elisha make float in the river?|2 Kings 6:5–7|An iron axe head|A bronze hook|A plow blade
What was Nehemiah’s job in the king’s court?|Nehemiah 1:11|Cupbearer to the king|Captain of the guard|Temple musician
Who asked Esther to speak to the king for her people?|Esther 4:7–14|Mordecai|Haman|Ezra
What are the waters like in Psalm 23?|Psalm 23:2|Calm|Rough|Muddy
What kind of reply calms anger in Proverbs 15?|Proverbs 15:1|A gentle reply|An insult|A shout
What was the potter making when Jeremiah saw him?|Jeremiah 18:3–4|A clay pot|A basket|A copper cup
What filled the valley in Ezekiel’s vision?|Ezekiel 37:1–3|Dry bones|Broken shields|Dead trees
What did Daniel ask to eat and drink for ten days?|Daniel 1:12|Vegetables and water|Bread and milk|Fish and honey
Who did God send to shut the lions’ mouths?|Daniel 6:22|An angel|A soldier|A shepherd
Where did Jonah go to give God’s warning?|Jonah 3:2–4|Nineveh|Tarshish|Jericho
Which angel told Mary she would have a son?|Luke 1:26–31|Gabriel|Michael|An angel with no name given
What name did Zechariah write down for his baby boy?|Luke 1:59–63|John|Joseph|Samuel
Where did Mary lay Jesus after he was born?|Luke 2:7|In a manger|In a basket|On a throne
Who heard about Jesus’ birth while out in the fields?|Luke 2:8–12|Shepherds|Farmers|Fishermen
What did the wise men bring besides gold and frankincense?|Matthew 2:11|Myrrh|Silver|Olive oil
Where did Joseph take Jesus and Mary to escape Herod?|Matthew 2:13–15|Egypt|Samaria|Syria
Where did Mary and Joseph find Jesus when he was twelve?|Luke 2:42–46|In the temple|At a city gate|By the Jordan
What did John the Baptist eat in the wilderness?|Matthew 3:4|Locusts and wild honey|Bread and fish|Dates and figs
At Jesus’ baptism, the Spirit came down like what bird?|Matthew 3:16|A dove|A raven|An eagle
How long did Jesus go without food in the wilderness?|Matthew 4:2–3|Forty days and nights|Seven days and nights|Twelve days and nights
What were Peter and Andrew doing when Jesus called them?|Matthew 4:18–20|Casting a fishing net|Collecting taxes|Tending sheep
What did Jesus say peacemakers would be called?|Matthew 5:9|Children of God|Teachers of the law|Keepers of the gate
In Jesus’ story, what did the wise man build his house on?|Matthew 7:24–25|Rock|Sand|Clay
What was Matthew’s job when Jesus called him?|Matthew 9:9–10, 10:3|Tax collector|Tentmaker|Fisherman
Where did the men make a hole to lower a man to Jesus?|Mark 2:3–4|In the roof|In a gate|In a wall
What was Jesus doing in the boat during the storm?|Mark 4:37–38|Sleeping|Teaching|Fishing
In Jesus’ story, what happened to the seed on the path?|Mark 4:4|Birds ate it|Thorns choked it|It grew deep roots
In Jesus’ story, what kind of seed is God’s kingdom like?|Mark 4:30–32|Mustard|Barley|Wheat
What food did the boy have when Jesus fed the 5,000?|John 6:8–9|Five loaves and two fish|Two loaves and five fish|Seven loaves and three fish
How many baskets were left over after Jesus fed the 5,000?|John 6:10–13|Twelve|Seven|Five
Who walked on water toward Jesus?|Matthew 14:28–29|Peter|John|Thomas
Who appeared with Jesus when his face shone like the sun?|Matthew 17:2–3|Moses and Elijah|David and Solomon|Abraham and Isaac
Who stopped to help the injured man in Jesus’ story?|Luke 10:30–34|A Samaritan|A priest|A Levite
What did Mary do while her sister Martha was busy?|Luke 10:39–40|Listened to Jesus|Drew water|Went to the market
How many sheep did the shepherd leave to find the lost one?|Luke 15:4|Ninety-nine|Ninety|Ten
What did the father do when he saw his lost son coming home?|Luke 15:20|Ran to hug him|Sent a servant to meet him|Shut the gate
Jesus healed ten men with leprosy. How many returned to thank him?|Luke 17:12–18|One|Three|All ten
What kind of tree did Zacchaeus climb?|Luke 19:4|A sycamore-fig tree|An olive tree|A palm tree
In which town did Jesus turn water into wine?|John 2:1–11|Cana|Bethany|Nazareth
Who came to talk to Jesus at night?|John 3:1–2|Nicodemus|Zacchaeus|Jairus
What did Jesus ask the woman at the well to give him?|John 4:7|A drink|A loaf of bread|A coin
How many days had Lazarus been in the tomb when Jesus arrived?|John 11:17|Four days|Two days|Seven days
Who told Jesus not to wash his feet?|John 13:6–8|Peter|Philip|Andrew
Jesus said he was the vine. What did he call his followers?|John 15:5|Branches|Roots|Seeds
Where did Jesus pray just before he was arrested?|Matthew 26:36|Gethsemane|Golgotha|Emmaus
Who was forced to carry Jesus’ cross?|Mark 15:21|Simon of Cyrene|Joseph of Arimathea|Simon Peter
Who asked Pilate for Jesus’ body?|Matthew 27:57–60|Joseph of Arimathea|James son of Zebedee|Andrew
Who mistook Jesus for a gardener after he rose from the dead?|John 20:14–16|Mary Magdalene|Martha|Joanna
When did the two people in Emmaus recognize Jesus?|Luke 24:30–31|When he broke bread|When they reached a well|When he entered the town
Who was missing when the risen Jesus visited the disciples?|John 20:19–25|Thomas|Peter|Philip
Who took Judas’ place as an apostle?|Acts 1:23–26|Matthias|Barnabas|Stephen
What did the people in the house hear at Pentecost?|Acts 2:1–2|A sound like a strong wind|A trumpet|A crashing wave
At which gate did Peter and John meet a man who couldn’t walk?|Acts 3:2–4|The Beautiful Gate|The Sheep Gate|The Water Gate
Which prophet’s book was the Ethiopian official reading?|Acts 8:28–30|Isaiah|Jeremiah|Daniel
What city was Saul near when Jesus spoke to him?|Acts 9:3–5|Damascus|Jerusalem|Antioch
How did the disciples lower Saul down the city wall?|Acts 9:25|In a basket|In a fishing net|On a wooden chair
What did Lydia sell?|Acts 16:14–15|Purple cloth|Perfume|Pottery
What were Paul and Silas doing in prison at midnight?|Acts 16:25–26|Praying and singing|Sleeping|Writing letters
What work did Paul do with Aquila and Priscilla?|Acts 18:2–3|Making tents|Building boats|Making silver items
In the armor of God, what does the shield stand for?|Ephesians 6:16|Faith|Truth|Salvation`.split('\n').map(row=>row.split('|'))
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


// Preserve row and choice positions for saved Survival replays.
const extra=[
 "Moses", "The sun", "A spear", "Nazareth", "Wolves", "An eagle", "Matthew", "A herd of cattle", "Peter", "Built a fence",
 "Elizabeth", "A sparrow", "Oil", "Joshua", "Took him to the temple", "Envy", "Seven", "A clay jar", "Samuel", "Their hands",
 "Evening", "Clay bricks", "Abel", "A palm branch", "They lost their tools", "The planets", "She danced", "A lamb", "Brush them", "His sandals",
 "A tower", "Benjamin", "Twelve trees", "Seven years of war", "Levi", "Miriam", "He was entering a palace", "Eleazar", "A burning bush", "Dates",
 "Caleb", "Joshua", "Olives", "A camel", "A blue sash", "Forty", "Samson", "Water", "A golden ring", "Esther",
 "Saul", "Nathan", "Gathering grain", "Twelve", "Adonijah", "Elisha", "More wealth", "Sparrows", "Mount Zion", "Twelve",
 "A silver knife", "Royal scribe", "Nehemiah", "Frozen", "A threat", "A wooden bowl", "Fallen pillars", "Grain and oil", "A king", "Babylon",
 "A group of angels", "Zechariah", "On a bed", "Merchants", "Spices from Sheba", "Galilee", "At a wedding", "Olives and bread", "A sparrow", "Twenty days and nights",
 "Harvesting barley", "Judges of Israel", "Grass", "Farmer", "In a door", "Eating", "It fell into water", "Flax", "Three loaves and two fish", "Ten",
 "Andrew", "Enoch and Noah", "A soldier", "Served the meal", "Fifty", "Asked for his money back", "Nine", "A cedar", "Capernaum", "Philip",
 "A rope", "Three days", "Matthew", "Flowers", "Bethany", "Barabbas", "Simon of Cyrene", "Salome", "When he explained Scripture", "Andrew",
 "Silas", "Thunder", "The East Gate", "Ezekiel", "Tarsus", "In a sling", "Spices", "Sharing a meal", "Fishing", "Righteousness",
]
const hardDeck=`Which king brought out bread and wine when Abram returned from rescuing Lot?|Genesis 14:18|Melchizedek|Abimelech|Mamre|Ephron
From whom did Abraham buy the field containing the cave of Machpelah?|Genesis 23:16–17|Ephron|Hamor|Araunah|Abimelech
At which well did Isaac say the Lord had made room for them?|Genesis 26:22|Rehoboth|Esek|Sitnah|Beersheba
Which of Jacob’s sons offered himself as a slave in Benjamin’s place?|Genesis 44:18–34|Judah|Reuben|Simeon|Levi
On whose head did Jacob place his right hand when blessing Joseph’s sons?|Genesis 48:14|Ephraim|Manasseh|Joseph|Benjamin
Who held up Moses’ hands alongside Aaron in the battle against Amalek?|Exodus 17:12|Hur|Joshua|Caleb|Eleazar
Which tribe did Bezalel, son of Uri, belong to?|Exodus 31:2|Judah|Dan|Levi|Ephraim
Who was appointed to work alongside Bezalel on the tabernacle?|Exodus 31:6|Oholiab|Ithamar|Hur|Phinehas
Which sons of Aaron offered unauthorized fire before the Lord?|Leviticus 10:1|Nadab and Abihu|Eleazar and Ithamar|Nadab and Ithamar|Eleazar and Abihu
Who spoke against Moses with Aaron and was struck with leprosy?|Numbers 12:10|Miriam|Zipporah|Deborah|Huldah
What was Joshua called before Moses renamed him?|Numbers 13:16|Hoshea|Othniel|Shammua|Jephunneh
Whose daughters brought the inheritance case before Moses?|Numbers 27:1|Zelophehad|Machir|Gilead|Hepher
From which mountain did Moses see the land before his death?|Deuteronomy 34:1|Nebo|Hor|Ebal|Gerizim
Which city did Caleb receive as an inheritance from Joshua?|Joshua 14:13|Hebron|Shiloh|Bethel|Jericho
Who took the concealed silver, gold and garment from Jericho?|Joshua 7:20–21|Achan|Zabdi|Zerah|Carmi
Which judge captured Debir before becoming Israel’s first deliverer?|Judges 1:13|Othniel|Ehud|Shamgar|Gideon
Whose wife was Jael, who killed Sisera?|Judges 4:17|Heber|Barak|Jabin|Lapidoth
Which judge defeated six hundred Philistines with an ox goad?|Judges 3:31|Shamgar|Samson|Ehud|Jephthah
Which servant went down with Gideon to the enemy camp?|Judges 7:11|Purah|Zebah|Zalmunna|Joash
Which tree agreed to rule in Jotham’s parable?|Judges 9:14–15|Bramble|Fig|Olive|Vine
What did the nearer redeemer remove to confirm the transaction with Boaz?|Ruth 4:7–8|A shoe|A signet ring|A belt|A cloak
Which son of Ruth and Boaz became Jesse’s father?|Ruth 4:17|Obed|Jesse|Salmon|Perez
What name did Samuel give the stone between Mizpah and Shen?|1 Samuel 7:12|Ebenezer|Bethel|Galeed|Gilgal
Who was the priest who gave David the consecrated bread at Nob?|1 Samuel 21:1–6|Ahimelech|Abiathar|Zadok|Eli
Who told David that Saul had killed the priests of Nob?|1 Samuel 22:20–21|Abiathar|Doeg|Jonathan|Ahimelech
Near which wilderness did David spare Saul in the cave?|1 Samuel 24:1–4|En Gedi|Ziph|Maon|Paran
Who went down with David into Saul’s camp when they took his spear?|1 Samuel 26:6–7|Abishai|Joab|Asahel|Benaiah
Which son of Jonathan ate at David’s table?|2 Samuel 9:11|Mephibosheth|Ishbosheth|Amnon|Adonijah
Whose counsel did Hushai persuade Absalom to reject?|2 Samuel 17:14|Ahithophel|Joab|Zadok|Nathan
Whose threshing floor did David buy to build an altar in 2 Samuel?|2 Samuel 24:24|Araunah|Naboth|Obededom|Barzillai
Who asked Solomon to give him Abishag as his wife through Bathsheba?|1 Kings 2:13–17|Adonijah|Joab|Abiathar|Shimei
At which place did God appear to Solomon in a dream and invite him to ask for a gift?|1 Kings 3:5|Gibeon|Jerusalem|Hebron|Bethel
Which prophet tore a garment into twelve pieces before Jeroboam?|1 Kings 11:29–31|Ahijah|Shemaiah|Nathan|Elijah
Who hid a hundred prophets in two caves from Jezebel?|1 Kings 18:4|Obadiah|Elijah|Elisha|Micaiah
Which prophet predicted Ahab’s defeat at Ramothgilead despite the other prophets?|1 Kings 22:15–17|Micaiah|Elisha|Ahijah|Jehu
Who asked for a double portion of his teacher’s spirit?|2 Kings 2:9|Elisha|Elijah|Gehazi|Micaiah
Where did Elisha direct Naaman to wash seven times?|2 Kings 5:10|Jordan|Abana|Pharpar|Kishon
Who pursued Naaman to obtain silver and clothing after Elisha declined them?|2 Kings 5:20–22|Gehazi|Hazael|Jehu|Joram
Which priest found the Book of the Law during Josiah’s reign?|2 Kings 22:8|Hilkiah|Shaphan|Jehoiada|Zadok
Which prophetess did Josiah’s officials consult about the book?|2 Kings 22:14|Huldah|Deborah|Noadiah|Anna
Which Persian king issued the proclamation at the beginning of Ezra?|Ezra 1:1|Cyrus|Darius|Artaxerxes|Ahasuerus
What office did Nehemiah hold before returning to Jerusalem?|Nehemiah 1:11|Cupbearer|Scribe|Treasurer|Captain of the guard
Which gate stood near the square where Ezra read the Law?|Nehemiah 8:1|Water Gate|Sheep Gate|Fish Gate|Valley Gate
What was Esther’s Hebrew name?|Esther 2:7|Hadassah|Vashti|Zeresh|Abihail
Which of Job’s visitors waited to speak because the others were older?|Job 32:4|Elihu|Eliphaz|Bildad|Zophar
In Isaiah’s vision, what did a seraph use to touch his lips?|Isaiah 6:6–7|A live coal|A scroll|An olive branch|A golden reed
Which scribe wrote down Jeremiah’s words on a scroll?|Jeremiah 36:4|Baruch|Neriah|Jehudi|Gemariah
Where was Jeremiah’s field that he bought from Hanameel?|Jeremiah 32:7|Anathoth|Ramah|Mizpah|Shiloh
Beside which river did Ezekiel see his opening vision?|Ezekiel 1:1|Chebar|Ulai|Hiddekel|Euphrates
Which prophet married Gomer, daughter of Diblaim?|Hosea 1:2–3|Hosea|Amos|Micah|Joel
Which prophet described himself as a herdsman and a keeper of sycamore fruit?|Amos 7:14|Amos|Hosea|Haggai|Zechariah
Which priestly division did Zechariah, father of John, belong to?|Luke 1:5|Abijah|Jedaiah|Jehoiarib|Immer
Which tribe did Anna the prophetess belong to?|Luke 2:36|Asher|Judah|Benjamin|Levi
Which prophet’s scroll was handed to Jesus in the synagogue at Nazareth?|Luke 4:17|Isaiah|Jeremiah|Daniel|Joel
Who was the father of the blind man Bartimaeus?|Mark 10:46|Timaeus|Alphaeus|Zebedee|Jairus
Which two disciples did Jesus send to prepare the Passover in Luke?|Luke 22:8|Peter and John|Peter and Andrew|James and John|Philip and Thomas
Which disciple asked Jesus to show them the Father?|John 14:8|Philip|Thomas|Peter|Judas
Which disciple told Jesus about the boy with five barley loaves?|John 6:8–9|Andrew|Philip|Thomas|John
What was the name of the high priest’s servant whose ear Peter cut off?|John 18:10|Malchus|Caiaphas|Annas|Barabbas
What was the name of the disciple identified on the road to Emmaus?|Luke 24:18|Cleopas|Matthias|Joseph|Nathanael
Which of the seven appointed in Acts 6 was a convert from Antioch?|Acts 6:5|Nicolas|Philip|Prochorus|Nicanor
At whose house on Straight Street did Ananias find Saul?|Acts 9:11|Judas|Simon|Jason|Cornelius
Which disciple in Joppa was also called Dorcas?|Acts 9:36|Tabitha|Lydia|Rhoda|Priscilla
Who recognized Peter’s voice at the gate after his escape from prison?|Acts 12:13–14|Rhoda|Mary|Tabitha|Lydia
Which prophet predicted a famine during the reign of Claudius?|Acts 11:28|Agabus|Silas|Judas|Simeon
Which proconsul sent for Barnabas and Saul on Cyprus?|Acts 13:7|Sergius Paulus|Gallio|Felix|Festus
Whom did Paul choose to accompany him after parting ways with Barnabas?|Acts 15:40|Silas|Timothy|Titus|Mark
Which couple explained the way of God more fully to Apollos?|Acts 18:26|Aquila and Priscilla|Ananias and Sapphira|Andronicus and Junia|Philologus and Julia
In what town did Eutychus fall from a third floor window?|Acts 20:6–9|Troas|Ephesus|Miletus|Assos
From where did Paul summon the Ephesian elders for his farewell?|Acts 20:17|Miletus|Troas|Corinth|Philippi
Which island did the survivors of Paul’s shipwreck reach?|Acts 28:1|Malta|Crete|Cyprus|Patmos
Who identifies himself as the writer taking down the letter to the Romans?|Romans 16:22|Tertius|Gaius|Erastus|Quartus
Whom does Paul commend as a servant of the church at Cenchrea?|Romans 16:1|Phoebe|Priscilla|Mary|Junia
Which household did Paul remember baptizing after naming Crispus and Gaius?|1 Corinthians 1:16|Stephanas|Chloe|Onesiphorus|Philemon
Which coworker was left sick at Miletus?|2 Timothy 4:20|Trophimus|Erastus|Demas|Tychicus
Who went to Thessalonica after leaving Paul because he loved the present world?|2 Timothy 4:10|Demas|Crescens|Titus|Mark
Whom did Paul call his son and send back to Philemon?|Philemon 1:10|Onesimus|Epaphras|Archippus|Aristarchus
Which church was told it had left its first love?|Revelation 2:1–4|Ephesus|Smyrna|Pergamum|Thyatira
Which church was told it had a name for being alive but was dead?|Revelation 3:1|Sardis|Philadelphia|Laodicea|Smyrna
Which church was told it had little strength yet had kept Christ’s word?|Revelation 3:7–8|Philadelphia|Ephesus|Sardis|Thyatira`.split('\n').map(x=>x.split('|'))
const pool=[...bank,...victoryBank]
export function victoryQuestion(n,seat,shuffle,people=1){
 // All seats use the same permutation. The next round continues after the last seat.
 const at=(n*people+seat)%pool.length
 const row=shuffle('table-deck-v2',pool.length)[at]
 const [prompt,verse,right,...wrong]=pool[row]
 wrong.push(extra[row])
 const distractors=shuffle('wrong-'+n+'-'+seat,3).map(i=>wrong[i])
 const levels=[2,3,4].map(count=>{
  // Keep the historical answer permutation for Survival checkpoint replays.
  if(count===4){
   const index=shuffle('hard-deck-v1',hardDeck.length)[(n*people+seat)%hardDeck.length]
   const [prompt,verse,right,...others]=hardDeck[index]
   const choices=[right,...shuffle('hard-wrong-'+n+'-'+seat,3).map(i=>others[i])]
   const order=shuffle('answers-'+n+'-'+seat+'-4',4)
   return {prompt,verse,answers:order.map(i=>choices[i]),correct:order.indexOf(0)}
  }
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
