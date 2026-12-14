(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const vault=$('.vault'),cards=all('.relic'),rows=all('.record'),lens=$('#lens'),hOrbit=$('.hOrbit')
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const still=()=>!Element.prototype.animate||motion.matches||document.documentElement.classList.contains('paused')
let ids=rows.map((_,i)=>i),goal=0,pos=0,v=0,time=0,last=0,frame=0,slow=0,visible=false,drag=null
let mx=0,my=0,x=0,y=0
const wrap=(n,l=ids.length)=>((n%l)+l)%l
function caption(box,k){
 const r=rows[ids[wrap(k)]],top=document.createElement('small'),title=document.createElement('h3')
 top.textContent=String(wrap(k)+1).padStart(2,'0')+' / '+ids.length+'　'+r.querySelector('small').textContent
 title.textContent=r.querySelector('h4').textContent
 box.replaceChildren(top,title,r.querySelector('b').cloneNode(true),'  ·  ',r.querySelector('span').cloneNode(true))
 if(!still())box.animate([{clipPath:'inset(0 0 70% 0)',opacity:.55},{clipPath:'inset(0)',opacity:1}],{duration:350,easing:'ease-out'})
}
function select(k){
 goal=k
 caption($('.immersive .caption'),goal)
 cards.forEach((c,i)=>c.tabIndex=i===ids[wrap(goal)]?0:-1)
 all('.immersive .hdesk button').forEach(b=>b.disabled=ids.length===1)
 if(still()){pos=goal;v=0}
 draw()
 schedule()
}
function draw(){
 const w=vault.clientWidth,mobile=w<680,limit=mobile||w<910||vault.classList.contains('economy')?1.52:2.54
 ids.forEach((id,i)=>{
  const c=cards[id],d=wrap(i-pos+ids.length/2)-ids.length/2,a=Math.abs(d)
  if(c.hidden!==(a>=limit))c.hidden=a>=limit
  if(c.hidden)return
  const near=Math.exp(-a*a*3),phase=time*(.72+id%5*.1)+id*2.7
  const theta=d*.72,z=-(1-Math.cos(theta))*1230,scale=1+near*.04
  const dx=w*(mobile?.94:.58+.34*Math.max(0,a-1))*Math.sin(theta)
  const sway=still()?0:Math.sin(phase)*(10-6*near)
  c.style.transform=`translate3d(${dx+sway*.4+x*(4+near*6)}px,${sway+y*5-52*Math.max(0,a-1)}px,${z+sway}px) rotateY(${-Math.sin(theta)*46+x*near*6+sway*.35}deg) rotateX(${-y*near*4+sway*.16}deg) scale(${scale})`
  c.style.zIndex=100-Math.round(a*30)
  c.style.opacity=Math.min(1,(limit-a)*2)
  c.style.filter='brightness('+(.53+.47*near+.19*Math.max(0,1-a/2)*(1-near))+')'
 })
 vault.style.setProperty('--light',50+Math.sin((goal-pos)*.72)*32+x*3+'%')
}
function schedule(){if(visible&&!frame&&!lens.open&&!still())frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0
 if(!visible||lens.open||still())return
 slow=last&&now-last>32&&now-last<150?slow+1:Math.max(0,slow-.25)
 if(slow>24)vault.classList.add('economy')
 const dt=Math.min(.035,(now-last)/1000);last=now
 if(!drag){v+=((goal-pos)*210-27*v)*dt;pos+=v*dt;if(Math.abs(goal-pos)+Math.abs(v)<.001){pos=goal;v=0}}
 time+=dt;x+=(mx-x)*dt*6;y+=(my-y)*dt*6
 draw();schedule()
}
$('.immersive').hidden=false
select(0)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(vault)
new ResizeObserver(draw).observe(vault)
new MutationObserver(()=>{if(still()){pos=goal;v=x=y=0;vault.style.transform='';draw()}else schedule()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
$('.immersive .hBack').onclick=()=>select(goal-1)
$('.immersive .forward').onclick=()=>select(goal+1)
$('.immersive').onkeydown=e=>{
 if(!vault.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.target.matches('.relic'))vault.focus({preventScroll:true});select(goal+(e.key==='ArrowRight'?1:-1))}
}

let suppress=false
vault.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 suppress=false
 if(e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId)
 drag={start:e.clientX,last:e.clientX,t:e.timeStamp,speed:0,p:pos};v=0
}
vault.onpointermove=e=>{
 if(!drag){
  if(e.pointerType==='mouse'){const r=vault.getBoundingClientRect();mx=2*(e.clientX-r.left)/r.width-1;my=2*(e.clientY-r.top)/r.height-1}
  return
 }
 if(!e.isPrimary||ids.length<2)return
 const dx=drag.start-e.clientX,unit=Math.min(360,vault.clientWidth*.52)
 if(!suppress&&Math.abs(dx)<7)return
 suppress=true;vault.setPointerCapture(e.pointerId)
 drag.speed=(drag.last-e.clientX)/unit/Math.max(8,e.timeStamp-drag.t);drag.last=e.clientX;drag.t=e.timeStamp
 if(!still())pos=drag.p+dx/unit
}
function release(e){
 if(!drag)return
 const d=drag;drag=null
 if(suppress){
 const inertia=e.timeStamp-d.t<95?Math.max(-.85,Math.min(.85,d.speed*120)):0
 select(still()?goal+Math.sign(d.start-d.last):Math.round(pos+inertia))
 }
}
vault.onpointerup=release
vault.onpointerleave=()=>{mx=my=0}
vault.onpointercancel=()=>{drag=null;select(goal)}
cards.forEach((c,i)=>c.onclick=e=>{
 if(suppress&&e.detail)return
 const d=wrap(ids.indexOf(i)-goal+Math.floor(ids.length/2))-Math.floor(ids.length/2)
 if(d){vault.focus({preventScroll:true});select(goal+d)}
 else inspect(c)
})
const pan=$('.pan'),photo=$('.pan img'),control=a=>lens.querySelector('[data-act="'+a+'"]')
let opened,flight,sourceRect,current,origin,focusBefore,scrollBefore,zoom=1,px=0,py=0,grab,closing=false
function fit(){
 const preview=rows[ids[current]]?.querySelector('img')
 const r=preview?.naturalWidth/preview?.naturalHeight||photo.naturalWidth/photo.naturalHeight||1
 const w=Math.min(pan.clientWidth,pan.clientHeight*r)
 photo.style.width=w+'px';photo.style.height=w/r+'px'
 const bound=(p,max)=>Math.sign(p)*Math.min(Math.abs(p),Math.max(0,max/2))
 px=bound(px,w*zoom-pan.clientWidth);py=bound(py,w/r*zoom-pan.clientHeight)
 photo.style.transform=`translate(${px}px,${py}px) scale(${zoom})`
 pan.style.cursor=zoom>1?'grab':'zoom-in'
 control('reset').textContent=zoom===1?'Reset':Math.round(zoom*100)+'%'
}
new ResizeObserver(fit).observe(pan)
function reset(){zoom=1;px=py=0;fit()}
function magnify(n){zoom=Math.max(1,Math.min(6,zoom+n));fit()}
control('reset').onclick=reset
control('plus').onclick=()=>magnify(.5)
control('minus').onclick=()=>magnify(-.5)
pan.onpointerdown=e=>{if(e.isPrimary){grab=[e.clientX-px,e.clientY-py,e.clientX,e.clientY];pan.setPointerCapture(e.pointerId)}}
pan.onpointermove=e=>{if(e.isPrimary&&grab&&zoom>1){px=e.clientX-grab[0];py=e.clientY-grab[1];fit()}}
pan.onpointercancel=()=>grab=null
pan.onpointerup=e=>{
 if(!grab)return
 const dx=e.clientX-grab[2],dy=e.clientY-grab[3];grab=null
 if(zoom===1&&Math.abs(dx)>45)show(current-Math.sign(dx))
 else if(Math.hypot(dx,dy)<6)magnify(zoom===1?1:-.5)
}
control('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await lens.requestFullscreen()}
 catch{lens.classList.toggle('expanded')}
}
function show(k){
 if(closing)return
 flight?.cancel()
 current=wrap(k)
 const row=rows[ids[current]]
 caption($('#lens .caption'),current)
 const story=$('#lens .story'),id=row.id.slice(6)
 const link=row.dataset.discipline==='Football'?['season-'+id,'Football season']:id==='piano'?['piano','Piano practice']:row.dataset.discipline==='Mathematics'?['profile','Mathematical interests']:['projects','Technical projects']
 story.href='#'+link[0];story.textContent=link[1]+' ↗'
 story.onclick=async e=>{e.preventDefault();await close();location.hash=link[0];document.getElementById(link[0])?.scrollIntoView()}

 photo.alt=row.querySelector('img').alt
 photo.src=row.querySelector('img').src
 reset()
 const full=new Image()
 full.onload=()=>{if(lens.open&&rows[ids[current]]===row)photo.src=full.src}
 full.src=row.href
}
photo.onload=fit
function fly(reverse){
 if(still())return
 const a=sourceRect,b=photo.getBoundingClientRect()
 const start={transform:`translate(${a.left-b.left+(a.width-b.width)/2}px,${a.top-b.top+(a.height-b.height)/2}px) perspective(950px) rotateY(-5deg) scale(${a.width/b.width},${a.height/b.height})`,boxShadow:'0 0 0 6px #aaa38e'}
 const end={transform:'none'}
 pan.style.overflow='visible'
 flight=photo.animate(reverse?[end,start]:[start,end],{duration:reverse?380:570,easing:'cubic-bezier(.22,.75,.24,1)'})
 const anim=flight
 return anim.finished.catch(()=>{}).finally(()=>{if(flight===anim)pan.style.overflow=''})
}
let originalIds
function inspect(el,index,scope){
 if(scope){originalIds=ids;ids=scope;all('#lens .hdesk button').forEach(b=>b.disabled=ids.length===1)}

 focusBefore=el;scrollBefore=scrollY
 origin=index!==undefined||el.matches('.record')?el.querySelector('img'):cards[ids[wrap(goal)]].querySelector('img')
 if(index===undefined&&!origin.closest('.record')){pos=goal;v=0;draw()}
 sourceRect=origin.getBoundingClientRect()
 if(index!==undefined||origin.closest('.record')){
 const r=origin.naturalWidth/origin.naturalHeight||1,w=Math.min(sourceRect.width,sourceRect.height*r)
 sourceRect={left:sourceRect.left+(sourceRect.width-w)/2,top:sourceRect.top+(sourceRect.height-w/r)/2,width:w,height:w/r}
 }
 lens.showModal();document.body.style.overflow='hidden'
 show(index!==undefined?ids.indexOf(index):el.matches('.record')?ids.indexOf(rows.indexOf(el)):goal)
 opened=current;origin.style.visibility='hidden';vault.classList.add('viewing')
 control('close').focus({preventScroll:true})
 fly(false)
}
async function close(){
 if(closing)return
 flight?.cancel();closing=true
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
 lens.classList.remove('expanded')
 reset();vault.classList.remove('viewing')
 lens.classList.add('leaving')
 if(current!==opened&&!still()){
 await photo.animate([{opacity:1},{opacity:0}],130).finished
 current=opened;photo.src=origin.src;photo.alt=origin.alt;caption($('#lens .caption'),opened);fit()
 }
 await fly(true)
 origin.style.visibility=''
 lens.close();lens.classList.remove('leaving');document.body.style.overflow=''
 focusBefore.focus({preventScroll:true});scrollTo({top:scrollBefore,behavior:'instant'})
 if(originalIds){ids=originalIds;originalIds=null;all('#lens .hdesk button').forEach(b=>b.disabled=ids.length===1)}
 closing=false;schedule()
}
lens.oncancel=e=>{e.preventDefault();close()}
control('close').onclick=close
$('#lens .hBack').onclick=()=>show(current-1)
$('#lens .forward').onclick=()=>show(current+1)
lens.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}}
$('.inspect').onclick=e=>inspect(e.currentTarget)
rows.forEach(r=>r.onclick=e=>{e.preventDefault();inspect(r)})

