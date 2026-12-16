window.initGeometryLab=function(settings){
'use strict'
const {readStore,saveStore}=settings
const $=s=>document.querySelector(s),lab=$('#geometryLab'),figure=$('.specimen'),space=figure.querySelector('.space')
const canvas=space.querySelector('canvas'),fallback=space.querySelector('img'),motion=figure.querySelector('[data-motion]'),open=$('[data-explore]')
if(!canvas.getContext('2d')||!window.Geometry||!window.geometryCamera||!window.geometryPlot){motion.remove();return}
const marker=document.createComment('Geometry exhibit');figure.before(marker)
const {registry,generate}=Geometry,shape=$('[data-shape]'),renderer=$('[data-render]'),steps=[...lab.querySelectorAll('.labSteps button')]
const media=matchMedia('(prefers-reduced-motion: reduce)')
let paused=media.matches||readStore('motion')==='off',raf=0,last=0,visible=false,clock=0,manual=false,dirty=true,compact=innerWidth<740
const state={g:registry[0],stage:4,mode:0,position:0,scale:1,split:0,speed:1,params:{},mesh:null}
let intro=paused?3:0,blend=1,transition=null,fromMode=0,modeMix=1,separation=0,phase=4,slow=0
function finishEntrance(){intro=3;transition=null;blend=1;request()}
const plot=geometryPlot(canvas),camera=geometryCamera(canvas,request,()=>paused)
const inputMap=new Map(),flap=$('[data-flap]')
let storedScroll=0,hasExplored=false
function request(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
function resize(){plot.resize();request()}
function sync(){
 document.documentElement.classList.toggle('paused',paused)
 motion.textContent=paused?'Resume motion':'Pause motion'
 motion.setAttribute('aria-pressed',String(!paused))
 request()
}
motion.onclick=()=>{paused=!paused;saveStore('motion',paused?'off':'on');sync()}
media.addEventListener('change',()=>{paused=media.matches||readStore('motion')==='off';sync()})
canvas.addEventListener('pointerdown',finishEntrance);canvas.addEventListener('keydown',finishEntrance);canvas.tabIndex=0;canvas.setAttribute('aria-label','Rotate with arrow keys. Use plus and minus to zoom.')
canvas.removeAttribute('aria-hidden');canvas.setAttribute('role','img')
function range(key,title,lo,hi,inc,value,change){
 const label=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input')
 input.type='range';input.min=lo;input.max=hi;input.step=inc;input.value=value
 input.setAttribute('aria-label',title)
 const write=()=>{out.textContent=input.value}
 input.oninput=()=>{finishEntrance();write();change(Number(input.value));request()}
 label.append(title,out,input);write()
 $('.labRanges').append(label);inputMap.set(key,{input,out})
}
function values(active){
 const box=$('.mathVals');box.replaceChildren()
 const formula=$('.formula');formula.replaceChildren()
 const lines=state.g.eq.join('\n')
 for(const token of lines.split(/([a-zA-Z]+)/)){
 if(active&&token===active){
 const mark=document.createElement('mark');mark.textContent=token;formula.append(mark)
 }else formula.append(token)
 }
 for(const [key] of state.g.params){
 const span=document.createElement('span');span.textContent=key+' = '+state.params[key]
 if(key===active)span.className='changed'
 box.append(span)
 }
}
function setup(){
 const s=state,g=s.g
 s.params={...g.defaults}
 s.U=compact?(g.tube?84:48):(g.tube?120:72)
 s.V=compact?(g.tube?10:14):(g.tube?14:22)
 if(g.id==='klein')s.V=compact?22:32
 s.speed=s.scale=1;s.split=0;s.position=0;manual=false
 $('.labRanges').replaceChildren();inputMap.clear()
 for(const [key,title,lo,hi,inc,v] of g.params)range(key,title+' · '+key,lo,hi,inc,v,n=>{s.params[key]=n;values(key);dirty=true})
 range('U',g.tube?'Curve segments':'u segments',g.tube?60:32,168,4,s.U,n=>{s.U=n;dirty=true})
 range('V',g.tube?'Ring segments':'v segments',g.id==='klein'?16:8,40,2,s.V,n=>{s.V=n;dirty=true})
 if(g.tube)range('t','Traversal · t / 2π',0,1,.001,0,n=>{s.position=n;manual=true})
 range('scale','Scale',.65,1.25,.01,1,n=>s.scale=n)
 range('speed','Rotation speed',0,2,.05,1,n=>s.speed=n)
 range('split','Separation',0,1,.01,0,n=>{s.split=n;setStage(4)})
 $('.mathKind').textContent=g.type;$('.labRight h3').textContent=g.name
 $('.mathDesc').textContent=g.text;$('.formula').textContent=g.eq.join('\n')
 $('.mathDomain').textContent=g.domain
 canvas.setAttribute('aria-label',g.name+'. '+g.text+' Use arrow keys to rotate, plus and minus to zoom.')
 $('.figureNo').textContent='FIG. '+String(shape.selectedIndex+1).padStart(2,'0')
 $('.mathName').lastChild.textContent=' '+(g.tube&&g.id==='trefoil'?'Parametric trefoil':g.name)
 steps[2].lastChild.textContent=g.tube?'Curve':'Grid'
 steps[3].lastChild.textContent=g.tube?'Rings':'Strips'
 values();dirty=true;setStage(4)
}
function setStage(i){
 state.stage=i
 steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 const tube=state.g.tube
 $('.labHint').textContent=['Start with the parameter domain and the equations.',tube?'Sample the centreline at evenly spaced values of t.':'Sample the surface at pairs of u and v values.',tube?'Join the samples to trace a closed spatial curve.':'Trace curves along u at several fixed values of v.',tube?'Rings sit perpendicular to T, the tangent. N is a transported normal.':'Each strip follows v at a fixed u. The arrows show increasing u and v.',state.split?(tube?'Separated rings · T is the tangent and N is a transported normal.':'Separated strips · arrows point along increasing u and v.'):state.mode===4?'The two directions generate the surface.':'Exploring how mathematical rules generate complex spatial forms.'][i]
 $('[data-assemble]').textContent=state.split?'Reassemble':'Explode view'
 request()
}
function frame(now){
 raf=0
 if(!visible||document.hidden)return
 const s=state,dt=paused?0:Math.min(.05,(now-last)/1000);last=now
 if(!paused){
 slow=dt>.035?slow+1:Math.max(0,slow-1)
 if(slow>22&&!s.reduced){
 s.reduced=true;plot.economy()
 if(!lab.open&&!manual&&s.g.id==='trefoil'&&!hasExplored){s.U=Math.min(s.U,84);s.V=Math.min(s.V,s.g.id==='klein'?20:12);writeRange('U',s.U);writeRange('V',s.V);dirty=true}
 }
 }
 intro=paused?3:Math.min(3,intro+dt)
 blend=paused?1:Math.min(1,blend+dt/1.26)
 if(blend===1)transition=null
 modeMix=paused?1:Math.min(1,modeMix+dt/.38)
 const approach=(v,to)=>paused||Math.abs(v-to)<.001?to:v+(to-v)*(1-Math.exp(-dt*9))
 separation=approach(separation,s.split);phase=approach(phase,s.stage)
 s.anim={intro,blend,transition,fromMode,modeMix,separation,phase,clock}
 
 clock+=dt
 if(dirty){
 s.mesh=generate(s.g,s.params,s.U,s.V,transition===s.mesh?null:s.mesh);dirty=false
 }
 if(s.g.tube&&!manual&&dt){
 if(document.activeElement!==inputMap.get('t').input)s.position=(s.position+dt*.042)%1
 if(lab.open&&document.activeElement!==inputMap.get('t').input)writeRange('t',s.position)
 }
 const leave=lab.open||paused?0:Math.max(0,Math.min(1,-space.getBoundingClientRect().top/space.clientHeight))
 s.anim.leave=leave
 const view=camera.update(dt,s.speed*s.g.rate,leave,Math.max(0,1-intro/2.8),Math.sin(Math.PI*blend))
 plot.render(s,view)
 fallback.style.visibility='hidden'
 const display=s.stage<4?steps[s.stage].lastChild.textContent:s.split?'Exploded':s.g.modes[s.mode]
 const stat=s.U+' × '+s.V+'  ·  '+s.mesh.count.toLocaleString('en')+' vertices  ·  '+display
 if($('.labStat').textContent!==stat)$('.labStat').textContent=stat
 if(flap&&!paused&&!lab.open){
 const subject=['Mathematics','Computing','Physics'][Math.floor(clock/5.5)%3]
 if(flap.textContent!==subject){flap.textContent=subject;flap.animate?.([{transform:'rotateX(-75deg)',opacity:.4},{transform:'rotateX(0deg)',opacity:1}],{duration:210})}
 }
 if(!paused)request()
}
shape.onchange=()=>{
 intro=3;transition=paused?null:state.mesh;blend=transition?0:1
 modeMix=1;separation=0;phase=4
 state.g=registry[shape.selectedIndex];setup();camera.aim(state.g)
 if(!paused)for(const el of [$('.formula'),$('.labRight h3')])el.animate?.([{opacity:.1,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:540,easing:'ease-out'})
}
renderer.onchange=()=>{finishEntrance();fromMode=state.mode;modeMix=0;state.mode=renderer.selectedIndex;state.split=0;writeRange("split",0);setStage(4)}
function writeRange(key,n){
 const {input,out}=inputMap.get(key);input.value=n;out.textContent=input.value
}
steps.forEach((b,i)=>b.onclick=()=>{finishEntrance();setStage(i)})
$('[data-defaults]').onclick=setup
$('[data-home]').onclick=()=>camera.reset(state.g)
$('[data-plus]').onclick=()=>camera.magnify(1.14)
$('[data-minus]').onclick=()=>camera.magnify(1/1.14)
$('[data-turn]').onclick=()=>camera.orbit(0,.28)
$('[data-assemble]').onclick=()=>{
 const {input}=inputMap.get('split');input.value=state.split?0:1;input.oninput()
}
open.hidden=false
open.onclick=()=>{
 finishEntrance();
 hasExplored=true;storedScroll=scrollY;lab.showModal();document.body.style.overflow='hidden'
 $('.labMount').append(figure);visible=true;lab.scrollTop=0;$('.labGrid').scrollTop=0;shape.focus({preventScroll:true});resize()
}
$('[data-leave]').onclick=()=>lab.close()
lab.onclose=()=>{
 marker.after(figure);document.body.style.overflow='';open.focus({preventScroll:true})
 scrollTo({top:storedScroll,behavior:'instant'});resize()
}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()}).observe(space)
document.addEventListener('visibilitychange',request)
window.addEventListener('pageshow',request)
setup();camera.reset(state.g);sync()
}

