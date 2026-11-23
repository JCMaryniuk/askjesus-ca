export * from '../handoff-rules.mjs';
export const DIFFICULTY_RULES=Array.from({length:4},()=>({name:'Junior',combat:.55,endurance:1,pressure:.5,enemyEvery:0,recovery:1,xp:1,label:'Gentle adventure'}));
export const difficultyScale=(_difficulty=0,cycles=0)=>.55*2**Math.max(0,cycles);
export const experienceScale=()=>1;
export const mayChooseDifficulty=d=>d===0;
