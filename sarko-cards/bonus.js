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
export function question(index,shuffle){
let [prompt,verse,...choices]=bank[shuffle('questions'+Math.floor(index/bank.length),bank.length)[index%bank.length]]
let order=shuffle('answers'+index,3)
return {prompt,verse,answers:order.map(i=>choices[i]),correct:order.indexOf(0)}
}
export function stat(h,i){
if(i===0)h.atk=(h.atk||0)+1
if(i===1)h.def=(h.def||0)+1
if(i===2){h.max+=3;if(h.hp)h.hp+=3}
return ['+1 Attack','+1 Defense','+3 Health'][i]
}
export function answer(q,h,i,log){
if(!Number.isInteger(i)||i< -1||i>2)return false
if(q.chosen===undefined&&i>=0){
q.chosen=i
log(h.name+(i===q.correct?' answered correctly!':' · '+q.answers[q.correct])+' · '+q.verse)
return 'show'
}
if(q.chosen===q.correct&&i>=0)log(h.name+' earned '+stat(h,i)+' for this run')
else if(i!==-1)return false
return 'done'
}
