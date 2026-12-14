(()=>{
'use strict'
const root=document.querySelector('#pursuits'),all=s=>[...root.querySelectorAll(s)],get=s=>root.querySelector(s)
const figure=get('.installation'),main=get('.installation canvas'),chapters=all('.scene')
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const {PI,sin,cos,sqrt,min,max,hypot}=Math,tau=PI*2
const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const demo=[0,0,0,0],began=[0,0,0,0]
let paused=false,t=0,last=0,raf=0,scene=0,local=0,phase=0,step=0,quality=1
const still=()=>paused||motion.matches||document.documentElement.classList.contains('paused')
const scenes=new Map(),active=new Set()
let c,W,H,S
function line(points,color,width=1,fill=false){
 c.beginPath();for(const p of points)c.lineTo(...p)
 if(fill){c.fillStyle=color;c.fill()}else{c.lineWidth=width;c.strokeStyle=color;c.stroke()}
}
const poly=(p,color)=>line(p,color,1,true)
function oval(x,y,r,h,color){
 c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=color;c.fill()
}
function light(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(x,y,r,r,g)
}
function metal(x,y,w,h,stops){
 const grad=c.createLinearGradient(x,y,x+w,y+h)
 stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color))
 return grad
}
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function ball(x,y,r,rotation){
 c.save();c.translate(x,y)
 const g=c.createRadialGradient(-r*.36,-r*.45,1,0,0,r)
 ;['#fffef3','#f8e8c9','#c6b698','#635345'].forEach((v,i)=>g.addColorStop(i/3,v))
 oval(0,0,r,r,g);c.clip()
 const poles=[[0,0,1],[0,0,-1]]
 for(let i=0;i<10;i++)poles.push([cos(i*PI/5)*2/sqrt(5),sin(i*PI/5)*2/sqrt(5),(i%2?-1:1)/sqrt(5)])
 const vertices=poles.map(([x,y,z])=>[x*cos(rotation)+z*sin(rotation),y,z*cos(rotation)-x*sin(rotation)])
 for(const p of vertices){
 const face=vertices.filter(q=>Math.abs(q.reduce((s,v,j)=>s+v*p[j],0)-1/sqrt(5))<.01).map(q=>{
 const n=q.map((v,j)=>2*p[j]+v),d=hypot(...n)
 const a=n.map(v=>v/d*r)
 if(a[2]>0)line([a.slice(0,2),q.slice(0,2).map((v,j)=>(2*v+p[j])*r/d)],'#5a4a395a',r*.018)
 return a.slice(0,2)
 })
 if(p[2]>.01)poly(face.sort((a,b)=>Math.atan2(a[1]-p[1]*r*.90,a[0]-p[0]*r*.90)-Math.atan2(b[1]-p[1]*r*.90,b[0]-p[0]*r*.90)),'#242523')
 }
 light(-r*.35,-r*.46,r*.84,'#ffeec758')
 c.restore()
}
// Project the same field from the touchline and the tactics board.
function plane(width,height,tilt,yaw=0){
 return (u,v)=>{
 const x=(u-.5)*width,y=(v-.5)*height
 const X=x*cos(yaw)-y*sin(yaw),Y=x*sin(yaw)+y*cos(yaw)
 const perspective=1/(1-Y*sin(tilt)/900)
 return [X*perspective,Y*cos(tilt)*perspective]
 }
}
function rect(p,x,y,w,h){return [p(x,y),p(x+w,y),p(x+w,y+h),p(x,y+h),p(x,y)]}
function pitch(u,mini=false){
 const P=plane(440,285,mix(.94,.25,u),mix(-.08,.06,u))
 const grass=metal(0,-130,0,265,['#19332c','#487451','#254336'])
 const rim=rect(P,-.02,-.035,1.04,1.07)
 for(const side of [-1,1]){
 const x=side*184
 c.save();c.globalAlpha*=1-u
 light(x,-140,95,'#ffeab259')
 poly([[x-15,-140],[x+15,-140],[x+80,78],[x-132,75]],'#fff4c312')
 for(let j=0;j<12;j++)oval(x+(j%6)*5-13,-140+Math.floor(j/6)*6,2,2,'#fff6d6')
 c.restore()
 }
 poly(rim.map(([x,y])=>[x,y+8]),'#17130e')
 poly(rim,'#90795a');poly(rect(P,0,0,1,1),grass)
 for(let i=0;i<12;i+=2)poly(rect(P,i/12,0,1/12,1),'#142f2528')
 c.save()
 if(!mini&&!still()&&scene===0){c.setLineDash([1700,1700]);c.lineDashOffset=(1-ease(local*5))*1700}
 if(!mini&&quality===1){
 for(let i=1;i<=190;i++){
 const [x,y]=P((i*.61803)%1,(i*i*.33371)%1)
 c.fillStyle='#fffdd624';c.fillRect(x,y,1,1.9)
 }
 }
 const mark=p=>line(p,'#edf0cfca',1.6)
 mark(rect(P,0,0,1,1));mark([P(.5,0),P(.5,1)])
 mark(samples(56,a=>P(.5+cos(a*tau)*.087,.5+sin(a*tau)*.135)))
 for(const sign of [1,-1]){
 const edge=sign===1?0:1
 mark(rect(P,edge,.203,sign*.157,.594));mark(rect(P,edge,.365,sign*.052,.27))
 mark(rect(P,edge,.446,-sign*.017,.108))
 mark(samples(18,n=>P(edge+sign*(.105+.087*cos((n-.5)*1.84)),.5+.135*sin((n-.5)*1.84))))
 oval(...P(edge+sign*.105,.5),2,1.7,'#ede9ce')
 }
 oval(...P(.5,.5),2,1.7,'#ede9ce');c.restore()
 if(u<1){
 c.save();c.globalAlpha*=1-u
 const x=mini?0:-104*(1-ease(local*4)),y=-40+5*sin(t*1.5)
 oval(x,35,55,9,'#071a1280');ball(x,y,mini?87:51,t*.24);c.restore()
 }
 if(u<=0)return
 c.save();c.globalAlpha*=u
 const mode=mini?1:demo[1],elapsed=t-began[1]
 const progress=mode===2?clamp(step/2):still()&&mode?1:mode===1?(elapsed%5)/5:mini?.77:0
 if(!mini&&mode===2)all('.steps li').forEach((el,i)=>el.classList.toggle('playing',step===i))
 const run=ease((progress-.1)/.36),pass=ease((progress-.52)/.32)
 const start=P(.51,.68),end=P(.68,.27),from=P(.29,.44)
 const between=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f))
 const marker=(pt,red=false)=>{
 oval(pt[0],pt[1]+4,11,10,'#172421')
 oval(...pt,11,10,red?'#d08561':'#f3daac');oval(...pt,6,5,red?'#94452e':'#f9f0d4')
 }
 light(...end,60,'#ebf7a87a')
 if(mode||mini){
 c.setLineDash([5,5]);line([start,end],'#fff4b8',2);c.setLineDash([])
 line([[end[0]-12,end[1]+5],end,[end[0]+3,end[1]+13]],'#fff4b8',2)
 line([from,between(from,end,pass)],'#c5ffee',2.8)
 }
 for(const p of [[.42,.29],[.64,.56],[.82,.49]])marker(P(...p),true)
 marker(from);marker(between(start,end,run))
 const b=between(from,end,pass);ball(b[0]-11,b[1]+10,8,pass*PI)
 c.restore()
}
const notes=[0,2,4,3,1,2,4,7],ranges=[[0,7],[2,4],[4,6]]
function keys(mini=false){
 const [lo,hi]=ranges[demo[2]],index=still()?lo:lo+Math.floor((t-began[2])*1.9)%(hi-lo+1)
 const p=plane(408,200,.66,.09)
 for(let j=-2;j<=2;j++)line(samples(70,x=>[x*430-215,-110+j*8+sin(x*11+t*1.8)*14]),'#eec78780',1.1)
 c.save();c.translate(mini?0:sin(t*.28)*9,32)
 poly(rect(p,-.025,-.05,1.05,1.12),'#150f0f')
 for(let j=0;j<8;j++){
 const active=j===notes[index],off=active?8:0
 const face=rect(p,j/8,0,.122,1).map(([x,y])=>[x,y+off])
 poly(face.map(([x,y])=>[x,y+16]),'#9e805c')
 poly(face,metal(0,-70,0,164,active?['#9b6933','#ffcc70','#fff4b9']:['#a68a6b','#faf3e0','#dfcdaa','#fff5dc']))
 }
 for(const j of [1,2,4,5,6]){
 const face=rect(p,j/8-.038,0,.076,.62)
 poly(face,'#050604');poly(face.map(([x,y])=>[x,y-16]),metal(-2,-52,7,96,['#110d0a','#594840','#1a1411']))
 }
 c.restore()
 if(!mini)all('.phrase span').forEach((el,i)=>{el.classList.toggle('playing',i===index);el.classList.toggle('out',i<lo||i>hi)})
}

