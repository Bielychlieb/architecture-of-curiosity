(()=>{
'use strict'
const root=document.querySelector('.universe'), get=s=>root.querySelector(s)
const stage=get('.uSpace'),canvas=get('canvas'),ctx=canvas.getContext('2d'),name=get('strong')
if(!ctx||!window.IntersectionObserver||!window.ResizeObserver)return
const labels=[...root.querySelectorAll('.uLabel')],articles=[...root.querySelectorAll('article')]
const overview=get('.uOverview'),pause=get('.uPause'),back=get('.uReturn')
const {sin,cos,PI,hypot}=Math,tau=2*PI,colors=['#a8efd0','#ebce98','#c1d8e2']
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(x,y,u)=>x+(y-x)*u
function ease(t){t=clamp(t);return t*t*(3-2*t)}
const annotation=document.createElement('span')
annotation.className='uAnnotation';stage.append(annotation)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false,visible=false,frame=0,last=0,t=0,age=0,w,h,r,selected=-1,hover=-1,quality=1
let mouse=[0,0],camera=[0,0],pointer=null,centers=[],exit=0,transfer=null
const phases=[3.85,5.95,1.54],periods=[42,50,61],focus=[0,0,0],heat=[0,0,0]
const still=()=>paused||reduced.matches||document.documentElement.classList.contains('paused')
function path(points,color,width=1,fill=false){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
}
function dot(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()
}
function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,g)
}
function ball(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.34,y-r*.46,0,x,y,r)
 for(const [n,v] of [[0,'#fffbea'],[.24,c],[.72,'#36514c'],[.94,'#152620'],[1,c]])g.addColorStop(n,v)
 dot(x,y,r,g)
}
function rotate([x,y,z],a,b){
 const u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a)
 return [u,y*cos(b)-v*sin(b),y*sin(b)+v*cos(b)]
}
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function mesh(point,rows,cols,color){
 const strips=[]
 for(let j=0;j<rows;j++){
 const ring=sample(cols,u=>point(u*tau,j*tau/rows))
 const next=sample(cols,u=>point(u*tau,(j+1)*tau/rows))
 for(let k=0;k<cols;k++)strips.push([ring[k],ring[k+1],next[k+1],next[k]])
 }
 strips.sort((a,b)=>a[0][2]-b[0][2])
 for(const face of strips){
 path(face,'#12332c',1,true)
 path([...face,face[0]],color+(face[0][2]>0?'b5':'60'),.68)
 }
}
function nucleus(){
 const pulse=.5+.5*sin(t*1.7)
 glow(0,0,90+8*pulse,'#5ee9b238')
 dot(0,0,47,'#10271ff5')
 for(let shell=0;shell<2;shell++){
 const radius=shell?47:30
 for(let j=0;j<9;j++){
 const line=sample(24,u=>{
 const a=tau*u,b=j*PI/9
 return rotate([radius*cos(a)*cos(b),radius*sin(a),radius*cos(a)*sin(b)],t*.16*(shell?1:-2),.67)
 })
 path(line,shell?'#97dfba62':'#e4ce8a55',.8)
 for(let k=1;k<24;k+=3)if(line[k][2]>0)dot(...line[k].slice(0,2),1.4,'#c2efd1')
 }
 }
 glow(0,0,35+8*pulse,'#91ffcd82')
 for(let i=0;i<17;i++)dot(57*cos(i*2.4+t*.25),55*sin(i*2.4+t*.25),i%3===0?1.4:.7,'#b6e7ca')
}
function maths(){
 const thick=11+4*sin(t*.85)
 if(heat[0]>.05){
 for(let j=-3;j<=3;j++)for(const s of [-1,1])path([[-50,10+j*5-s*15],[50,10+j*5+s*15]],'#9be5bd47',.65)
 }
 mesh((u,v)=>{
 const radius=30+thick*cos(v)+4*sin(3*u+t*.7)
 return rotate([radius*cos(u),radius*sin(u),thick*sin(v)+7*cos(3*u+t*.7)],.65+.34*sin(t*.5),.52+t*.15)
 },quality===1?12:8,quality===1?30:22,colors[0])
}
function field(){
 const a=.32*sin(t*.36)+focus[1]*(sin(t*.29)*1.1+camera[0]*1.6)
 const grid=(x,z)=>{
 const d=hypot(x,z)
 return rotate([x,-6+(30+4*sin(t*1.6))*Math.exp(-d*d/490)+heat[1]*2*sin(d*.24-t*3),z],a,-.48)
 }
 for(const side of [-1,1]){
 if(side===1){glow(0,-12,32,'#ffcf8259');ball(0,-12,16,colors[1])}
 for(let i=-5;i<=5;i++)for(let j=0;j<2;j++){
 const line=sample(26,u=>j?grid(i*8,u*80-40):grid(u*80-40,i*8))
 path(line.filter(p=>p[2]*side>=0),heat[1]>.2?'#ffdfa8cf':'#ffdfa898',.85)
 }
 }
}
function arm(){
 // Two equal links reach a wrist target using the cosine rule.
 const u=(t%10)/10,turn=ease(u/.17)-ease((u-.82)/.18)
 const reach=ease((u-.16)/.22)-ease((u-.72)/.12)
 const lift=ease((u-.45)/.13)-ease((u-.60)/.10)
 const grip=ease((u-.38)/.07)-ease((u-.70)/.04)
 const yaw=-.12+.82*(1-turn),dx=28+23*reach,dy=-39+22*reach-27*lift
 const angle=Math.atan2(dy,dx)-Math.acos(hypot(dx,dy)/72)
 const project=(x,y,z=0)=>{const p=rotate([x,y,z],yaw,-.24);return [p[0]-24,p[1]+18]}
 const base=project(0,0),joint=project(36*cos(angle),36*sin(angle)),wrist=project(dx,dy)
 const [bx,by]=base
 for(const y of [7,4])path(sample(36,q=>[bx+24+47*cos(tau*q),by+y+9*sin(tau*q)]),y===7?'#49605f':'#203832',1,true)
 path(sample(36,q=>[bx+24+47*cos(tau*q),by+4+9*sin(tau*q)]),'#abc5b8a0')
 for(let layer=0;layer<6;layer++){
 path(sample(24,q=>[bx+11*cos(q*tau),by+layer+3*sin(q*tau)]),layer===5?'#516864':'#78958e',1,true)
 }
 path([base,project(12,0)],'#baffd5',2)
 path(sample(24,q=>project(28+23*q,-39+22*q-9*sin(PI*q))),'#bbebcda6',1)
 const block=project(51,-5-27*lift),[x,y]=block
 path([[x-6,y-5],[x+6,y-5],[x+6,y+6],[x-6,y+6]],'#d7ac6d',1,true)
 path([[x-6,y-5],[x-2,y-9],[x+9,y-9],[x+6,y-5]],'#f5dca0',1,true)
 path([[x+6,y-5],[x+9,y-9],[x+9,y+2],[x+6,y+6]],'#91683c',1,true)
 ctx.lineCap='round'
 for(const line of [[base,joint],[joint,wrist]]){
 path(line,'#273d40',14);path(line,'#a3b7bc',10);path(line,'#405756',5);path(line,'#e2ede5',1)
 }
 for(const [x,y] of [base,joint,wrist]){
 ball(x,y,7,colors[2]);dot(x,y,4,'#183433');dot(x,y,2,'#baffd5')
 if(heat[2]>.3)glow(x,y,12,'#94ffcf88')
 }
 for(const sign of [-1,1]){
 const g=sign*(12-5*grip)
 path([wrist,project(dx+g,dy+4),project(dx+g,dy+15)],'#d1dfdb',3)
 }
}


