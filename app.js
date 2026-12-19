'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const {projects,u,pre,groups}=JSON.parse($('#data').textContent)
const media=pre+'media/', currentLang=document.documentElement.lang
const byId=id=>projects.find(p=>p.id===id)
const box=$('#case'),light=$('#lightbox'),stage=$('.stage')
const menu=$('#menu'),nav=$('#nav'),langs=$('#langs'),language=$('#language')
let active='all', subtype='all', limit=9, slide=0, position=0, item, items=[], swipeX,swipeY
const feature=['bam','nordline','tykho','knock']
const n=x=>String(x).padStart(2,'0')
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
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
function featureStep(dir){
  slide=(slide+dir+feature.length)%feature.length
  const p=byId(feature[slide]),bg=$('#background')
  bg.removeAttribute('srcset')
  bg.src=media+p.id+(slide?'-hero.webp':'-0.webp')
  bg.style.objectPosition=slide===3?'73% center':''
  if(motion())bg.animate([{opacity:.3},{opacity:1}],{duration:440})
  $('#number').textContent=n(slide+1)
  $('.track').style.setProperty('--offset',slide*100+'%')
  $('#featured span').textContent=p.title
  $('#featured span:last-of-type').textContent=p.id==='bam'?u.scene:p.sub
}
$('#heroPrev').onclick=()=>featureStep(-1)
$('#heroNext').onclick=()=>featureStep(1)
$('#featured').onclick=()=>openCase(feature[slide])
const subfilters=$('.subfilters')
function subMenu(){
  subtype='all'
  subfilters.replaceChildren()
  const list=groups[active]
  subfilters.hidden=!list
  if(!list)return
  for(const key of ['all',...Object.keys(list)]){
    const b=document.createElement('button')
    b.textContent=u[key]
    b.dataset.type=key
    b.onclick=()=>{subtype=key;limit=9;filter()}
    subfilters.append(b)
  }
}
function filter(){
  $$('.subfilters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===subtype)))
  let total=0
  $$('.card').forEach(card=>{
    const match=active==='all'||(card.dataset.cat.split(' ').includes(active)&&(subtype==='all'||groups[active][subtype].includes(card.dataset.id)))
    card.hidden=!match||++total>limit
  })
  $('#total').textContent=total
  $('#more').hidden=total<=limit
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===active)))
}
$$('.filters button').forEach(b=>b.onclick=()=>{
  active=b.dataset.filter;limit=9;subMenu();filter()
  if(motion())$('.grid').animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240})
})
$('#more').onclick=()=>{
  let start=$$('.card:not([hidden])').length
  limit+=9;if(Number($("#total").textContent)-limit<=3)limit+=3;filter()
  $$('.card:not([hidden])')[start]?.focus({preventScroll:true})
}
filter()
const thumbs=$('.thumbs')
function buildThumbs(){
  thumbs.replaceChildren()
  thumbs.hidden=items.length<2
  if(thumbs.hidden)return
  thumbs.style.setProperty('--cols',Math.min(items.length,items.length===8?4:items.length>7?5:7))
  thumbs.style.setProperty('--small-cols',Math.min(items.length,items.length>8?5:4))
  items.forEach((src,i)=>{
    const video=src.endsWith('.mp4')
    const b=document.createElement('button'),img=new Image(),caption=document.createElement('span')
    img.alt=''
    img.src=video?(item.formats?src.replace('.mp4','-poster.webp'):media+item.id+'-play.webp'):media+'thumb/'+src.split('/').pop()
    caption.textContent=video&&!item.formats?u.video+' '+item.video:item.captions?.[i]||u.image+' '+(i+1)
    b.classList.toggle('clip',video)
    b.setAttribute('aria-label',(i+1)+' '+u.of+' '+items.length+' · '+caption.textContent)
    b.title=caption.textContent
    b.append(img,caption)
    b.onclick=()=>{if(i!==position)view(i-position)}
    thumbs.append(b)
  })
}
function view(dir){
  position=(position+dir+items.length)%items.length
  const src=items[position],video=src.endsWith('mp4')
  stage.querySelector('video')?.pause()
  stage.replaceChildren()
  stage.classList.toggle('tall',(['mira','olea','tidy'].includes(item.id)||item.id==='roen'&&[3,5].includes(position))&&!video)
  const caption=item.captions?.[position]||''
  const desc=item.title+' · '+(caption||item.sub)
  if(video){
    const el=document.createElement('video')
    el.controls=true;el.playsInline=true;el.preload='metadata'
    el.src=src
    if(item.formats){
      el.poster=src.replace('.mp4','-poster.webp')
      if(src.endsWith('-vertical.mp4'))el.dataset.portrait='true'
    }else if(item.count===1||item.id==='roen')el.poster=media+item.id+'-0.webp'
    el.setAttribute('aria-label',desc)
    if(['cabiro','pulse','pauza','kus','gong'].includes(item.id))el.dataset.portrait='true'
    if(item.id==='pulse'){
      for(const [lang,label] of [['ru','Русский'],['uk','Українська']]){
        const tr=document.createElement('track')
        tr.kind=lang==='ru'?'captions':'subtitles'
        tr.srclang=lang;tr.label=label;tr.src=media+'pulse-'+lang+'.vtt'
        tr.default=lang==='uk'&&currentLang==='uk'
        el.append(tr)
      }
    }
    if(['cabiro','knock'].includes(item.id)){
      const tr=document.createElement('track')
      tr.kind='captions';tr.srclang=item.id==='knock'?'en':'pl'
      tr.src=media+item.id+'.vtt'
      tr.label=item.id==='knock'?'English':'Polski'
      el.append(tr)
    }
    stage.append(el)
  }else{
    const b=document.createElement('button'),img=new Image()
    b.setAttribute('aria-label',u.zoom+' · '+desc)
    img.src=src;img.alt=desc+' · '+u.image+' '+(position+1)
    b.append(img);b.onclick=zoom;stage.append(b)
  }
  $$('.thumbs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===position)))
  $('.paging span').textContent=items.length>1?u.gallery+' · '+(position+1)+' '+u.of+' '+items.length:u.image
  $('#zoom').hidden=video
  $('#mediaPrev').hidden=$('#mediaNext').hidden=items.length===1
  $('.paging').hidden=items.length===1&&video
}
function zoom(){
  const image=$('.stage img')
  if(!image)return
  $('.scroll').replaceChildren(image.cloneNode())
  light.showModal()
  $('.scroll').scrollTo(0,0)
}
$('#zoom').onclick=zoom
light.querySelector('.exit').onclick=()=>light.close()
$('.scroll').onclick=()=>light.close()
$('#mediaPrev').onclick=()=>view(-1)
$('#mediaNext').onclick=()=>view(1)
stage.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||stage.querySelector('video'))return swipeX=null
  swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY
},{passive:true})
stage.addEventListener('touchend',e=>{
  if(swipeX==null||items.length<2)return
  const dx=e.changedTouches[0].clientX-swipeX
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-swipeY)*1.4)view(dx<0?1:-1)
},{passive:true})
function show(p){
  item=p;position=p.id==='moru'&&active==='web'?4:0
  items=Array.from({length:p.count},(_,i)=>media+p.id+'-'+i+'.webp')
  if(p.formats){
    items.unshift(...p.formats.map(name=>media+name+'.mp4'))
    if(matchMedia('(max-width:620px) and (orientation:portrait)').matches)position=1
  }else if(p.video){
    if(p.count===1)items.splice(0,1,media+p.id+'.mp4')
    else items.splice(1,0,media+p.id+'.mp4')
  }
  if(p.video&&!p.formats&&active==='video')position=items.findIndex(f=>f.endsWith('mp4'))
  $('#category').textContent=p.cat.split(' ').map(x=>u[x]).join('  /  ')
  $('#title').textContent=p.title
  $('#sub').textContent=p.sub
  $('dl').replaceChildren()
  for(const key of ['task','role','tools','result']){
    if(!p[key])continue
    const term=document.createElement('dt'),desc=document.createElement('dd')
    term.textContent=u[key];desc.textContent=p[key];$('dl').append(term,desc)
  }
  $('#demo').hidden=!p.demo
  if(p.demo)$('#demo').href=p.demo
  $('details').hidden=!p.credit;$('details').open=false
  $('details p').textContent=p.credit||''
  buildThumbs()
  view(0)
  if(!box.open)box.showModal()
  box.scrollTop=0
}
function route(){
  const p=byId(location.hash==='#case-reels'?'pauza':location.hash.replace('#case-',''))
  if(p)show(p)
  else{light.close();box.close();stage.replaceChildren()}
}
function openCase(id){
  history.pushState({opened:true},'','#case-'+id)
  route()
}
function dismiss(){
  if(history.state?.opened)history.back()
  else{history.replaceState(null,'',location.pathname+location.search);route()}
}
$$('.card').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();openCase(a.dataset.id)
})
$('#case .exit').onclick=dismiss
box.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
box.onclick=e=>{if(e.target===box)dismiss()}
window.addEventListener('hashchange',route)
document.addEventListener('keydown',e=>{
  if(light.open)return
  if(box.open){
    if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)&&items.length>1){
      e.preventDefault();view(e.key==='ArrowRight'?1:-1)
      if(thumbs.contains(e.target))thumbs.children[position]?.focus({preventScroll:true})
    }
  }else if(e.key==='Escape'){
    if(!langs.hidden){dropdown(language,false);language.focus()}
    if(nav.classList.contains('pop')){dropdown(menu,false);menu.focus()}
  }
})
route()

