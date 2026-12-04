// Route keyboard actions through the existing account buttons and validation.
// Credentials remain owned by the login UI; this module never reads them.
const installed=new WeakMap();
export function installAccountAccessibility({root=globalThis.document}={}){
 if(!root?.addEventListener)return ()=>{};
 if(installed.has(root))return installed.get(root);
 const scopeFor=target=>target?.tagName==='INPUT'?target.closest('[data-screen="account"]'):null;
 const keydown=event=>{
  if(event.key!=='Enter'||event.defaultPrevented||event.repeat||event.isComposing||event.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const field=event.target,scope=scopeFor(field);if(!scope||field.disabled)return;
  let button;
  if(field.id==='cloudEmail'){
   const password=scope.querySelector('#cloudPassword');if(!password||password.disabled)return;
   event.preventDefault();event.stopImmediatePropagation();password.focus();return;
  }
  if(field.id==='cloudPassword')button=scope.querySelector('[data-action="cloudSignin"]');
  else if(field.id==='cloudCode')button=scope.querySelector('[data-action="cloudVerify"]');
  else return;
  if(!button)return;event.preventDefault();event.stopImmediatePropagation();
  if(!button.disabled&&button.getAttribute('aria-disabled')!=='true')button.click();
 };
 const focus=event=>{
  const field=event.target;if(!scopeFor(field))return;
  if(field.id==='cloudEmail')field.setAttribute('enterkeyhint','next');
  else if(field.id==='cloudPassword'||field.id==='cloudCode')field.setAttribute('enterkeyhint','go');
 };
 root.addEventListener('keydown',keydown,true);root.addEventListener('focusin',focus,true);
 const cleanup=()=>{root.removeEventListener('keydown',keydown,true);root.removeEventListener('focusin',focus,true);installed.delete(root);};installed.set(root,cleanup);return cleanup;
}