// Each orbit is a tilted ellipse in world space, viewed through one camera.
const stars=Array.from({length:112},(_,i)=>[Math.random(),Math.random(),i%3+1])
function orbit(i,a){
 const b=[.46,-.65,.58][i],s=sin(a),c=cos(a),rho=[.94,.91,.87][i]
 const x=rho*c,y=s*cos(b)+c*[.08,-.12,.15][i],z=s*sin(b)+.12*c
 const [X,Y,Z]=rotate([x,y,z],camera[0]*.1+(1-ease(age/2.5))*.23,camera[1]*.12)
 const scale=4/(4-Z),approach=.87+.13*ease(age/2.45)
 return [w/2+X*(w/2-r*1.57)*scale*approach,h/2+Y*(h/2-r*1.77)*scale*approach,Z,scale]
}
function advance(dt){
 // Couple the phases only when neighbours approach one another.
 const speed=periods.map(p=>tau/p)
 for(let i=0;i<3;i++){
 const j=(i+1)%3,gap=(phases[j]-phases[i]+tau)%tau
 const adjust=Math.max(0,1.89-gap)*.22
 speed[i]-=adjust;speed[j]+=adjust
 }
 phases.forEach((a,i)=>phases[i]=(a+speed[i]*dt*(selected>=0?.09:hover>=0?.12:1))%tau)
}
const relations=[
 ['Curve → wave','A sine curve becomes a travelling wave when its phase changes with time.'],
 ['Force → motion','An arm lifting a load needs more joint torque when the load is farther from the pivot.'],
 ['Coordinates → control','Geometry turns a target position into angles for a robot’s joints.']
]
const tips=[
 ['01 / Parametric surface','Change a radius and the entire surface changes. Explore a different way to describe curves with Taylor polynomials.'],
 ['02 / Gravity · conceptual','The curved grid suggests how mass affects space. Explore how another model connects local rules with collective behaviour.'],
 ['03 / Joint angles','Each link turns about a joint. Explore how our workshop team guided a gripper using a camera.']
]
function describe(info){
 if(get('.uOverview span').textContent===info[0])return
 get('.uOverview span').textContent=info[0];get('.uOverview p').textContent=info[1]
}
function connections(points){
 const active=Math.floor(t/8)%3
 if(selected<0)describe(hover<0?relations[active]:tips[hover])
 points.forEach(([x,y],i)=>{
 const [X,Y]=points[(i+1)%3],dx=X-x,dy=Y-y,d=hypot(dx,dy)||1
 const on=i===active||hover===i
 const curve=u=>{
 const bend=sin(PI*u)*(20+(i===0?9*sin(tau*3*u-t*2):i===1?-35:0))
 return [x+dx*u-dy*bend/d,y+dy*u+dx*bend/d]
 }
 const line=sample(40,curve)
 path(line,on?'#c1e9cc85':'#aacfbf35',on?1.2:.8)
 if(i===2)for(let j=4;j<40;j+=4)dot(...line[j],1.6,colors[0])
 if(on){
 const u=.12+.76*((t%4)/4),p=curve(u)
 glow(...p,12,'#ffe3a872');dot(...p,2.3,'#ffebc5')
 if(i===1){
 const [a,b]=curve(u-.05),angle=Math.atan2(p[1]-b,p[0]-a)
 for(const sign of [-1,1])path([p,[p[0]-9*cos(angle+sign*.5),p[1]-9*sin(angle+sign*.5)]],colors[1],2)
 }
 }
 })
}
function particles(from,to,u,count){
 for(let i=0;i<count;i++){
 const v=ease(u*1.4-i/count*.4),a=i*2.4+t
 const spread=sin(v*PI)*18+8
 dot(mix(from[0],to[0],v)+cos(a)*spread,mix(from[1],to[1],v)+sin(a)*spread,1+i%3*.36,colors[i%3])
 }
}
function atmosphere(){
 for(let i=0;i<(w<440?55:110)*quality;i++){
 const [x,y,z]=stars[i],X=x*w+camera[0]*z*4,Y=y*h+camera[1]*z*4
 dot(X,Y,z*.38,z===3?'#e4efcc88':'#c7e4d853')
 if(age<.94&&i%2===0){
 const u=ease(age/.94)
 dot(mix(X,w/2+44*cos(i*2.4),u),mix(Y,h/2+44*sin(i*2.4),u),1.2,'#bae9ce')
 }
 }
 for(let i=-6;i<=6;i++)path([[w*.5+i*w*.04,h*.68],[w*.5+i*w*.21,h]],'#92dcbc0c')
 for(let i=1;i<=8;i++){const y=h*(.68+.32*(i/8)**2);path([[0,y],[w,y]],'#92dcbc0e')}
}
function placeLabel(el,x,y){
 el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
}
let sizes=[],anchors=[]
function layout(points){
 const boxes=[]
 const active=focus.reduce((a,b)=>a+b,0)
 const nameY=mix(h/2,h*.1,active)
 placeLabel(name,w/2,nameY)
 points.forEach(([x,y,z,k],i)=>{
 const [width,height]=sizes[i],u=focus[i]
 let best=Infinity,bx,by
 for(const sign of [1,-1])for(const offset of [0,-.56,.56,-1,1]){
 const a=clamp(x+offset*width,width/2+6,w-width/2-6)
 const b=clamp(y+sign*(r*k+height/2+5),height/2+6,h-height/2-6)
 let cost=10*Math.abs(offset)+(sign<0?4:0)
 for(const [X,Y,W,H] of [...boxes,[w/2,nameY,106,23]]){
 if(Math.abs(a-X)<(width+W)/2+4&&Math.abs(b-Y)<(height+H)/2+4)cost+=1000
 }
 for(const [X,Y,,scale] of points){
 if(Math.abs(a-X)<width/2+scale*r*.72&&Math.abs(b-Y)<height/2+scale*r*.72)cost+=150
 }
 if(cost<best){best=cost;bx=a;by=b}
 }
 const gap=(w-sizes.reduce((sum,[width])=>sum+width,0))/4
 const fixed=gap*(i+1)+sizes.slice(0,i).reduce((sum,[width])=>sum+width,0)+width/2
 bx=mix(bx,clamp(fixed,width/2+4,w-width/2-4),active)
 by=mix(by,h-30,active)
 if(pointer&&!still()){
 const dx=pointer[0]-bx,dy=pointer[1]-by,m=Math.max(0,1-hypot(dx,dy)/76)*.17
 bx+=dx*m;by+=dy*m
 }
 const old=anchors[i]||[bx,by],f=still()?1:.28
 if(pointer&&hover===i&&active<.01&&Math.abs(pointer[0]-old[0])<width/2&&Math.abs(pointer[1]-old[1])<height/2){bx=old[0];by=old[1]}
 const ax=mix(old[0],bx,f),ay=mix(old[1],by,f)
 anchors[i]=[ax,ay];boxes.push([bx,by,width,height])
 if(active<.5||u>.5)path([[x,y],[ax,ay]],heat[i]>.1?colors[i]:'#aedec661')
 placeLabel(labels[i],ax,ay)
 })
}
function draw(){
 ctx.clearRect(0,0,w,h)
 atmosphere()
 const active=focus.reduce((a,b)=>a+b,0),intro=ease(age/2.5)
 const points=phases.map((a,i)=>{
 const [x,y,z,k]=orbit(i,a),u=focus[i]
 const other=active-u
 return [mix(mix(x,w*(i+.5)/3,exit),w/2,u),mix(mix(y,h*.68,exit),h*.47,u),z+u*3,
 (k*(1+.1*heat[i])*(1-other*.42)*(1-u)+u*Math.min(2.35,h/r*.26,w/r*.36))*(1-.25*exit)]
 })
 centers=points
 ctx.save()
 ctx.globalAlpha=(.22+.78*intro)*(1-active*.75)
 for(let i=0;i<3;i++){
 const line=sample(84,u=>{
 const [x,y]=orbit(i,u*tau)
 return [x,mix(y,h*.68+sin(u*tau)*h*.055,exit)]
 })
 path(line,colors[i]+'48',.85)
 }
 ctx.globalAlpha=ease((age-1.48)/.88)*(1-active*.82)
 connections(points);ctx.restore()
 layout(points)
 const core=[w/2,h/2,0,1]
 ;[...points,core].map((p,i)=>[...p,i]).sort((a,b)=>a[2]-b[2]).forEach(([x,y,z,k,i])=>{
 const center=i===3,form=center?ease((age-.18)/.8):ease((age-.85-.22*i)/.8)
 if(!center&&form<1&&age>.67)particles(core,[x,y],(age-.68-i*.22)/.78,21)
 if(form<=0)return
 ctx.save();ctx.translate(x,y)
 const scale=r/48*k*(.24+.76*form)
 ctx.scale(scale,scale)
 ctx.globalAlpha=center?form*(1-active*.88):form*clamp(.86+z*.19+heat[i]*.24)*(1-(active-focus[i])*.84)
 if(!center)glow(0,0,70,colors[i]+'29')
 ;[maths,field,arm,nucleus][i]()
 ctx.restore()
 })
 name.style.opacity=ease((age-.38)/.6)
 if(transfer){
 const u=(t-transfer.time)/.85
 if(u>=1)transfer=null
 else particles(transfer.from,points[transfer.to],u,32)
 }
 if(exit>0)glow(w/2,h/2,100,'#9ee6c1'+Math.round(exit*76).toString(16).padStart(2,'0'))
}


