// Original dramatization for the card campaign, in encounter order.
const road=[
[
 ['Rescue','The storm','Rain struck the roof so hard that Sarko could feel it in his teeth. He was back at the flood, watching a small paw slip from the bank. Other lions ran. He stood still.','Sarko','Please, God. If it happens again, let me move.'],
 ['Hall','Chadash Adamah','He woke to the sound of leaves brushing wood. No water. No shouting. A white-gold shield waited beside his bed. The dove on its face matched the light on his forehead and right paw.','Waiz','You can stop rubbing it. I tried that for a week. Come on, Child of God. First Light is waking up.'],
 ['Earth','The eastern gate','Past the last houses, a grizzly planted his greatsword in the path. A growl rose from the grass. Sarko lifted the shield in front of his face.','Diago','Where’s Waiz? If you can’t see who you’re protecting, how will you know where to stand?']
],
[
 ['Thunder','The Mentor of Iron','The rain came back during training. Diago called up a stone construct. Its fist swung past Sarko and straight at Waiz. For one awful heartbeat the training ground became the riverbank.','Waiz','Sarko! Eyes here. You know where I’m going.'],
 ['Earth','A space in the line','Sarko stepped left. Waiz slipped behind the shield, then out the other side with both swords drawn. The wolf had trusted him to be there before he moved.','Diago','Now do it again. This time tell him where you’ll be.']
],
[
 ['Guild','The Gathering of Light','In the guild hall, Isaac knocked two cups over making room for Sarko. Amaya caught one on her spear shaft. The other was still rolling when the wall came down.','Isaac','Shield brother! Beside me!'],
 ['Shadow','The broken dove','A black panther stepped through the dust. An assassin slipped behind him toward Hailey. Her bowstring trembled. Sarko reached for Miraculous Heal, and light ran along every weapon in the room.','Malachar','You amplified all of them at once… That ability should not exist at your level.'],
 ['Guild','The Apostle','Levi stood between the panther and the wounded. Malachar knew the tiger’s name. Worse, he knew exactly how Levi would defend the door.','Levi','I taught him that formation. Cover Hailey. Let me speak to him.']
],
[
 ['Guild','Seeds in the Rain','Malachar escaped. Rain dripped through the broken rafters into a row of soup bowls. Waiz had spent ten minutes carrying the same board.','Waiz','It’s emotionally heavy.'],
 ['Water','The work of a Shepherd','Outside, Levi pressed a seed into Sarko’s palm. Below them, neighbors passed dry timber hand to hand. The lion looked at the split shell and then at his friends.','Levi','You keep asking what you should have done in the flood. Who needs your hands today?'],
 ['Light','The Hidden Garden','By sunrise the roof held. Beyond the farms an angel led them to a silver tree. Seven Evolution Shards hung between its roots. The first went dark when Sarko reached for it alone.','Naomi','Wait for the others. Look at the light when we stand together. Something is moving under those roots.']
],
[
 ['Shadow','The price of protection','The Shadowthorn fell back. Malachar was waiting beyond it. His voice broke when he spoke to his old teacher.','Malachar','You taught me protection, Levi. You told me sacrifice had meaning. Then I watched people die anyway.'],
 ['Shadow','A familiar formation','The enemy moved in pairs. Each time the company turned to help a friend, another gap opened. Their opponents had once carried the same mark.','Levi','They know our formation. Watch who they leave uncovered.']
],
[
 ['Earth','A lion like me','Under the silver branches stood a lion with a broken dove. Sarko saw his own face in the battered shield. The lion lowered it just enough to speak.','Fallen Lion','How many people will you have to save before you can forgive yourself?'],
 ['Shadow','Shared Burden','Sarko almost said he was fine. Instead, he told Waiz about the flood. The wolf put a sword away and rested his paw on the rim of Sarko’s shield.','Waiz','I joke because I hate feeling weak. I lost focus. I need your help.']
],
[
 ['Water','Grace','Amaya spoke of losing her sister. Hailey admitted that sometimes she saw so many people in danger she could hardly draw. Each confession closed another gap in the line.','Malachar','You think humility makes you righteous?'],
 ['Light','The counterattack','“No,” Levi said. “Grace does.” Sarko let Isaac take the weight of the shield. For the first time he could see the whole field. Malachar stood alone beside the silver tree.','Sarko','Stay inside the light. If one of us hurts, we carry it together.']
],
[
 ['Fire','My king','Malachar bowed to a white tiger above the shattered branches. Behind Rex Draconum a dragon spread its wings. The first blow broke Kingdom Sanctuary. The second never came.','Rex','Let them walk a little farther. I want him to see what his protection costs.'],
 ['Light','One breath','Rex left with Malachar. A garden dragon circled the wounded. Hailey kept changing targets until Sarko quietly asked her to pick one.','Hailey','The joint beneath the wing. I can hit it if you give me one breath.']
],
[
 ['Water','The offer','Blue stone reflected their faces along the canyon. This time Rex came quietly. He offered Sarko the one thing he had wanted since the flood.','Rex','What if you could heal without limit? No waiting. No one slipping out of your reach. Would you still choose to kneel?'],
 ['Shadow','The king’s lie','For a moment Sarko felt the little paw in his again. Then Naomi took his paw, warm and real.','Naomi','He knows what you fear. Listen to what he’s asking you to give up.']
],
[
 ['Thunder','The answer','“I would still kneel.” The canyon shook. Isaac set his shield against Sarko’s as fire filled the pass. Behind them, Hailey’s bow clattered on the stone.','Sarko','Divine Restoration! Hailey, stay with us.'],
 ['Fire','The Dragon King','Hailey’s fingers closed around the bow. “That was unpleasant,” she said, already reaching for another arrow. Sarko laughed through his tears. This time, when the fire came, he knew where everyone stood.','Levi','Cover one another. When the wings lift, we move together.']
],
[
 ['Fire','What love looks like','Rex looked from the broken line of his army to the friends holding one another upright. “So this is what unity looks like.” Levi shook his head. “This is what love looks like.” Rex turned away from the hand Sarko offered.','Waiz','Does this count as a team-building exercise?'],
 ['homecoming','The Heavenly City','Beyond the canyon, crystal rivers ran beneath open gates. Sarko had rehearsed a hundred ways to explain the flood. Jesus spoke first.','Jesus','I saw you in the rain.'],
 ['Light','The heart of a Shepherd','“I thought I had to make up for it,” Sarko said. At last he let the shield rest on the ground.','Jesus','You were never asked to become everyone’s savior. You were called to follow Me faithfully.'],
 ['Hall','One more place','Beyond the gate, travelers were still coming up the road. Sarko recognized the look of a young lion standing apart from the others. He pulled out the chair beside him, just as Isaac had done.','Sarko','There’s room here. Tell me your name.']
]]
export function pages(s){
 const n=s.end==='First Light restored'?10:Math.min(9,s.total)
 const offset=road.slice(0,n).reduce((sum,chapter)=>sum+chapter.length,0)
 const pages=road[n].map((p,i)=>[...p,offset+i])
 if(n===4)pages[1][2]+=s.story.route[0]?' The gorilla raised its axe. Waiz saw a space under its arm.':' The serpent slid toward the river. Isaac waded in to hold the crossing.'
 if(n===8)pages[1][2]+=s.story.route[1]?' Roots squeezed the last daylight out of the trail.':' A stone sentry blocked the narrow pass.'
 return pages
}