const dust=$('.dust')
for(let i=0;i<(innerWidth<750?12:36);i++){
 const dot=document.createElement('i')
 dot.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*12}s`
 dust.append(dot)
}
let started=false
const observer=new IntersectionObserver(([e])=>{
 vault.classList.toggle('lit',e.isIntersecting);scrollCamera()
 if(!e.isIntersecting||started)return
 started=true
 if(still())return
 $('#academics h2').animate([{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],850)
 vault.animate([{opacity:.08},{opacity:1}],800)
 cards.forEach((c,i)=>{
 if(c.hidden)return
 const side=i>ids.length/2?-1:1
 c.animate([{translate:side*85+'px 65px -550px',rotate:'y '+side*24+'deg',opacity:0},{translate:'0px 0px 0px',rotate:'y 0deg',opacity:1}],{duration:1050,delay:i===0?420:Math.min(i,ids.length-i)*110,fill:'backwards',easing:'cubic-bezier(.18,.78,.24,1)'})
 })
 $('.immersive .caption').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{delay:650,duration:600,fill:'backwards'})
})
observer.observe(vault)
function scrollCamera(){
 if(still()){vault.style.transform='';return}
 const r=vault.getBoundingClientRect()
 const edge=Math.max(0,Math.abs((r.top+r.height/2-innerHeight/2)/(innerHeight+r.height))*2-.48)
 vault.style.transform='translateY('+edge*20+'px) scale('+(1-.18*edge)+')'
}
addEventListener('scroll',()=>{if(visible&&!lens.open)scrollCamera()},{passive:true})

$('.hactions a').onclick=()=>$('.immersive [data-filter]').click()
all('[data-filter]').forEach(button=>button.onclick=()=>{
 if(!chart.hidden&&button.closest('#certificates'))toggleMap(false)
 const name=button.dataset.filter,old=ids[wrap(goal)]
 ids=[]
 rows.forEach((r,i)=>{
 const keep=!name||name===r.dataset.discipline
 r.hidden=!keep
 if(keep)ids.push(i)
 else if(!cards[i].hidden&&!still()){
 const a=cards[i].animate([{opacity:1},{opacity:0,translate:'0 0 -300px'}],280)
 a.onfinish=()=>{if(!ids.includes(i))cards[i].hidden=true}
 }else cards[i].hidden=true
 })
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===name))
 all('#lens .hdesk button').forEach(b=>b.disabled=ids.length===1)
 pos=Math.max(0,ids.indexOf(old));v=0;select(pos)
 if(!chart.hidden)galaxy.target(name)
 if(!still())hOrbit.animate([{scale:'.89',opacity:.4},{scale:'1',opacity:1}],460)
})
const chart=$('.starChart'),overview=$('.overview')

const galaxy=setupGalaxy({chart,rows,still,lens,inspect,filter:name=>all('.immersive [data-filter]').find(b=>b.dataset.filter===name)?.click()})
function toggleMap(scroll=true){
 const open=chart.hidden
 chart.hidden=!open;vault.hidden=open
 $('.immersive .hdesk').hidden=open;$('.inspect').hidden=open
 overview.setAttribute('aria-expanded',open)
 overview.textContent=open?'Return to exhibition':'Achievement Galaxy'
 if(open){
 galaxy.target($('.immersive [aria-pressed=true]').dataset.filter)
 $('.immersive [data-filter][aria-pressed=true]').focus({preventScroll:true})
 }else{draw();schedule()}
 if(scroll) $('.immersive').scrollIntoView({block:'start',behavior:still()?'instant':'smooth'})
}
overview.onclick=toggleMap
all('[data-proof]').forEach(el=>{
 const i=rows.findIndex(r=>r.id==='award-'+el.dataset.proof)
 if(i<0)return
 el.onclick=e=>{
 e.preventDefault()
 const scope=rows.map((r,j)=>r.dataset.discipline===rows[i].dataset.discipline?j:-1).filter(j=>j>=0)
 inspect(el,i,scope)
 }
})
all('[data-galaxy]').forEach(el=>el.onclick=e=>{
 e.preventDefault()
 if(chart.hidden)toggleMap()
 const i=rows.findIndex(r=>r.id==='award-'+el.dataset.galaxy)
 if(i>=0)galaxy.locate(i)
 $('.immersive').scrollIntoView({block:'start'})
})
})();