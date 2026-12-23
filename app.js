'use strict'
// Scale complete dial parts about the spindle before uploading the shared solid/wire buffers.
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
let releaseViewer
function interactive(src,desc){
  const pano=src.endsWith('.jpg'), noir=item.id==='noir'
  const sculpture=item.sculpture
  const colors={
    aura:'333333 353e49 222834 282d35 e49264 c47648 181b21 242227 30343c 151821 a09988 f4d8ad 151618 828895 bfa058 367568 eddfc8',
    noir:'383330 231b18 994517 dfad62 ffd997 211f21 141316 83756c',
    whale:'333333 345677 d7ccba 76949b 211e1b 101216 c58244 075062 098992 f0e6d4 222026 ae7246 dcc4a4 c7a789 b6845e 533725 1d2a33 498779 373945 555158',
    roen:'444444 1d1717 976438 484347 968a7b ac7347 3e2922 e3cbad 216070 76462b 303a4c dfaa62 123546 788493 201519 a16742 755334 348783 ffac47 9e603d 291913 30180b 459697'
  }
  const palette=(colors[item.id]||'000000').split(' ').map(hex=>
    'vec3('+hex.match(/../g).map(v=>(parseInt(v,16)/255).toFixed(4)).join(',')+')').join(',')
  const cv=document.createElement('canvas'), hint=document.createElement('span')
  cv.tabIndex=0
  cv.setAttribute('aria-label',desc+' В· '+u.drag)
  hint.className='dragHint'
  hint.textContent=u.loading
  stage.append(cv,hint)
  cv.dataset.model=item.id
  const gl=cv.getContext('webgl2',{alpha:true,antialias:true})
  let yaw=pano?(position?1.57:-.22):sculpture ? .16 : noir ? .22 : .78,pitch=pano?-.18:sculpture ? .15 : noir ? .07 : .23
  let stopped=false,ready=false,drag,count,frame
  const modes=document.createElement('div')
  let mode=0,pass,faces,wireVAO,makeWire,glassEnd,liquidEnd,scene,depths
  modes.className='surfaceModes'
  if(!pano){
    modes.setAttribute('role','group')
    modes.setAttribute('aria-label',u.surface)
    const labels=[u.materials,'Clay']
    if(!sculpture)labels.push(u.wire)
    labels.forEach((label,index)=>{
      const b=document.createElement('button')
      b.type='button'
      if(index===2)b.disabled=true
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
    if(mode===2){
      if(!wireVAO)makeWire()
      gl.bindVertexArray(wireVAO)
      gl.drawArrays(gl.TRIANGLES,0,count)
      gl.bindVertexArray(null)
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
    modes.remove();stopped=true;abort.abort();observer.disconnect();cancelAnimationFrame(frame)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  function fail(err){
    if(stopped)return
    console.warn(err)
    modes.remove();cv.remove()
    const img=new Image()
    img.src=media+item.id+'-0.webp';img.alt=item.title
    stage.prepend(img);hint.textContent=u.unavailable
  }
  function draw(){
    if(!ready||stopped||frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      const r=Math.min(Math.max(devicePixelRatio,1.5),2)
      const w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r)
      if(!w||!h)return
      const resized=cv.width!==w||cv.height!==h
      if(resized){cv.width=w;cv.height=h}
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(camera,yaw,pitch,w/h,Math.min(w/h,1))
      if(pano)gl.drawArrays(gl.TRIANGLES,0,3)
      else surface(w,h,resized)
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
      layout(location=1) in vec4 normal;
      out vec3 bary;
      flat out int sides;
      out float occlusion;
      out vec3 N,P,Q;
      flat out int m;
      vec3 turn(vec3 v){
        float a=cam.x,b=cam.y;
        float z=v.x*sin(a)-v.y*cos(a);
        return vec3(v.x*cos(a)+v.y*sin(a),v.z*cos(b)-z*sin(b),z*cos(b)+v.z*sin(b));
      }
      void main(){
        bary=vec3(0.);
        bary[gl_VertexID%3]=1.;
        sides=int(normal.w);
        P=pos.xyz/32766.;m=int(pos.w);N=turn(normal.xyz);occlusion=normal.w/32766.;
        vec3 q=turn(P);Q=q;
        gl_Position=vec4(q.xy*cam.w*${sculpture?'1.00':'0.98'}/vec2(cam.z,1.),-q.z*.7,1.);
      }`)
    shader(gl.FRAGMENT_SHADER,pano?`
      in vec2 uv;uniform sampler2D tex;out vec4 color;
      void main(){
        vec2 r=uv*vec2(cam.z,1.)*.69;
        float b=cam.y;
        vec3 d=normalize(vec3(r.x,r.y*cos(b)+sin(b),cos(b)-r.y*sin(b)));
        color=texture(tex,vec2(fract(.5+(cam.x+atan(d.x,d.z))/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.14159265));
      }`:`
      in vec3 N,P,Q;
      in vec3 bary;
      flat in int sides;
      in float occlusion;
      flat in int m;
      const int model=${['aura','noir','whale','roen'].indexOf(item.id)};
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
      uniform int pass;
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
        vec2 delta=ray.xy*min(thickness,.25)*.24*cam.w/vec2(cam.z,1.);
        vec4 behind=texture(underlay,uv+delta);
        vec3 bg=pow(behind.rgb,vec3(2.2));
        vec3 reflected=studio(r);
        if(m==2){
          // BeerвЂ“Lambert attenuation through the measured liquid volume.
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
        if(pass==1||pass==2){
          float key=max(0.,dot(n,normalize(vec3(-.55,.92,.68))));
          float fill=max(0.,dot(n,normalize(vec3(.84,.37,.3))));
          float rim=pow(max(0.,dot(n,normalize(vec3(.67,.58,-.33)))),2.);
          float diffuse=.24+.57*key+.12*fill+.35*rim;
          float visibility=mix(.51,1.,ao);
          if(model==1&&m==1)visibility=.92;
          float gray=sqrt(diffuse*visibility);
          if(pass==2){
            vec3 rate=max(fwidth(bary),vec3(.00001));
            vec3 d=bary/rate;
            if((sides&2)==0)d.x=10.;
            if((sides&4)==0)d.y=10.;
            if((sides&1)==0)d.z=10.;
            float distancePx=min(d.x,min(d.y,d.z));
            float coverage=1.-smoothstep(.15,1.03,distancePx);
            float base=.48+.46*sqrt(diffuse);
            color=vec4(mix(vec3(base),vec3(.105,.12,.155),coverage*.84),1.);
            return;
          }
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
        }else{
          if(m==2||m==10||m==11||m==13||m==16){metal=.73;rough=.33;shine=.62;}
          if(m==18)glow=vec3(2.8,1.17,.18);
          if(m==21||m==20){rough=.12;shine=.65;}
          if(m==19)c=mix(c,vec3(.93,.78,.59),smoothstep(.31,.46,-P.y+.14*sin(P.z*17.)));
        }
        // Wide warm key, low cool fill and a pair of narrow edge lights.
        float key=max(0.,dot(n,normalize(vec3(-.62,.86,.62))));
        float fill=max(0.,dot(n,normalize(vec3(.78,.18,.6))));
        float rim=pow(max(0.,dot(n,normalize(vec3(.62,.57,-.49)))),2.);
        vec3 light=vec3(.095,.11,.15)+vec3(1.6,1.38,1.16)*key+vec3(.23,.31,.46)*fill+vec3(.82,1.08,1.45)*rim;
        vec3 spec=vec3(1.,.87,.71)*softbox(r,vec3(-.85,.42,.38),vec2(.14,.65),rough)*1.12
          +vec3(.63,.8,1.)*softbox(r,vec3(.85,.25,-.26),vec2(.095,.76),rough)*1.55
          +vec3(1.,.95,.89)*softbox(r,vec3(.1,1.,.23),vec2(.78,.20),rough)*.88
          +vec3(1.,.70,.44)*softbox(r,vec3(-.68,-.28,-.66),vec2(.05,.62),rough)*.65;
        float narrow=pow(max(0.,dot(n,normalize(vec3(-.35,.42,.83)))),mix(155.,14.,rough));
        vec3 refl=(spec+vec3(narrow*.42))*mix(vec3(1.),c,metal)*shine*(.68+edge)*(1.-rough*.63);
        vec3 lit=c*c*light+refl+edge*vec3(.23,.30,.44)*(.21+shine);
        lit*=mix(.22,1.,ao);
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
      const end=4+new Uint32Array(data,0,1)[0]*16
      gl.enable(gl.DEPTH_TEST)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data,4,(end-4)/2),gl.STATIC_DRAW)
      for(const i of [0,1]){
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i,4,gl.SHORT,false,16,i*8)
      }
      faces=gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces)
      const indices=new Uint32Array(data,end)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
      count=indices.length
      pass=gl.getUniformLocation(program,'pass')
      if(noir){
        const points=new Int16Array(data,4,(end-4)/2)
        glassEnd=indices.findIndex(i=>points[i*8+3]!==1)
        liquidEnd=indices.findIndex(i=>points[i*8+3]>2)
        scene=texture(0,'underlay',program)
        depths=texture(1,'backDepth',program)
      }
      if(!sculpture){
        const button=modes.lastElementChild
        button.disabled=true
        // One bit per triangle side, keyed to the evaluated Blender polygon loops.
        fetch(src.replace('.bin','.edges'),{signal:abort.signal})
          .then(res=>res.arrayBuffer()).then(data=>{
            if(stopped)return
            const mask=new Uint8Array(data)
            if(mask.length!==Math.ceil(count/8))throw Error('Edge mask mismatch')
            // Expand only on demand. Each triangle carries the three original edge flags.
            makeWire=()=>{
              const source=new Int16Array(indices.buffer,4,(end-4)/2)
              const expanded=new Int16Array(count*8)
              for(let j=0;j<count;j+=3){
                let bits=0
                for(let k=0;k<3;k++){
                  const at=j+k
                  bits|=((mask[at>>3]>>(at&7))&1)<<k
                  const offset=indices[at]*8
                  for(let i=0;i<7;i++)expanded[at*8+i]=source[offset+i]
                }
                expanded[j*8+7]=expanded[j*8+15]=expanded[j*8+23]=bits
              }
              wireVAO=gl.createVertexArray()
              gl.bindVertexArray(wireVAO)
              gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
              gl.bufferData(gl.ARRAY_BUFFER,expanded,gl.STATIC_DRAW)
              for(const i of [0,1]){
                gl.enableVertexAttribArray(i)
                gl.vertexAttribPointer(i,4,gl.SHORT,false,16,i*8)
              }
              gl.bindVertexArray(null)
              makeWire=null
            }
            button.disabled=false
          }).catch(()=>{if(!stopped)button.title=u.unavailable})
      }
    }
    ready=true;hint.textContent=u.drag;setTimeout(()=>hint.hidden=true,2300);observer.observe(cv);draw()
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
    img.src=/\.bin(?:\.gz)?$/.test(src)?media+'thumb/'+item.id+(item.id==='roen'?'-1.webp':'-0.webp'):video?(item.formats?src.replace('.mp4','-poster.webp'):media+item.id+'-play.webp'):media+'thumb/'+src.split('/').pop()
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
  stage.classList.toggle('tall',(['olea','tidy'].includes(item.id)||item.id==='roen'&&[4,6].includes(position))&&!video)
  const caption=item.captions?.[position]||''
  const desc=item.title+' · '+(caption||item.sub)
  const spin=/\.bin(?:\.gz)?$/.test(src)||src.endsWith('.jpg')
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
  if(p.sculpture)items.unshift(media+p.id+'.bin.gz')
  if(p.tour)items=[media+'arc-view0.jpg',media+'arc-view1.jpg',items[0],items[2],items[1]]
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