function piece(kind,x,y,s,dark=false,wire=0){
 c.save();c.translate(x,y);c.scale(s,s)
 const grad=metal(-17,0,32,4,dark?['#231617','#956849','#382523','#140f0e','#795239']:['#97764e','#fff6d8','#ddbf8e','#fff2ce','#a3865e'])
 const rim=dark?'#b58f62':'#fff0c3'
 oval(5,1,21,7,'#09070475')
 const shape=[[0,0],[14,0],[17,-3],[16,-8],[12,-10],[13,-13],[9,-15],[6,-29],[10,-31],[8,-34]]
 const body=[...shape,...shape.slice().reverse().map(([x,y])=>[-x,y])]
 poly(body,grad)
 for(const [r,b] of [[16,-6],[13,-12],[10,-31]])oval(0,b,r,2,grad)
 if(kind==='N'){
 const head=[[-13,-13],[-10,-23],[-2,-34],[-12,-31],[-18,-33],[-19,-39],[-9,-50],[-6,-62],[0,-56],[8,-60],[8,-54],[15,-43],[16,-27],[12,-13],[-13,-13]]
 for(let j=3;j>=0;j--)poly(head.map(([x,y])=>[x+j,y]),j?'#6a4a34':grad)
 line(head,rim,.6)
 for(let i=0;i<5;i++)line([[8+i,-49+i*5],[14,-44+i*5]],'#623f284f',1)
 oval(-5,-48,1.9,1.7,dark?'#f7c682':'#392713')
 if(wire){c.save();c.globalAlpha*=wire;for(const p of head)line([[2,-35],p],'#aae9cb',.8);c.restore()}
 }else if(kind==='R'){
 poly([[-12,-32],[-14,-46],[14,-46],[12,-32]],grad)
 for(let j=-1;j<=1;j++)poly([[j*10-4,-45],[j*10-4,-51],[j*10+4,-51],[j*10+4,-45]],grad)
 }else{
 oval(0,-41,10,kind==='B'?14:10,grad)
 if(kind==='B')line([[-6,-53],[1,-43]],'#6c5035',2)
 if(kind==='K'){line([[0,-49],[0,-64]],rim,4);line([[-6,-58],[6,-58]],rim,3)}
 if(kind==='Q')for(let k=-2;k<=2;k++){line([[k*3,-45],[k*6,-55]],rim,2);oval(k*6,-55,2,2,rim)}
 }
 c.restore()
}
function chess(){
 const p=plane(365,365,.74,-.035),at=(x,y)=>p((x+.5)/8,(y+.5)/8)
 const mode=demo[3],elapsed=still()?3:t-began[3]
 const a=ease(elapsed/.67),b=ease((elapsed-1)/.7)
 const home=at(6,7),intro=still()||mode?0:1-ease(local*6)
 c.save();c.scale(1+intro*.055,1+intro*.055);c.translate(-home[0]*intro*.025,6)
 const frame=rect(p,-.024,-.024,1.048,1.048)
 poly(frame.map(([x,y])=>[x,y+14]),'#301a10');poly(frame,'#bc915e')
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
 const face=rect(p,x/8,y/8,.125,.125)
 poly(face,(x+y)%2?'#71442c':'#e5c89f')
 if(y===5&&(x===2||x===5))poly(face,'#50a785c2')
 }
 for(const x of [1,6]){
 const end=at(x===1?2:5,5)
 line([at(x,7),at(x,5),end],'#fff6bb',2.4)
 light(...end,21,'#fbf4bda8')
 }
 const pieces=[]
 for(const dark of [true,false])for(let x=0;x<8;x++){
 const y=dark?0:7,sign=dark?1:-1
 const move=mode&&(dark?(mode===1?1:6):(mode===1?6:1))===x
 const f=move?(dark?b:a):0
 pieces.push(['RNBQKBNR'[x],x+(x===1?1:-1)*f,y+2*sign*f,dark,14*sin(PI*f)])
 pieces.push(['P',x,y+sign*(x===4?3:1),dark,0])
 }
 pieces.sort((a,b)=>a[2]-b[2])
 for(const [kind,x,y,dark,jump] of pieces){
 const [X,Y]=at(x,y)
 piece(kind,X,Y-jump,(kind==='P'?.54:.73)*(1+(y-4)*.045),dark,kind==='N'&&!dark&&!mode?sin(PI*ease(local*3)):0)
 }
 c.restore()
}
function updateLesson(i,n){
 demo[i]=n;began[i]=t;step=0
 const block=all('.demo')[i-1]

 block.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',n===j))
 const copy=[[],['Move into the open area before your teammate passes.','Follow the pale marker into the gap. The pass follows the run.','Advance through the run and pass one step at a time.'],['Follow the eight notes from start to finish.','Only G, F and D repeat. Watch the change from F to D.','Only D, E and G repeat. Compare the step to E with the leap to G.'],['White to move. Both centre pawns have advanced two squares. Choose a knight move.','2. Nf3 attacks e5. After 2…Nc6 the black knight defends that pawn. Taking it now would allow a recapture.','2. Nc3 defends e4. After 2…Nf6 Black attacks that pawn, but the knight on c3 already covers it.']]
 block.querySelector('p').textContent=copy[i][n]
 if(i===1){get('.steps').hidden=n!==2;next.hidden=n!==2}
 if(i===3)all('.branches span').forEach((el,j)=>el.classList.toggle('playing',j===n))
 // Keep the demonstration and its controls together on short screens.
 const panel=block.getBoundingClientRect(),stageBox=figure.getBoundingClientRect()
 const top=innerWidth<=850?stageBox.bottom+16:innerHeight*.40
 if(stageBox.top<54||panel.bottom>innerHeight-12||i!==scene){
 window.scrollBy({top:panel.top-top,behavior:'instant'})
 }
 scroll()
}
all('.demo').forEach((d,i)=>d.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>updateLesson(i+1,j)))
const next=document.createElement('button')
next.textContent='Next step →';get('.steps').after(next);next.hidden=true
next.onclick=()=>{scene=1;phase=0;step=(step+1)%3;schedule()}
const titles=['Football','Coaching','Piano','Chess']
const captions=['Illustration · National School Games timeline','Illustration · Run & pass','Illustration · Silent practice sequence','Illustration · After 1. e4 e5']
// Interpolate field markings into staves, then subdivide eight keys into ranks.
function bridge(kind,u){
 const a=plane(440,285,.25,.06),b=plane(408,200,.66,.09),d=plane(365,365,.74,-.035)
 const pair=(p,q)=>p.map((v,i)=>mix(v,q[i],u))
 if(kind===1){
 for(let j=-2;j<=2;j++){
 const points=samples(48,v=>pair(a(v,.5+j*.21),[(v-.5)*430,-110+j*8+sin(v*11+t*1.8)*14]))
 line(points,'#f2e6ad',1.4)
 }
 for(let j=0;j<8;j++){
 const begin=rect(a,j/8,0,.122,1),end=rect(b,j/8,0,.122,1)
 poly(begin.map((p,i)=>pair(p,[end[i][0],end[i][1]+32])),'#ffe8ba88')
 }
 }else if(kind===2){
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
 const begin=rect(b,i/8,j/8,.122,.125),end=rect(d,i/8,j/8,.125,.125)
 poly(begin.map(([x,y],k)=>pair([x,y+32],end[k])),(i+j)%2?'#63432e':'#eed6aa')
 }
 }else{
 for(let j=0;j<4;j++){
 const initial=d([1.5,2.5,5.5,6.5][j]/8,.75),end=[(j-1.5)*120,25*cos(j*PI)]
 const p=pair(initial,end)
 line([[0,100*(1-u)],[p[0]*.4,5],p],'#ffde9b',1.7);light(...p,34,'#ecc37aae')
 }
 }
}
function storyFrame(){
 const u=still()?0:ease(phase)
 const fade=(opacity,fn)=>{if(opacity<=0)return;c.save();c.globalAlpha=opacity;fn();c.restore()}
 if(scene===0){
 const k=still()?1:.87+.13*ease(local*4)
 c.scale(k,k);pitch(u)
 }else{
 const render=[null,()=>pitch(1),()=>keys(),chess]
 fade(scene===3?1-u*.65:1-ease(u*1.9),render[scene])
 fade(sin(PI*u),()=>bridge(scene,u))
 if(scene<3)fade(ease((u-.47)*1.89),render[scene+1])
 }
}


