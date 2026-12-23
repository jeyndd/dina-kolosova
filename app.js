'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const {projects,u,pre,groups}=JSON.parse($('#data').textContent)
const media=pre+'media/', currentLang=document.documentElement.lang
const byId=id=>projects.find(p=>p.id===id)
const box=$('#case'),light=$('#lightbox'),stage=$('.stage')
let active='all', subtype='all', limit=9, slide=0, position=0, item, items=[], swipeX,swipeY
const feature=['nordline','tykho','bam','knock']
const n=x=>String(x).padStart(2,'0')
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
function featureStep(dir){
  slide=(slide+dir+feature.length)%feature.length
  const p=byId(feature[slide]),bg=$('#background')
  bg.removeAttribute('srcset')
  bg.src=media+p.id+(p.id==='bam'?(innerWidth<=880?'-small.webp':'-0.webp'):'-hero.webp')
  bg.style.objectPosition=p.id==='knock'?'73% center':''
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
    b.onclick=()=>selectCategory(active,key)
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
  const cover=$('.moru .cover')
  const banners=active==='banners'
  if(banners!==cover.classList.contains('banner-cover')){
    cover.classList.toggle('banner-cover',banners)
    cover.querySelector('img').src=media+(banners?'moru-0.webp':'moru.webp')
  }
  $('#work-title').textContent=active==='all'?u.allWork:u[active]
  $('#total').textContent=total
  $('#more').hidden=total<=limit
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===active)))
}
const categories=$$('.filters button').map(b=>b.dataset.filter)
function selectCategory(key,type='all',fromURL=false){
  if(active!==key) {
    active=key
    subMenu()
  }
  subtype=type
  limit=9
  filter()
  if(fromURL)return
  const hash='#work'+(key==='all'?'':'-'+key)+(type==='all'?'':'-'+type)
  history.replaceState(null,'',hash)
  if(motion())$('.grid').animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240})
  const work=$('#work')
  if(work.getBoundingClientRect().top>50||work.getBoundingClientRect().top< -20)work.scrollIntoView()
}
function categoryRoute(){
  const [,key='all',type='all']=location.hash.match(/^#work(?:-([a-z0-9]+)(?:-([a-zA-Z]+))?)?$/)||[]
  if(!location.hash.startsWith('#work')||!categories.includes(key))return
  if(type!=='all'&&!Object.hasOwn(groups[key]||{},type))return
  if(key!==active||type!==subtype)selectCategory(key,type,true)
  if(location.hash!=='#work')$('#work').scrollIntoView({behavior:'instant'})
}
$$('.filters button').forEach(b=>b.onclick=()=>selectCategory(b.dataset.filter))
$('#more').onclick=()=>{
  let start=$$('.card:not([hidden])').length
  limit+=9;if(Number($("#total").textContent)-limit<=3)limit+=3;filter()
  $$('.card:not([hidden])')[start]?.focus({preventScroll:true})
}
filter()
const thumbs=$('.thumbs')
let releaseViewer
function interactive(src,desc){
  const pano=src.endsWith('.jpg'), noir=item.id==='noir'
  const cv=document.createElement('canvas'), hint=document.createElement('span')
  cv.tabIndex=0
  cv.setAttribute('aria-label',desc+' В· '+u.drag)
  hint.className='dragHint'
  hint.textContent=u.loading
  stage.append(cv,hint)
  const gl=cv.getContext('webgl2',{alpha:true,antialias:true})
  let yaw=pano?(position?1.57:-.22):noir?.27:.78,pitch=pano?-.18:noir?.09:.23
  let stopped=false,ready=false,drag,count,frame
  const abort=new AbortController()
  const observer=new ResizeObserver(draw)
  releaseViewer=()=>{
    stopped=true;abort.abort();observer.disconnect();cancelAnimationFrame(frame)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  function fail(err){
    if(stopped)return
    console.warn(err)
    cv.remove()
    const img=new Image()
    img.src=media+item.id+'-0.webp';img.alt=item.title
    stage.prepend(img);hint.textContent=u.unavailable
  }
  function draw(){
    if(!ready||stopped||frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      const r=Math.min(devicePixelRatio,2)
      const w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r)
      if(!w||!h)return
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(camera,yaw,pitch,w/h,Math.min(w/h,1))
      if(pano)gl.drawArrays(gl.TRIANGLES,0,3)
      else gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
    })
  }
  let camera
  async function init(){
    if(!gl)throw Error('WebGL 2')
    const program=gl.createProgram()
    function shader(type,code){
      const s=gl.createShader(type)
      gl.shaderSource(s,'#version 300 es\nprecision highp float; uniform vec4 cam;\n'+code)
      gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program,s)
    }
    shader(gl.VERTEX_SHADER,pano?`
      out vec2 uv;
      void main(){
        uv=gl_VertexID==0?vec2(-1):gl_VertexID==1?vec2(3,-1):vec2(-1,3);
        gl_Position=vec4(uv,0,1);
      }`:`
      layout(location=0) in vec4 pos;
      layout(location=1) in vec3 normal;
      out vec3 N,P;
      flat out int m;
      vec3 turn(vec3 v){
        float a=cam.x,b=cam.y;
        float z=v.x*sin(a)-v.y*cos(a);
        return vec3(v.x*cos(a)+v.y*sin(a),v.z*cos(b)-z*sin(b),z*cos(b)+v.z*sin(b));
      }
      void main(){
        P=pos.xyz/32766.;m=int(pos.w);N=turn(normal);
        vec3 q=turn(P);
        gl_Position=vec4(q.xy*cam.w*0.88/vec2(cam.z,1.),-q.z*.7,1.);
      }`)
    shader(gl.FRAGMENT_SHADER,pano?`
      in vec2 uv;uniform sampler2D tex;out vec4 color;
      void main(){
        vec2 r=uv*vec2(cam.z,1.)*.69;
        float b=cam.y;
        vec3 d=normalize(vec3(r.x,r.y*cos(b)+sin(b),cos(b)-r.y*sin(b)));
        color=texture(tex,vec2(fract(.5+(cam.x+atan(d.x,d.z))/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.14159265));
      }`:`
      in vec3 N,P;flat in int m;out vec4 color;
      const bool noir=${noir};
      void main(){
        vec3 n=normalize(N),r=reflect(vec3(0,0,-1),n);
        float edge=pow(1.-abs(n.z),3.);
        float key=max(0.,dot(n,normalize(vec3(-.6,.85,.6))));
        float strip=pow(max(0.,1.-abs(r.x+.61)*2.),4.)*.72+
          pow(max(0.,1.-abs(r.x-.78)*3.),3.)*.86+pow(max(0.,r.y),8.);
        vec3 c=vec3(.15,.16,.18);
        float gloss=.55;
        if(noir){
          c=vec3(.105,.084,.077);
          if(m==1){
            vec2 f=abs(P.xy)/vec2(.51,.27);
            float amber=smoothstep(-.74,-.57,P.z)*(1.-smoothstep(.18,.28,P.z))*
              (1.-smoothstep(.78,.97,min(f.x,f.y)));
            c+=vec3(1.,.42,.06)*amber*(.21+.6*pow(clamp(.25-P.z,0.,1.),2.));
            c+=vec3(.28,.19,.11)*smoothstep(.86,.99,min(f.x,f.y));
            gloss=1.1;
          }
          if(m==5){
            float v=sin(dot(P,vec3(30,21,9))+sin(P.z*53.+sin(P.x*47.)));
            c=vec3(.11)+vec3(.5,.4,.31)*smoothstep(.989,1.,v);
          }
          if(m==3||m==4){c=vec3(1.,.76,.44);gloss=1.;}
        }else{
          if(m==4||m==5||m==11||m==14)c=vec3(.88,.53,.32);
          if(m==11||m==16)c=vec3(.91,.82,.68);
          if(m>=6&&m<=10){c*=.64;gloss=.14;}
          if(m==3)c*=.84+.1*sin(length(P.yz-vec2(0,-.39))*1600.);
        }
        vec3 lit=c*(.66+key*.74)+gloss*(strip*(.23+c*.48)+edge*vec3(.61,.58,.54));
        color=vec4(lit,1);
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    camera=gl.getUniformLocation(program,'cam')
    if(pano){
      const img=new Image()
      img.src=src;await img.decode()
      if(stopped)return
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    }else{
      const response=await fetch(src,{signal:abort.signal})
      if(!response.ok)throw Error(response.status)
      const data=await response.arrayBuffer()
      if(stopped)return
      const end=4+new Uint32Array(data,0,1)[0]*16
      gl.enable(gl.DEPTH_TEST)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data,4,(end-4)/2),gl.STATIC_DRAW)
      for(const i of [0,1]){
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i,4-i,gl.SHORT,false,16,i*8)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
      const indices=new Uint32Array(data,end)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
      count=indices.length
    }
    ready=true;hint.textContent=u.drag;setTimeout(()=>hint.hidden=true,3500);observer.observe(cv);draw()
  }
  cv.onpointerdown=e=>{
    if(!e.isPrimary)return
    cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];hint.hidden=true
  }
  cv.onlostpointercapture=()=>drag=null
  function rotate(x,y){
    yaw+=x;pitch=Math.max(-1.57,Math.min(1.57,pitch+y));draw()
  }
  cv.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const k=(pano?1.25:3.6)/cv.clientHeight
    rotate((drag[0]-e.clientX)*k,(e.clientY-drag[1])*k)
    drag=[e.clientX,e.clientY]
  }
  cv.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault();e.stopPropagation();hint.hidden=true
    rotate(e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0,e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0)
  }
  init().catch(fail)
}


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
    img.src=src.endsWith('.bin')?media+'thumb/'+item.id+'-0.webp':video?(item.formats?src.replace('.mp4','-poster.webp'):media+item.id+'-play.webp'):media+'thumb/'+src.split('/').pop()
    caption.textContent=video&&!item.formats&&!item.spin?u.video+' '+item.video:item.captions?.[i]||u.image+' '+(i+1)
    b.classList.toggle('clip',video)
    b.setAttribute('aria-label',(i+1)+' '+u.of+' '+items.length+' · '+caption.textContent)
    b.title=caption.textContent
    b.append(img,caption)
    b.onclick=()=>{if(i!==position)view(i-position)}
    thumbs.append(b)
  })
}
function view(dir){
  releaseViewer?.();releaseViewer=null
  position=(position+dir+items.length)%items.length
  const src=items[position],video=src.endsWith('mp4')
  stage.querySelector('video')?.pause()
  stage.replaceChildren()
  stage.classList.toggle('tall',(['mira','olea','tidy'].includes(item.id)||item.id==='roen'&&[3,5].includes(position))&&!video)
  const caption=item.captions?.[position]||''
  const desc=item.title+' · '+(caption||item.sub)
  const spin=src.endsWith('.bin')||src.endsWith('.jpg')
  if(spin)interactive(src,desc)
  else if(video){
    const el=document.createElement('video')
    el.controls=true;el.playsInline=true;el.preload='metadata'
    el.src=src
    if(item.formats){
      el.poster=src.replace('.mp4','-poster.webp')
      if(src.endsWith('-vertical.mp4'))el.dataset.portrait='true'
    }else if(item.count===1||item.id==='roen')el.poster=media+item.id+'-0.webp'
    el.setAttribute('aria-label',desc)
    if(['pulse','pauza','kus','gong'].includes(item.id))el.dataset.portrait='true'
    if(item.id==='pulse'){
      for(const [lang,label] of [['ru','Русский'],['uk','Українська']]){
        const tr=document.createElement('track')
        tr.kind=lang==='ru'?'captions':'subtitles'
        tr.srclang=lang;tr.label=label;tr.src=media+'pulse-'+lang+'.vtt'
        tr.default=lang==='uk'&&currentLang==='uk'
        el.append(tr)
      }
    }
    if(item.id==='knock'){
      const tr=document.createElement('track')
      tr.kind='captions';tr.srclang='en'
      tr.src=media+item.id+'.vtt'
      tr.label='English'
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
  $('#zoom').hidden=video||spin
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
  if(e.touches.length!==1||stage.querySelector('video,canvas'))return swipeX=null
  swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY
},{passive:true})
stage.addEventListener('touchend',e=>{
  if(swipeX==null||items.length<2)return
  const dx=e.changedTouches[0].clientX-swipeX
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-swipeY)*1.4)view(dx<0?1:-1)
},{passive:true})
function show(p){
  item=p;position=p.id==='moru'&&['all','web'].includes(active)?4:0
  items=Array.from({length:p.count},(_,i)=>media+p.id+'-'+i+'.webp')
  if(p.formats){
    items.unshift(...p.formats.map(name=>media+name+'.mp4'))
    if(matchMedia('(max-width:620px) and (orientation:portrait)').matches)position=1
  }else if(p.video){
    if(p.count===1)items.splice(0,1,media+p.id+'.mp4')
    else items.splice(1,0,media+p.id+'.mp4')
  }
  if(p.spin)items=[media+p.id+'.bin',media+p.id+'.mp4',media+p.id+'-0.webp']
  if(p.tour)items.unshift(media+'arc-view0.jpg',media+'arc-view1.jpg')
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
  else{
    const wasOpen=box.open
    releaseViewer?.();releaseViewer=null;light.close();box.close();stage.replaceChildren()
    if(!wasOpen)categoryRoute()
  }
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
  }
})
route()

