'use strict'
;(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'),nav=$('#nav'),langs=$('#langs'),language=$('#language')
function dropdown(el,open){
  el.setAttribute('aria-expanded',String(open))
  if(el===menu){nav.classList.toggle('pop',open);if(open)nav.querySelector('a').focus()}
  else langs.hidden=!open
}
for(const el of [menu,language])el.onclick=()=>dropdown(el,el.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{
  if(!e.target.closest('.language'))dropdown(language,false)
  if(!e.target.closest('#menu'))dropdown(menu,false)
})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.language'))dropdown(language,false)
  if(!e.target.closest('#menu,nav'))dropdown(menu,false)
})
$$('#langs a').forEach(a=>a.onclick=()=>{
  try{localStorage.setItem('dk-language',a.hreflang)}
  catch{if(a.hreflang==='ru')a.search='?lang=ru'}
  a.hash=location.hash
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!langs.hidden){dropdown(language,false);language.focus()}
    if(nav.classList.contains('pop')){dropdown(menu,false);menu.focus()}
  }
})
})()