let slow=0
function schedule(){
 if(visible&&!frame)frame=requestAnimationFrame(render)
}
function render(now){
 frame=0
 if(!visible||!sizes.length)return
 const stop=still(),dt=stop?0:Math.min(.05,(now-last)/1000)
 slow=dt>.036?slow+1:Math.max(0,slow-1)
 if(slow>16)quality=.65
 last=now
 if(stop){age=3;transfer=null;exit=0}
 else{age+=dt;t+=dt;advance(dt*ease((age-1.32)/1.1))}
 const smooth=stop?1:1-Math.exp(-dt*6)
 focus.forEach((v,i)=>{
 focus[i]=mix(v,Number(i===selected),smooth)
 heat[i]=mix(heat[i],Number(i===hover),smooth)
 })
 camera=camera.map((v,i)=>mix(v,stop?0:mouse[i],smooth))
 draw()
 if(!stop)schedule()
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight
 if(!w||!h)return
 const ratio=Math.min(devicePixelRatio||1,w<440?1.5:2)
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 ctx.setTransform(ratio,0,0,ratio,0,0)
 r=Math.min(w*.099,h*.108,55)
 sizes=labels.map(b=>[b.offsetWidth,b.offsetHeight]);anchors=[]
 schedule()
}
function highlight(i){
 if(i===hover)return
 hover=i;labels.forEach((b,j)=>b.classList.toggle('hot',i===j));schedule()
}
function open(i){
 if(i===selected)i=-1
 if(i>=0&&selected>=0&&!still())transfer={time:t,from:centers[selected],to:i}
 selected=i;age=3;exit=0;pointer=null
 annotation.textContent=['01  /  Deformed torus','02  /  Gravity · conceptual','03  /  Two-link arm'][i]||''
 overview.hidden=i>=0;back.hidden=i<0
 articles.forEach((a,j)=>{
 a.hidden=i!==j;labels[j].setAttribute('aria-expanded',String(i===j))
 if(i===j&&!still()&&a.animate){
 const box=labels[j].getBoundingClientRect(),title=a.querySelector('h3'),target=title.getBoundingClientRect()
 title.animate([{transformOrigin:'left center',transform:'translate('+(box.left-target.left)+'px,'+(box.top-target.top)+'px) scale(.55)',opacity:0},{transform:'none',opacity:1}],{duration:540,easing:'ease-out'})
 }
 })
 schedule()
}
function close(){
 const i=selected
 if(i<0)return
 open(-1);labels[i].focus({preventScroll:true})
}
labels.forEach((b,i)=>{
 b.onclick=()=>open(i)
 b.onpointerenter=b.onfocus=()=>highlight(i)
 b.onpointerleave=b.onblur=()=>highlight(-1)
})
back.onclick=close
root.onkeydown=e=>{if(e.key==='Escape')close()}
function hit(e){
 const rect=canvas.getBoundingClientRect()
 const hits=centers.map(([x,y,z,k],i)=>({i,z,d:hypot(x-e.clientX+rect.left,y-e.clientY+rect.top)-r*k}))
 return hits.filter(p=>p.d<9).sort((a,b)=>b.z-a.z)[0]?.i??-1
}
stage.onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 const b=stage.getBoundingClientRect()
 pointer=[e.clientX-b.left,e.clientY-b.top];mouse=[pointer[0]*2/w-1,pointer[1]*2/h-1]
 if(e.target===canvas){
 const i=hit(e);highlight(i);canvas.style.cursor=i<0?'':'pointer'
 }
}
stage.onpointerleave=()=>{pointer=null;mouse=[0,0];highlight(-1)}
canvas.onclick=e=>{const i=hit(e);if(i>=0)open(i)}
function sync(){
 pause.hidden=reduced.matches||document.documentElement.classList.contains('paused')
 pause.textContent=paused?'Resume':'Pause'
 pause.setAttribute('aria-label',pause.textContent+' constellation motion')
 schedule()
}
pause.onclick=()=>{paused=!paused;sync()}
reduced.addEventListener('change',sync)
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
function scroll(){
 if(!visible||still()||selected>=0){exit=0;return}
 exit=ease(-stage.getBoundingClientRect().top/h*1.6)
}
addEventListener('scroll',scroll,{passive:true})
stage.hidden=false;articles.forEach(a=>a.hidden=true);overview.hidden=false
let ready=false
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 if(!visible){cancelAnimationFrame(frame);frame=0;return}
 if(!ready){
 ready=true
 new ResizeObserver(resize).observe(stage)
 resize();sync()
 }
 last=performance.now();scroll();schedule()
}).observe(root)
})();