function paint(canvas){
 const data=scenes.get(canvas)
 if(!data||!data.w)return
 c=data.ctx;W=data.w;H=data.h;S=min(W/540,H/390)
 c.clearRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(S,S)
 if(canvas!==main){
 const k=data.index
 if(!still()){const z=.74+.26*ease(data.entry);c.scale(z,z);c.translate(0,(1-z)*110)}
 light(0,0,185,'#edb87336')
 c.translate(0,8*sin(t*.84+k*2))
 if(k===0){oval(0,114,98,13,'#120b0780');ball(0,0,111,t*.27)}
 if(k===1)pitch(1,true)
 if(k===2)keys(true)
 if(k===3)piece('N',0,123,4.3,false)
 }else{
 storyFrame()
 }
 c.restore()
}
function measure(canvas){
 const d=scenes.get(canvas)
 const ratio=min(devicePixelRatio||1,quality*1.7)
 d.w=canvas.clientWidth;d.h=canvas.clientHeight
 canvas.width=d.w*ratio;canvas.height=d.h*ratio
 d.ctx.setTransform(ratio,0,0,ratio,0,0)
}
function schedule(){if(!raf&&active.size&&!document.hidden)raf=requestAnimationFrame(render)}
let slow=0
function render(now){
 raf=0
 if(!active.size)return
 if(!still())t+=min(.06,(now-last)/1000)
 slow=now-last>36&&now-last<120?slow+1:max(0,slow-1)
 if(slow>18&&quality===1){quality=.7;active.forEach(measure)}
 last=now
 for(const canvas of active)paint(canvas)
 if(!still())schedule()
}
function scroll(){
 for(const canvas of active)if(canvas!==main){
 const r=canvas.getBoundingClientRect()
 scenes.get(canvas).entry=clamp((innerHeight-r.top)/max(1,r.height))
 }
 const small=innerWidth<=850&&innerHeight>540
 const line=small?figure.getBoundingClientRect().bottom+innerHeight*.13:innerHeight*.49
 const boxes=chapters.map(a=>a.getBoundingClientRect())
 scene=max(0,boxes.findLastIndex(b=>b.top<=line))
 const box=boxes[scene]
 local=clamp((line-box.top)/box.height)
 phase=clamp(1-(box.bottom-line)/min(box.height*.24,innerHeight*.24))
 if(scene===3)phase=clamp(1-(box.bottom-line)/145)*.87
 // Only morph after the outgoing lesson has cleared the reading area.
 if(scene>0){
 const end=Math.max(...Array.from(chapters[scene].children,el=>el.getBoundingClientRect().bottom))
 const boundary=small?line+45:line+75
 phase*=clamp((boundary-end)/65)
 }
 const track=get('.seasons').getBoundingClientRect()
 get('.seasons').style.setProperty('--season',clamp((line-track.top)/track.height)*98+'%')
 if(get('.installation span').dataset.scene!=String(scene)){get('.installation span').dataset.scene=scene;get('.installation span').textContent='0'+(scene+1)+' / '+titles[scene]
 get('figcaption').textContent=captions[scene]}
 schedule()
}
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
 reveal.unobserve(e.target)
 if(!still()&&e.target.animate)e.target.animate([{clipPath:'inset(0 0 90%)',opacity:.3,translate:'0 14px'},{clipPath:'inset(0)',opacity:1,translate:'0 0'}],{duration:720,easing:'ease-out'})
 }
})
all('.scene h3,.seasons li,.musicProof,.tokens span').forEach(el=>reveal.observe(el))
const film=get('.film')
film.onscroll=()=>{if(!still())for(const el of film.children){
 const d=clamp((el.offsetLeft-film.offsetLeft-film.scrollLeft)/film.clientWidth)
 el.style.transform='translateZ('+(-24*d)+'px) rotateY('+(-16*d)+'deg)'
}}
const control=get('.installation button')
function sync(){
 control.hidden=motion.matches||document.documentElement.classList.contains('paused')
 control.textContent=paused?'Resume':'Pause';schedule()
}
control.onclick=()=>{paused=!paused;sync()}
motion.addEventListener('change',sync)
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
if(!main.getContext('2d'))return
figure.hidden=false
const resize=new ResizeObserver(entries=>{for(const e of entries)if(active.has(e.target))measure(e.target);schedule()})
const watcher=new IntersectionObserver(entries=>{
 for(const e of entries){
 const canvas=e.target
 if(!e.isIntersecting){active.delete(canvas);continue}
 if(!scenes.has(canvas)){
 scenes.set(canvas,{ctx:canvas.getContext('2d'),index:all('.tokens canvas').indexOf(canvas)%4})
 resize.observe(canvas)
 }
 active.add(canvas);measure(canvas)
 }
 scroll()
})
all('canvas').forEach(canvas=>watcher.observe(canvas))
addEventListener('scroll',()=>{if(active.size)scroll()},{passive:true})
addEventListener('resize',scroll)
document.addEventListener('visibilitychange',schedule)
sync();scroll()
})();


