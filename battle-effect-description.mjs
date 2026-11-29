// Display-only summaries of Classic's implemented combat effects.
// Never feed this text back into the combat engine: legacy skill descriptions
// remain the authoritative input to its existing effect classification.
export function battleEffectProfile(skill){
 const description=String(skill?.description||'').toLowerCase();
 const healing=/heal|restore|recover/.test(description);
 return {damage:!healing||/strike|bolt|arrow|cut|thrust/.test(description),healing,ward:/protect|ward|brace|guard/.test(description)};
}

export function describeBattleEffect(skill,heroId=0,index=0){
 if(index<0)return 'A basic attack against one foe. Always available; no cooldown or skill slot required.';
 const effect=battleEffectProfile(skill),parts=[];
 if(index===8)parts.push('An advanced version of the first technique.');
 if(effect.damage)parts.push('Damage the foe.');
 if(effect.healing)parts.push(heroId===0?'Restore health to one living ally. Manual: choose a living target. Auto: choose the living ally with the lowest current HP.':'Restore health to the living ally with the lowest current HP.');
 if(effect.ward)parts.push('Give every living ally a ward that reduces their next incoming hit by 45%.');
 return parts.join(' ');
}
