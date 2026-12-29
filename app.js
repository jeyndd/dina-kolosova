'use strict'
// Scale complete dial parts about the spindle before uploading the model buffers.
function fitAuraDial(v,tri){
  let low=32767,high=-32767,span=0
  for(let i=0;i<v.length;i+=8)if(v[i+3]===5){
    low=Math.min(low,v[i+2]);high=Math.max(high,v[i+2]);span=Math.max(span,Math.abs(v[i+1]))
  }
  // Copper hinge pins and yoke buttons are the fixed landmarks, in mm.
  const unit=span/50.795
  if(!unit||Math.abs((high-low)/unit-80.54)>2)return
  const pivot=[89.524*unit,-16*unit,low+(99.852-52.776)*unit]
  const roots=new Int32Array(v.length/8).fill(-1)
  function root(a){
    while(roots[a]>=0){if(roots[roots[a]]>=0)roots[a]=roots[roots[a]];a=roots[a]}
    return a
  }
  function join(a,b){
    a=root(a);b=root(b)
    if(a===b)return
    if(roots[a]>roots[b])[a,b]=[b,a]
    roots[a]+=roots[b];roots[b]=a
  }
  for(let i=0;i<tri.length;i+=3){join(tri[i],tri[i+1]);join(tri[i],tri[i+2])}
  const outside=new Uint8Array(roots.length)
  for(let i=0;i<v.length;i+=8){
    const x=v[i]/unit,y=v[i+1]/unit,z=(v[i+2]-low)/unit+52.776
    if(x<82||x>102||y< -27||y> -6||z<92||z>112||![2,4,5,6].includes(v[i+3]))outside[root(i/8)]=1
  }
  for(let i=0;i<v.length;i+=8)if(!outside[root(i/8)])
    for(let j=0;j<3;j++)v[i+j]=Math.round(pivot[j]+.79*(v[i+j]-pivot[j]))
}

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
const screenNote=$('.screen-note')
let releaseViewer
// Sample the actual silhouette once per occupied cell, including wing and tail tips.
// Side-view depth test at load time. Only the exposed iris should guide the pupil.
function exposedEye(v,tri,axis,side,box){
  const n=80,depth=new Float32Array(n*n).fill(-Infinity),mask=new Uint8Array(n*n)
  const u=1-axis,sign=side?1:-1
  const [left,right,low,high]=box,sx=n/(right-left),sy=n/(high-low)
  for(let k=0;k<tri.length;k+=3){
    const i=tri[k]*8,j=tri[k+1]*8,h=tri[k+2]*8
    const a=v[i+u],b=v[j+u],c=v[h+u]
    if(Math.max(a,b,c)<left||Math.min(a,b,c)>right)continue
    const d=v[i+2],e=v[j+2],f=v[h+2]
    if(Math.max(d,e,f)<low||Math.min(d,e,f)>high)continue
    const det=(b-a)*(f-d)-(c-a)*(e-d)
    if(!det)continue
    const x0=Math.max(0,Math.floor((Math.min(a,b,c)-left)*sx))
    const x1=Math.min(n-1,Math.floor((Math.max(a,b,c)-left)*sx))
    const y0=Math.max(0,Math.floor((Math.min(d,e,f)-low)*sy))
    const y1=Math.min(n-1,Math.floor((Math.max(d,e,f)-low)*sy))
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const dx=left+(x+.5)/sx-a,dy=low+(y+.5)/sy-d
      const s=(dx*(f-d)-dy*(c-a))/det,t=(dy*(b-a)-dx*(e-d))/det
      if(s<0||t<0||s+t>1)continue
      const z=sign*((1-s-t)*v[i+axis]+s*v[j+axis]+t*v[h+axis]),p=y*n+x
      if(z>depth[p]){depth[p]=z;mask[p]=Number(v[i+3]===4)}
    }
  }
  // Ignore tiny gaps between scales and choose the centre of the main opening.
  let main=[]
  for(let p=0;p<mask.length;p++){
    if(!mask[p])continue
    const group=[p];mask[p]=0
    for(let q=0;q<group.length;q++){
      const j=group[q]
      for(const m of [j-n,j+n,j-1,j+1]){
        if(mask[m]&&Math.abs(m%n-j%n)<=1){mask[m]=0;group.push(m)}
      }
    }
    if(group.length>main.length)main=group
  }
  if(main.length<24)return [(left+right)/65532,(low+high)/65532,(right-left)/65532,(high-low)/65532]
  let x=0,y=0
  for(const p of main){x+=p%n+.5;y+=Math.floor(p/n)+.5}
  x/=main.length;y/=main.length
  let col=0,row=0
  for(const p of main){
    if(Math.abs(p%n+.5-x)<2)col++
    if(Math.abs(Math.floor(p/n)+.5-y)<2)row++
  }
  return [(left+x/sx)/32766,(low+y/sy)/32766,
    Math.max(10,row/8)/sx/32766,Math.max(6,col/8)/sy/32766]
}
function basaltGeometry(v,tri){
  const cells=new Set(), points=[], eyes=[]
  let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<v.length;i+=8){
    const x=v[i],y=v[i+1],z=v[i+2]
    const key=((x+32768)>>9)*16384+((y+32768)>>9)*128+((z+32768)>>9)
    if(!cells.has(key)){cells.add(key);points.push(x/32766,y/32766,z/32766)}
    if(v[i+3]===4){
      eyes.push(i)
      for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}
    }
  }
  const axis=hi[0]-lo[0]>hi[1]-lo[1]?0:1
  const split=eyes.length?(lo[axis]+hi[axis])/65532:0
  const bounds=[0,1].map(side=>{
    let a=Infinity,b=-Infinity,d=Infinity,e=-Infinity
    for(const i of eyes){
      if(Number(v[i+axis]/32766>split)!==side)continue
      a=Math.min(a,v[i+1-axis]);b=Math.max(b,v[i+1-axis])
      d=Math.min(d,v[i+2]);e=Math.max(e,v[i+2])
    }
    return a<b&&d<e?exposedEye(v,tri,axis,side,[a,b,d,e]):[0,0,1,1]
  })
  return {points:new Float32Array(points),axis,split,bounds}
}
function basaltFrame(points,yaw,pitch,aspect){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch)
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
  for(let i=0;i<points.length;i+=3){
    const x=points[i],y=points[i+1],z=points[i+2],depth=x*sa-y*ca
    const w=1-(depth*cb+z*sb)*.12
    const u=(x*ca+y*sa)/w,v=(z*cb-depth*sb)/w
    l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v)
  }
  const scale=Math.min(1.81*aspect/(r-l+.045),1.78/(t-b+.045))
  return [scale,-(l+r)*scale/(2*aspect),-(b+t)*scale/2]
}
function interactive(src,desc){
  const dragon=item.id==='basalt', selene=item.id==='selene'
  let anatomy
  const pano=src.endsWith('.jpg'), noir=item.id==='noir', roen=item.id==='roen'
  const sculpture=item.sculpture
  const colors={
    selene:'fff5f5 ffccda 23142f ffd0d5 ffa9b7 a23452 531d38 ffffff e4e4ff b2b2ec ffc6ce 163b50 178c90 41c6bf 251435 f5a328 ffdd19 fff994 382351 ffed3d e87995 451635 9d1c49 750f3b ff789d ffb0b7 ff8491 fff2e7 f8bbbd f48a92 ec8552 ffe484 ffc354 fff3af ffc968 2edbd1 1db7bd 116d90 79f7da 1e92aa 8bf9de 44e4d4 1aa6b7 1283a5 1c486d 1d1a41 2a2553 363269 63efd9 1d193e 14132e 3c3269 2a2256 433777 564587 fff8ee e0d1e6 d1cae7 b5a9d1 fffeff e9dcf2 342d61 242049 129baf 167299 1bbec1 f1e9f9 c6b8da baa8d4 9482b6 ffeb99 ffbe52 191535 e88246 544789 21c4c6 30285e 49407f 35ded1 403675 128aa8 584974 392f59 301936',
    aura:'333333 353e49 222834 282d35 e49264 c47648 181b21 242227 30343c 151821 a09988 f4d8ad 151618 828895 bfa058 367568 eddfc8',
    noir:'383330 231b18 994517 dfad62 ffd997 211f21 141316 83756c',
    whale:'333333 345677 d7ccba 76949b 211e1b 101216 c58244 075062 098992 f0e6d4 222026 ae7246 dcc4a4 c7a789 b6845e 533725 1d2a33 498779 373945 555158',
    basalt:'283641 374b59 b99b72 66554a d58428 56252b b96943 30414b 354953',
    roen:'444444 1d1717 976438 484347 968a7b ac7347 3e2922 e3cbad 216070 76462b 303a4c dfaa62 123546 788493 201519 a16742 755334 348783 ffac47 9e603d 291913 30180b 459697'
  }
  const palette=(colors[item.id]||'000000').split(' ').map(hex=>
    'vec3('+hex.match(/../g).map(v=>(parseInt(v,16)/255).toFixed(4)).join(',')+')').join(',')
  const cv=document.createElement('canvas'), hint=document.createElement('span')
  cv.tabIndex=0
  cv.setAttribute('aria-label',desc+' · '+u.viewerHint)
  hint.className='dragHint'
  hint.textContent=u.loading
  stage.append(cv,hint)
  cv.dataset.model=item.id
  const gl=cv.getContext('webgl2',{alpha:true,antialias:true})
  let yaw=pano?(item.id==='bond' ? .01:position?1.57:-.22):item.id==='basalt' ? .75 : selene ? .10 : sculpture ? .16 : noir ? .22 : .78,pitch=pano?-.18:sculpture ? .15 : noir ? .07 : .23
  let stopped=false,ready=false,count,frame
  const homeYaw=yaw,homePitch=pitch, pointers=new Map()
  let zoomLevel=1,panX=0,panY=0
  const minZoom=pano ? .8 : .7,maxZoom=pano ? 2.8 : 4
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const modes=document.createElement('div')
  let mode=0,pass,faces,glassEnd,liquidEnd,scene,depths,seleneSolid=0,seleneInkEnd=0,seleneWireVAO
  modes.className='surfaceModes'
  if(!pano){
    modes.setAttribute('role','group')
    modes.setAttribute('aria-label',u.surface)
    const labels=[u.materials,selene?u.wireframe:'Clay']
    labels.forEach((label,index)=>{
      const b=document.createElement('button')
      b.type='button'
      b.textContent=label
      b.setAttribute('aria-pressed',String(!index))
      b.onclick=()=>{
        mode=index
        for(const el of modes.children)el.setAttribute('aria-pressed',String(el===b))
        hint.hidden=true
        draw()
      }
      modes.append(b)
    })
    stage.after(modes)
  }
  const expand=$('#zoom').cloneNode(true)
  expand.removeAttribute('id')
  expand.hidden=false
  expand.classList.add('expand')
  expand.title=u.fullscreen
  expand.setAttribute('aria-label',u.fullscreen)
  stage.append(expand)
  const controls=document.createElement('div')
  controls.className='viewerControls'
  controls.setAttribute('role','group')
  controls.setAttribute('aria-label',u.viewerControls)
  const minus=toolButton(u.zoomOut,'M5 12h14',()=>setZoom(zoomLevel/1.23))
  const reset=toolButton(u.resetView,'M3 12a9 9 0 1 0 2.7-6.4M3 4v8h8',resetView)
  const plus=toolButton(u.zoomIn,'M5 12h14M12 5v14',()=>setZoom(zoomLevel*1.23))
  const level=document.createElement('output')
  level.className='zoomLevel'
  level.setAttribute('aria-label',u.zoom)
  controls.append(minus,level,plus,reset)
  stage.append(controls)
  updateControls()
  function toolButton(label,path,action){
    const b=document.createElement('button')
    b.type='button';b.title=label;b.setAttribute('aria-label',label)
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
    b.onclick=()=>{hint.hidden=true;action()}
    return b
  }
  function updateControls(){
    level.value=Math.round(zoomLevel*100)+'%'
    minus.disabled=zoomLevel<=minZoom+1e-4;plus.disabled=zoomLevel>=maxZoom-1e-4
  }
  function setZoom(z){
    const old=zoomLevel
    zoomLevel=clamp(z,minZoom,maxZoom)
    if(!pano){
      panX=clamp(panX*zoomLevel/old,-zoomLevel,zoomLevel)
      panY=clamp(panY*zoomLevel/old,-zoomLevel,zoomLevel)
    }
    updateControls();draw()
  }
  function resetView(){yaw=homeYaw;pitch=homePitch;zoomLevel=1;panX=panY=0;updateControls();draw()}
  const dialog=document.createElement('dialog'), screenView=document.createElement('div')
  dialog.className='immersive'
  dialog.setAttribute('aria-label',desc)
  screenView.className='screenView'
  const close=light.querySelector('.exit').cloneNode(true)
  const large=document.createElement('div')
  large.className='stage'
  screenView.append(large,close)
  dialog.append(screenView)
  function collapse(){
    if(!dialog.open)return
    if(document.fullscreenElement===screenView)document.exitFullscreen().catch(()=>{})
    stage.prepend(cv,hint)
    stage.append(controls);pointers.clear()
    if(!pano)stage.after(modes)
    dialog.close()
    dialog.remove()
    expand.focus({preventScroll:true})
    draw()
  }
  close.onclick=collapse
  dialog.oncancel=e=>{e.preventDefault();collapse()}
  screenView.onfullscreenchange=()=>{
    if(document.fullscreenElement!==screenView)collapse()
  }
  expand.onclick=()=>{
    document.body.append(dialog)
    large.append(cv,hint,controls);pointers.clear()
    if(!pano)screenView.append(modes)
    dialog.showModal()
    cv.focus({preventScroll:true})
    if(document.fullscreenEnabled&&screenView.requestFullscreen)
      screenView.requestFullscreen().catch(()=>{}) // The dialog already fills the viewport.
    draw()
  }
  function texture(unit,uniform,program){
    gl.activeTexture(gl.TEXTURE0+unit)
    const image=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,image)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(program,uniform),unit)
    return image
  }
  function surface(w,h,resized){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces)
    const triangles=(start,end)=>gl.drawElements(gl.TRIANGLES,end-start,gl.UNSIGNED_INT,start*4)
    gl.uniform1i(pass,mode)
    if(selene){
      gl.disable(gl.CULL_FACE)
      if(mode===1){
        // Render original mesh edges in the same fragment pass as the visible surface.
        // No separate line pass or depth bias, so hidden edges cannot paint the silhouette.
        gl.bindVertexArray(seleneWireVAO)
        gl.drawArrays(gl.TRIANGLES,0,seleneSolid)
        gl.bindVertexArray(null)
      }else{
        triangles(0,seleneSolid)
        gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
        triangles(seleneSolid,seleneInkEnd)
        gl.disable(gl.CULL_FACE)
      }
    }else if(noir&&mode===0){
      // Capture the far surfaces, then refract the solids and perfume through each successive layer.
      function capture(unit,image){
        gl.activeTexture(gl.TEXTURE0+unit)
        gl.bindTexture(gl.TEXTURE_2D,image)
        if(resized||!image.allocated){
          gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w,h,0)
          image.allocated=true
        }else gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h)
      }
      gl.uniform1i(pass,4)
      gl.clearDepth(0)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.depthFunc(gl.GREATER)
      gl.colorMask(true,false,false,true)
      triangles(0,glassEnd)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.colorMask(false,true,false,true)
      triangles(glassEnd,liquidEnd)
      gl.colorMask(true,true,true,true)
      capture(1,depths)
      gl.clearDepth(1)
      gl.depthFunc(gl.LESS)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform1i(pass,5)
      triangles(liquidEnd,count)
      gl.uniform1i(pass,0)
      capture(0,scene)
      triangles(glassEnd,liquidEnd)
      capture(0,scene)
      triangles(0,glassEnd)
      triangles(liquidEnd,count)
    }else triangles(0,count)
  }

  const abort=new AbortController()
  const observer=new ResizeObserver(draw)
  releaseViewer=()=>{
    collapse()
    modes.remove();stopped=true;abort.abort();observer.disconnect();cancelAnimationFrame(frame)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  function fail(err){
    if(stopped)return
    console.warn(err)
    collapse();expand.remove();controls.remove()
    modes.remove();cv.remove()
    const img=new Image()
    img.src=media+item.id+(roen?'-2.webp':'-0.webp')+(item.id==='selene'?'?v=2':'');img.alt=item.title
    stage.prepend(img);hint.textContent=u.unavailable
  }
  function draw(){
    if(!ready||stopped||frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      const r=Math.min(Math.max(devicePixelRatio,1.5),2.5,Math.sqrt(6000000/Math.max(1,cv.clientWidth*cv.clientHeight)))
      const w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r)
      if(!w||!h)return
      const resized=cv.width!==w||cv.height!==h
      if(resized){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      if(dragon){
        const [scale,x,y]=basaltFrame(anatomy.points,yaw,pitch,w/h)
        gl.uniform4f(camera,yaw,pitch,w/h,scale/.92)
        gl.uniform3f(viewControl,zoomLevel,panX+x*zoomLevel,panY+y*zoomLevel)
      }else{
        gl.uniform4f(camera,yaw,pitch,w/h,Math.min(w/h,1))
        gl.uniform3f(viewControl,zoomLevel,panX,panY)
      }
      if(pano)gl.drawArrays(gl.TRIANGLES,0,3)
      else surface(w,h,resized)
    })
  }
  let camera,viewControl
  async function init(){
    if(!gl)throw Error('WebGL 2')
    const program=gl.createProgram()
    function shader(type,code){
      const s=gl.createShader(type)
      gl.shaderSource(s,'#version 300 es\nprecision highp float; uniform vec4 cam; uniform vec3 viewControl;\n'+code)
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
      layout(location=1) in vec4 normal;
      out float occlusion;
      out vec3 N,P,Q;
      flat out int m;
      ${selene?'out vec3 bary; flat out int edgeMask;':''}
      vec3 turn(vec3 v){
        float a=cam.x,b=cam.y;
        float z=v.x*sin(a)-v.y*cos(a);
        return vec3(v.x*cos(a)+v.y*sin(a),v.z*cos(b)-z*sin(b),z*cos(b)+v.z*sin(b));
      }
      void main(){
        P=pos.xyz/32766.;m=int(pos.w);N=turn(normal.xyz);occlusion=normal.w/32766.;
        ${selene?'int k=gl_VertexID%3; bary=vec3(k==0?1.:0.,k==1?1.:0.,k==2?1.:0.); edgeMask=int(normal.w);':''}
        vec3 q=turn(P);Q=q;
        float perspective=${(noir||selene)?'1.':'1.-q.z*.12'};
        vec2 projected=q.xy*cam.w*${roen?'.88':sculpture?'.92':'.92'}*viewControl.x/vec2(cam.z,1.);
        gl_Position=vec4(projected+viewControl.yz*perspective,-q.z*.7,perspective);
      }`)
    shader(gl.FRAGMENT_SHADER,pano?`
      in vec2 uv;uniform sampler2D tex;out vec4 color;
      void main(){
        vec2 r=uv*vec2(cam.z,1.)*.69/viewControl.x;
        float b=cam.y;
        vec3 d=normalize(vec3(r.x,r.y*cos(b)+sin(b),cos(b)-r.y*sin(b)));
        color=texture(tex,vec2(fract(.5+(cam.x+atan(d.x,d.z))/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.14159265));
      }`:selene?`
      in vec3 N,P,Q;
      in float occlusion;
      flat in int m;
      in vec3 bary;
      flat in int edgeMask;
      uniform int pass;
      const vec3 paint[]=vec3[](${palette});
      out vec4 color;
      void main(){
        if(pass==1){
          vec3 n=normalize(N);
          float s=.74+.23*max(0.,dot(n,normalize(vec3(-.4,.65,.65))));
          vec3 d=fwidth(bary);
          vec3 coverage=1.-smoothstep(d*.30,d*1.25,bary);
          float edge=0.;
          if((edgeMask&1)!=0)edge=max(edge,coverage.x);
          if((edgeMask&2)!=0)edge=max(edge,coverage.y);
          if((edgeMask&4)!=0)edge=max(edge,coverage.z);
          color=vec4(mix(vec3(.76,.84,.90)*s,vec3(.17,.24,.32),edge*.92),1.);return;
        }
        color=vec4(paint[clamp(m,0,paint.length()-1)],1.);
      }`:`
      in vec3 N,P,Q;
      in float occlusion;
      flat in int m;
      const int model=${['aura','noir','whale','roen','basalt'].indexOf(item.id)};
      const vec3 paint[]=vec3[](${palette});
      out vec4 color;
      float softbox(vec3 r,vec3 axis,vec2 size,float blur){
        vec3 z=normalize(axis),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);
        float f=dot(z,r);
        vec2 p=abs(vec2(dot(x,r),dot(y,r)))-size;
        return smoothstep(.03,.42,f)*(1.-smoothstep(-blur,blur,max(p.x,p.y)));
      }
      float grain(vec3 p){
        p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
      }
      float noise3(vec3 p){
        vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(grain(i),grain(i+vec3(1,0,0)),f.x),mix(grain(i+vec3(0,1,0)),grain(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(grain(i+vec3(0,0,1)),grain(i+vec3(1,0,1)),f.x),mix(grain(i+vec3(0,1,1)),grain(i+vec3(1)),f.x),f.y),f.z);
      }
      uniform int pass;
      uniform vec2 eyeAxis;
      uniform vec4 eyeA,eyeB;
      uniform sampler2D underlay,backDepth;
      vec3 studio(vec3 d){
        vec3 env=vec3(.034,.032,.031)+vec3(.095,.078,.057)*smoothstep(-.65,.73,d.y);
        env+=vec3(2.1,1.94,1.71)*softbox(d,vec3(-.7,.21,.6),vec2(.055,.79),.021);
        env+=vec3(1.4,1.63,1.95)*softbox(d,vec3(.82,.25,-.48),vec2(.13,.7),.032);
        env+=vec3(2.5,2.23,1.82)*softbox(d,vec3(.17,1.,.04),vec2(.76,.12),.045);
        env+=vec3(.96,.69,.4)*softbox(d,vec3(-.38,-.49,-1.),vec2(.72,.085),.04);
        return env;
      }
      vec3 dielectric(vec3 n,vec3 r){
        vec2 size=vec2(textureSize(underlay,0)),uv=gl_FragCoord.xy/size;
        vec2 back=texture(backDepth,uv).rg;
        float thickness=clamp(((m==2?back.g:back.r)-gl_FragCoord.z)/.35,.004,1.85);
        float ior=m==2?1.36:1.52;
        float f0=pow((ior-1.)/(ior+1.),2.);
        float F=f0+(1.-f0)*pow(1.-abs(n.z),5.);
        vec3 ray=refract(vec3(0,0,-1),n,1./ior);
        vec2 delta=ray.xy*min(thickness,.25)*.24*cam.w*viewControl.x/vec2(cam.z,1.);
        vec4 behind=texture(underlay,uv+delta);
        vec3 bg=pow(behind.rgb,vec3(2.2));
        vec3 reflected=studio(r);
        if(m==2){
          // Beer–Lambert attenuation through the measured liquid volume.
          float level=exp(-13.*(P.z+.20)*(P.z+.20)-31.*P.x*P.x);
          vec3 transmitted=exp(-vec3(1.35,5.36,12.4)*thickness);
          vec3 backlight=vec3(.15,.063,.018)+vec3(1.65,.83,.18)*level;
          vec3 amber=mix(backlight,bg*.36+backlight*.68,behind.a)*transmitted;
          amber+=vec3(.12,.041,.008)*exp(-abs(P.z-.235)*155.);
          return mix(amber,reflected,F*.76);
        }
        float wall=clamp(thickness,0.,1.);
        float grazing=1.-abs(n.z);
        vec3 opposite=studio(normalize(vec3(-r.x,r.y,-r.z)));
        vec3 transmitted=mix(vec3(.055,.052,.051)+.10*studio(ray),bg,behind.a);
        transmitted*=exp(-vec3(.23,.34,.44)*wall);
        // The heel and shoulders form a thick refractive rim around the inner cavity.
        vec2 sides=abs(P.xy)/vec2(.511,.27);
        float across=min(sides.x,sides.y);
        float face=(1.-smoothstep(.31,.42,P.z))*smoothstep(-.87,-.83,P.z);
        float heel=exp(-abs(P.z+.806)*58.);
        float shoulder=exp(-abs(P.z-.315)*68.);
        float outer=exp(-abs(across-.949)*74.);
        float inner=exp(-abs(across-.835)*92.);
        float border=(outer+.56*inner)*face+.48*heel+.36*shoulder;
        float band=smoothstep(.815,.94,across)*face;
        transmitted*=1.-.74*band;
        vec3 caustic=vec3(1.,.82,.58)*border*(.31+.19*r.x);
        caustic+=vec3(.22,.098,.02)*exp(-abs(P.z+.71)*37.);
        vec3 gloss=reflected*(F+.052)+opposite*(.012+.055*grazing);
        return transmitted*(1.-F)+gloss+caustic;
      }
      void main(){
        if(pass==5&&m==4&&P.z<.38)discard;
        if(pass==4){color=vec4(vec3(gl_FragCoord.z),1.);return;}

        vec3 n=normalize(N);
        if(n.z<0.)n=-n;
        vec3 r=reflect(normalize(vec3(Q.xy*.29,-1.)),n);
        float edge=pow(1.-n.z,3.);
        float ao=smoothstep(.0,1.,occlusion);
        if(pass==1){
          float key=max(0.,dot(n,normalize(vec3(-.55,.92,.68))));
          float fill=max(0.,dot(n,normalize(vec3(.84,.37,.3))));
          float rim=pow(max(0.,dot(n,normalize(vec3(.67,.58,-.33)))),2.);
          float diffuse=.24+.57*key+.12*fill+.35*rim;
          float visibility=mix(.51,1.,ao);
          if(model==1&&m==1)visibility=.92;
          float gray=sqrt(diffuse*visibility);
          color=vec4(vec3(1.,.982,.95)*gray,1.);
          return;
        }
        vec3 c=paint[clamp(m,0,paint.length()-1)];
        float rough=.56,metal=.0,shine=.24;
        vec3 glow=vec3(0.);
        if(model==0){
          metal=.78;rough=.32;shine=.68;
          if(m==3){
            float radial=length(P.yz-vec2(0,-.39));
            c*=.94+.06*cos(radial*1050.)*(1.-smoothstep(.001,.006,fwidth(radial)));
          }
          if(m==4||m==5||m==11||m==14){rough=.18;metal=.96;}
          if(m>=6&&m<=10){rough=.62;metal=.0;shine=.18;}
          if(m==7) c*=.91+.18*grain(floor(P*370.));
          if(m==15)glow=vec3(.12,.53,.42);
        }else if(model==1){
          rough=.12;shine=.65;
          if(m==1||m==2){
            vec3 light=dielectric(n,r);
            color=vec4(pow(clamp(light,0.,1.),vec3(1./2.2)),1.);
            return;
          }
          if(m==5){
            float v=sin(dot(P,vec3(24.,19.,12.))+sin(P.z*45.+sin(P.x*47.))+.23*sin(P.y*97.+P.z*82.));
            float vein=smoothstep(.975,1.,v);
            c=mix(vec3(.068,.071,.083),vec3(.98,.72,.31),vein);
            metal=.96*vein;rough=mix(.21,.14,vein);shine=.48+.4*vein;
          }
          if(m==3||m==4){metal=.9;shine=.85;rough=.20;}
        }else if(model==2){
          if(m==7||m==8||m==5){rough=.24;shine=.47;}
          if(m==11||m==17){metal=.6;rough=.37;}
          if(m==1||m==2)c*=.95+.09*sin(31.*P.x+sin(45.*P.z))*sin(35.*P.y+P.x*15.);
          if(m==9)shine=.09;
        }else if(model==4){
          float mottling=noise3(P*23.)-.5;
          rough=.59;shine=.12;
          c*=1.+.14*mottling;
          if(m==6){
            rough=.78;shine=.065;
            c*=.95+.16*mottling;
          }
          if(m==2||m==3){rough=.49;shine=.15;}
          if(m==4){
            vec2 xy=eyeAxis.x<.5?P.xy:P.yx;
            vec4 bounds=xy.x>eyeAxis.y?eyeB:eyeA;
            vec2 iris=(vec2(xy.y,P.z)-bounds.xy)/max(bounds.zw,vec2(.00001));
            float dist=length(iris*vec2(3.95,.88));
            float aa=clamp(fwidth(dist),.035,.45);
            float pupil=1.-smoothstep(.77-aa,.77+aa,dist);
            c=mix(vec3(.98,.54,.105),vec3(.43,.13,.018),smoothstep(.44,1.,length(iris)));
            c=mix(c,vec3(.016,.012,.008),pupil);
            glow=vec3(.13,.042,.003)*(1.-pupil);
            rough=.19;shine=.09;
          }
        }else{
          // Roen: distinct satin paint, patinated brass, steel, leather and stone.
          float footprint=length(fwidth(P));
          float coarse=noise3(P*34.);
          float fine=mix(noise3(P*235.),.5,smoothstep(.001,.009,footprint));
          float textureValue=.63*coarse+.37*fine;
          bool brass=m==11||m==2;
          bool armour=m==10||m==13||m==12;
          bool stone=m==0||m==3||m==4;
          bool leather=m==5||m==6||m==9||m==15||m==16;
          rough=.67;shine=.17;
          if(brass){metal=.78;rough=.30+.10*coarse;shine=.58;c*=.77+.33*textureValue;}
          else if(armour){metal=.32;rough=.42+.13*coarse;shine=.43;c*=.83+.25*textureValue;}
          else if(stone){rough=.86;shine=.08;c*=.77+.42*textureValue;}
          else if(leather){rough=.71;shine=.18;c*=.82+.3*textureValue;}
          else {c*=.9+.19*textureValue;}
          if(m==17||m==22||m==8){rough=.56;shine=.22;c*=.86+.23*coarse;}
          if(m==18){glow=vec3(1.05,.42,.075);rough=.3;}
          if(m==21||m==20){rough=.23;shine=.35;}
          if(m==19){
            float fur=noise3(P*vec3(145.,145.,47.));
            float detail=mix(fur,.5,smoothstep(.001,.009,footprint));
            c=mix(c,vec3(.86,.72,.54),smoothstep(.31,.46,-P.y+.14*sin(P.z*17.)));
            c*=.82+.33*detail;rough=.78;shine=.10;
          }
        }
        // Wide warm key, low cool fill and a pair of narrow edge lights.
        float key=max(0.,dot(n,normalize(vec3(-.62,.86,.62))));
        float fill=max(0.,dot(n,normalize(vec3(.78,.18,.6))));
        float rim=pow(max(0.,dot(n,normalize(vec3(.62,.57,-.49)))),2.);
        vec3 light=vec3(.095,.11,.15)+vec3(1.6,1.38,1.16)*key+vec3(.23,.31,.46)*fill+vec3(.82,1.08,1.45)*rim;
        if(model==3){
          float broad=max(0.,dot(n,normalize(vec3(-.52,.68,.82))));
          float bounce=max(0.,dot(n,normalize(vec3(.68,-.18,.72))));
          light=vec3(.15,.17,.20)+vec3(1.25,1.19,1.09)*broad+vec3(.32,.37,.43)*bounce+vec3(.45,.62,.77)*rim;
        }
        vec3 spec=vec3(1.,.87,.71)*softbox(r,vec3(-.85,.42,.38),vec2(.14,.65),rough)*1.12
          +vec3(.63,.8,1.)*softbox(r,vec3(.85,.25,-.26),vec2(.095,.76),rough)*1.55
          +vec3(1.,.95,.89)*softbox(r,vec3(.1,1.,.23),vec2(.78,.20),rough)*.88
          +vec3(1.,.70,.44)*softbox(r,vec3(-.68,-.28,-.66),vec2(.05,.62),rough)*.65;
        float narrow=pow(max(0.,dot(n,normalize(vec3(-.35,.42,.83)))),mix(155.,14.,rough));
        vec3 refl=(spec+vec3(narrow*.42))*mix(vec3(1.),c,metal)*shine*(.68+edge)*(1.-rough*.63);
        vec3 lit=c*c*light+refl+edge*vec3(.23,.30,.44)*(.21+shine);
        if(model==3){
          // Retain painted colours with a softer contact-shadow range and less blue rim wash.
          lit=c*c*light+refl*.86+edge*vec3(.13,.17,.22)*(.22+shine*.5);
          lit*=mix(.38,1.,ao);
        }else if(model==4){
          float wrap=max(0.,(dot(n,normalize(vec3(-.63,.88,.44)))+.14)/1.14);
          float back=pow(max(0.,dot(n,normalize(vec3(.5,.72,-.55)))),2.);
          vec3 soft=vec3(.105,.118,.13)+vec3(1.32,1.22,1.11)*wrap
                   +vec3(.22,.29,.35)*fill+vec3(.64,.76,.90)*back;
          if(m==6)soft+=vec3(.27,.115,.051)*(.35+.65*abs(n.z));
          lit=c*c*soft+refl*.64+vec3(.014,.022,.029)*edge;
          lit*=mix(.16,1.,clamp(occlusion,0.,1.));
          if(m==4)lit=c*c*(.47+.44*wrap)+vec3(.84)*pow(max(0.,dot(n,normalize(vec3(-.32,.38,.87)))),110.);
        }else lit*=mix(.22,1.,ao);
        lit+=glow;
        if(model==0&&m==3)lit*=.56+.46*smoothstep(-.38,.49,Q.y-Q.x*.32);
        lit=max(vec3(.0001),lit);
        color=vec4(pow((lit*(2.51*lit+.03))/(lit*(2.43*lit+.59)+.14),vec3(.47)),1.);
      }
`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    camera=gl.getUniformLocation(program,'cam')
    viewControl=gl.getUniformLocation(program,'viewControl')
    if(pano){
      const img=new Image()
      const small=item.id==='bond'&&gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192
      img.src=small?src.replace('.jpg','-4k.jpg'):src
      await img.decode()
      if(stopped)return
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    }else{
      const response=await fetch(src,{signal:abort.signal})
      if(!response.ok)throw Error(response.status)
      let data=await response.arrayBuffer()
      if(sculpture){
        if(new Uint8Array(data)[0]===31&&new Uint8Array(data)[1]===139)
          data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      }else{
        const shadow=await fetch(src.replace('.bin','.ao'),{signal:abort.signal}).catch(()=>null)
        const ao=shadow?.ok?new Uint8Array(await shadow.arrayBuffer()):[]
        const v=new Int16Array(data,4,new Uint32Array(data,0,1)[0]*8)
        if(item.id==='aura')fitAuraDial(v,new Uint32Array(data,4+v.byteLength))
        for(let i=7,j=0;i<v.length;i+=8,j++)v[i]=(ao[j]??230)*128
      }
      if(stopped)return
      const header=selene?16:4
      const end=header+new Uint32Array(data,0,1)[0]*16
      if(selene){
        const h=new Uint32Array(data,0,4)
        seleneSolid=h[1];seleneInkEnd=h[1]+h[2]
        if(end+4*(seleneInkEnd+h[3])!==data.byteLength)throw Error('Invalid Selene mesh')
      }
      if(dragon){
        anatomy=basaltGeometry(new Int16Array(data,4,(end-4)/2),new Uint32Array(data,end))
        gl.uniform2f(gl.getUniformLocation(program,'eyeAxis'),anatomy.axis,anatomy.split)
        gl.uniform4fv(gl.getUniformLocation(program,'eyeA'),anatomy.bounds[0])
        gl.uniform4fv(gl.getUniformLocation(program,'eyeB'),anatomy.bounds[1])
      }
      gl.enable(gl.DEPTH_TEST)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data,header,(end-header)/2),gl.STATIC_DRAW)
      for(const i of [0,1]){
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i,4,gl.SHORT,false,16,i*8)
      }
      faces=gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces)
      const indices=new Uint32Array(data,end)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
      count=indices.length
      if(selene){
        const points=new Int16Array(data,header,(end-header)/2)
        // Exported original mesh edges use dedicated vertices: match their exact quantized positions.
        const keys=Array.from({length:points.length/8},(_,i)=>points[i*8]+','+points[i*8+1]+','+points[i*8+2])
        const edgeKey=(a,b)=>keys[a]<keys[b]?keys[a]+'|'+keys[b]:keys[b]+'|'+keys[a]
        const original=new Set()
        for(let i=seleneInkEnd;i<indices.length;i+=2)original.add(edgeKey(indices[i],indices[i+1]))
        const wire=new Int16Array(seleneSolid*8)
        for(let i=0;i<seleneSolid;i+=3){
          const a=indices[i],b=indices[i+1],c=indices[i+2]
          const mask=(original.has(edgeKey(b,c))?1:0)|(original.has(edgeKey(c,a))?2:0)|(original.has(edgeKey(a,b))?4:0)
          for(let j=0;j<3;j++){
            const v=indices[i+j]*8,at=(i+j)*8
            wire.set(points.subarray(v,v+8),at)
            wire[at+7]=mask
          }
        }
        seleneWireVAO=gl.createVertexArray()
        gl.bindVertexArray(seleneWireVAO)
        gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER,wire,gl.STATIC_DRAW)
        for(const i of [0,1]){
          gl.enableVertexAttribArray(i)
          gl.vertexAttribPointer(i,4,gl.SHORT,false,16,i*8)
        }
        gl.bindVertexArray(null)
      }
      pass=gl.getUniformLocation(program,'pass')
      if(noir){
        const points=new Int16Array(data,4,(end-4)/2)
        glassEnd=indices.findIndex(i=>points[i*8+3]!==1)
        liquidEnd=indices.findIndex(i=>points[i*8+3]>2)
        scene=texture(0,'underlay',program)
        depths=texture(1,'backDepth',program)
      }
    }
    ready=true;hint.textContent=u.viewerHint;setTimeout(()=>hint.hidden=true,4200);observer.observe(cv);draw()
  }
  function rotate(x,y){
    yaw+=x;pitch=clamp(pitch+y,-1.57,1.57);draw()
  }
  function pan(dx,dy){
    panX=clamp(panX+2*dx/Math.max(1,cv.clientWidth),-zoomLevel,zoomLevel)
    panY=clamp(panY-2*dy/Math.max(1,cv.clientHeight),-zoomLevel,zoomLevel)
    draw()
  }
  cv.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&![0,1,2].includes(e.button))return
    e.preventDefault();cv.focus({preventScroll:true})
    cv.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button!==0})
    hint.hidden=true
  }
  const clearPointer=e=>pointers.delete(e.pointerId)
  cv.onpointerup=clearPointer;cv.onpointercancel=clearPointer;cv.onlostpointercapture=clearPointer
  cv.oncontextmenu=e=>e.preventDefault()
  cv.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    const k=(pano?1.25:3.4)/Math.max(1,cv.clientHeight)/Math.sqrt(zoomLevel)
    if(pointers.size===2){
      const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1]
      const old=Math.hypot(p.x-other.x,p.y-other.y),next=Math.hypot(e.clientX-other.x,e.clientY-other.y)
      if(old>8&&next>8)setZoom(zoomLevel*next/old)
      if(!pano)pan(dx*.5,dy*.5)
      else rotate(-dx*k*.5,dy*k*.5)
    }else if(pointers.size===1){
      if(!pano&&(p.pan||e.shiftKey))pan(dx,dy)
      else rotate(-dx*k,dy*k)
    }
    p.x=e.clientX;p.y=e.clientY
  }
  cv.addEventListener('wheel',e=>{
    e.preventDefault();hint.hidden=true
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?cv.clientHeight:1)
    setZoom(zoomLevel*Math.exp(-clamp(dy,-300,300)*.0018))
  },{passive:false})
  cv.ondblclick=resetView
  cv.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-','0','Home'].includes(e.key))return
    e.preventDefault();e.stopPropagation();hint.hidden=true
    if(e.key==='+'||e.key==='=')setZoom(zoomLevel*1.23)
    else if(e.key==='-')setZoom(zoomLevel/1.23)
    else if(e.key==='0'||e.key==='Home')resetView()
    else if(!pano&&e.shiftKey)pan(e.key==='ArrowRight'?22:e.key==='ArrowLeft'?-22:0,e.key==='ArrowDown'?22:e.key==='ArrowUp'?-22:0)
    else rotate(e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0,e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0)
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
    img.src=/\.bin(?:\.gz)?$/.test(src)?media+'thumb/'+item.id+(item.id==='roen'?'-2.webp':'-0.webp'):video?(item.formats?src.replace('.mp4','-poster.webp'):media+item.id+'-play.webp'):media+'thumb/'+src.split('/').pop()
    if(item.id==='selene'&&!img.src.includes('?'))img.src+='?v=2'
    caption.textContent=video&&!item.formats&&!item.spin&&item.id!=='basalt'&&item.id!=='selene'?u.video+' '+item.video:item.captions?.[i]||u.image+' '+(i+1)
    b.classList.toggle('clip',video)
    b.setAttribute('aria-label',(i+1)+' '+u.of+' '+items.length+' · '+caption.textContent)
    b.title=caption.textContent
    b.append(img,caption)
    b.onclick=()=>{if(i!==position)view(i-position)}
    thumbs.append(b)
  })
}
// Reassemble the original 1080p showcase byte-for-byte from static parts.
let seleneVideoPromise
function seleneVideo(){
  if(!seleneVideoPromise)seleneVideoPromise=Promise.all(Array.from({length:6},async(_,i)=>{
    const response=await fetch(media+'selene-video/'+String(i).padStart(2,'0')+'.part')
    if(!response.ok)throw new Error('Showcase unavailable: '+response.status)
    return response.arrayBuffer()
  })).then(parts=>{
    if(parts.reduce((sum,part)=>sum+part.byteLength,0)!==20127288)throw new Error('Incomplete showcase')
    return URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
  }).catch(error=>{seleneVideoPromise=null;throw error})
  return seleneVideoPromise
}
function view(dir){
  releaseViewer?.();releaseViewer=null
  position=(position+dir+items.length)%items.length
  const src=items[position],video=src.endsWith('mp4')
  stage.querySelector('video')?.pause()
  stage.replaceChildren()
  stage.classList.toggle('tall',(['olea','tidy'].includes(item.id)||item.id==='roen'&&/roen-[24]\.webp$/.test(src))&&!video)
  const caption=item.captions?.[position]||''
  screenNote.textContent=item.notes?.[position]||''
  screenNote.hidden=!screenNote.textContent
  const desc=item.title+' · '+(caption||item.sub)
  const spin=/\.bin(?:\.gz)?$/.test(src)||src.endsWith('.jpg')
  if(spin)interactive(src,desc)
  else if(video){
    const el=document.createElement('video')
    el.controls=true;el.playsInline=true;el.preload='metadata'
    if(item.id==='selene'){
      const status=document.createElement('span')
      status.className='dragHint';status.setAttribute('role','status');status.textContent=u.loading
      stage.append(status)
      seleneVideo().then(url=>{if(el.isConnected){el.src=url;status.remove()}}).catch(error=>{
        console.warn(error);if(status.isConnected)status.textContent=u.unavailable
      })
    }else el.src=src
    if(item.formats){
      el.poster=src.replace('.mp4','-poster.webp')
      if(src.endsWith('-vertical.mp4'))el.dataset.portrait='true'
    }else if(currentLang==='en'&&['pauza','kus','gong'].includes(item.id)){
      el.poster=media+'en/'+item.id+'-poster.webp'
    }else if(item.count===1||item.id==='roen'||item.id==='basalt'||item.id==='selene')el.poster=media+item.id+'-0.webp'+(item.id==='selene'?'?v=2':'')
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
  items=(p.images||Array.from({length:p.count},(_,i)=>i)).map(i=>media+p.id+'-'+i+'.webp')
  if(p.formats){
    items.unshift(...p.formats.map(name=>media+name+'.mp4'))
    if(matchMedia('(max-width:620px) and (orientation:portrait)').matches)position=1
  }else if(p.video){
    if(p.count===1)items.splice(0,1,media+p.id+'.mp4')
    else items.splice(1,0,media+p.id+'.mp4')
  }
  if(p.spin)items=[media+p.id+'.bin',media+p.id+'.mp4',media+p.id+'-0.webp']
  if(p.id==='selene')items=[media+'selene.bin.gz',media+'selene.mp4',media+'selene-0.webp?v=2']
  else if(p.id==='basalt')items=[media+'basalt.bin.gz',media+'basalt.mp4',...Array.from({length:p.count},(_,i)=>media+p.id+'-'+i+'.webp')]
  else if(p.sculpture)items.unshift(media+p.id+'.bin.gz')
  if(p.id==='bond')items.unshift(media+'bond-view0.jpg')
  else if(p.tour)items=[media+'arc-view0.jpg',media+'arc-view1.jpg',items[0],items[2],items[1]]
  if(p.video&&!p.formats&&active==='video')position=items.findIndex(f=>f.endsWith('mp4'))
  if(p.id==='roen' && location.hash==='#case-roen-portrait'){
    position=items.indexOf(media+'roen-3.webp')
  }
  box.classList.toggle('cinema-case',p.id==='cinema'||p.id==='kodik')
  $('#category').textContent=p.cat.split(' ').map(x=>u[x]).join('  /  ')
  $('#title').textContent=p.title
  $('#sub').textContent=p.sub
  $('dl').replaceChildren()
  for(const key of ['task','role','tools','solution','result']){
    if(!p[key])continue
    const term=document.createElement('dt'),desc=document.createElement('dd')
    term.textContent=p.labels?.[key]||u[key];desc.textContent=p[key];$('dl').append(term,desc)
  }
  $('#demo').hidden=!p.demo
  if(p.demo){
    $('#demo').href=p.demo
    $('#demo').firstChild.textContent=p.visit||u.demo
  }
  $('details').hidden=!p.credit;$('details').open=false
  $('details p').textContent=p.credit||''
  buildThumbs()
  view(0)
  if(!box.open)box.showModal()
  box.scrollTop=0
}
const aliases=new Map([['reels','pauza'],['roen-portrait','roen']])
function route(){
  const routeId=location.hash.replace('#case-','')
  const p=byId(aliases.get(routeId)||routeId)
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
$$('.card, .pick').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();openCase(a.hash.slice(6))
})
$('#case .exit').onclick=dismiss
box.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
box.onclick=e=>{if(e.target===box)dismiss()}
window.addEventListener('hashchange',route)
document.addEventListener('keydown',e=>{
  if(light.open||$('dialog.immersive[open]'))return
  if(box.open){
    if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)&&items.length>1){
      e.preventDefault();view(e.key==='ArrowRight'?1:-1)
      if(thumbs.contains(e.target))thumbs.children[position]?.focus({preventScroll:true})
    }
  }
})
route()

