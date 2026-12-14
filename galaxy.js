function setupGalaxy({chart,rows,still,lens,inspect,filter}){
 const stage=chart.querySelector('.cosmos'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
 const centre=stage.querySelector('.centre'),info=chart.querySelector('.gInfo')
 const colors=['#c8e6cc','#82dabd','#efc386','#f9dfb9'],tau=Math.PI*2
 const {cos,sin,min,max}=Math,clamp=n=>min(1,max(0,n)),mix=(a,b,u)=>a+(b-a)*u
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 let width,height,mobile,active=-1,theta=0,goal=0,drag,paused=false,frame=0,visible=false,last=0,time=0,age=0,hover=-1,freeze=false
 const systems=[...new Set(rows.map(r=>r.dataset.discipline))].map((name,g)=>{
 const title=document.createElement('button')
 title.className='clusterTitle';title.style.setProperty('--glint',colors[g])
 title.textContent=name
 title.onclick=()=>{
 filter(name)
 const current=chart.parentElement.querySelector('[data-filter][aria-pressed=true]')
 current.focus({preventScroll:true})
 chart.parentElement.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'})
 }
 stage.append(title)
 const items=[]
 rows.forEach((row,i)=>{
 if(row.dataset.discipline!==name)return
 const button=document.createElement('button'),img=row.querySelector('img').cloneNode(),text=document.createElement('span')
 img.draggable=false;button.className='satellite';button.style.setProperty('--glint',colors[g])
 text.append(row.querySelector('h4').textContent,row.querySelector('small').cloneNode())
 text.lastChild.textContent=row.querySelector('b').textContent+' · '+row.querySelector('small').textContent.slice(-4)
 button.append(img,text);button.setAttribute('aria-label','Inspect '+img.alt)
 button.onfocus=button.onpointerenter=()=>{hover=i;info.textContent=img.alt}
 button.onblur=button.onpointerleave=()=>{hover=-1;hint()}
 button.onclick=e=>{if(!freeze||!e.detail)inspect(button,i)}
 stage.append(button)
 items.push({i,button,text,phase:i*1.83,rate:tau/(47+i*2),radius:1+i%3*.02,tilt:[.38,-.52,.61,.2][g],amplitude:3+i%4})
 })
 return {name,title,items,zoom:0}
 })
 function hint(){info.textContent=active<0?'Drag to rotate · Choose a discipline or inspect an award':systems[active].name+'  /  '+systems[active].items.length+'  ·  Select an image to inspect'}
 function size(){
 width=stage.clientWidth;mobile=width<700
 stage.style.height=mobile?(active<0?1080:active===3?450:active===0?825:590)+'px':''
 height=stage.clientHeight
 const d=min(devicePixelRatio||1,mobile?1.25:1.6)
 canvas.width=width*d;canvas.height=height*d;ctx?.setTransform(d,0,0,d,0,0)
 }
 const stars=Array.from({length:105},()=>[Math.random(),Math.random(),Math.random()])
 function stroke(points,color,line=1){
 if(!ctx)return
 ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke()
 }
 function light(x,y,r,c){
 if(!ctx)return
 const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,c);gradient.addColorStop(1,c.slice(0,7)+'00');ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function scene(g,u){
 const [x,y,z]=mobile?[[.5,.14,-15],[.5,.37,0],[.5,.665,20],[.5,.873,12]][g]:[[.251,.253,38],[.771,.227,-66],[.32,.766,65],[.793,.735,-42]][g]
 const a=theta,dx=(x-.5)*width
 const Z=z*cos(a)-dx*sin(a),X=width/2+(dx*cos(a)+z*sin(a))/(1-Z/3300)
 const cx=mix(X,width/2,u),cy=mix(height*y,height*.5,u)-sin(u*Math.PI)*height*.08
 const rx=mix(width*(mobile?.29:[.164,.132,.172,.12][g]),width*.41,u)
 const ry=mix(mobile?63:height*(g===2?.088:.109),height*.31,u)
 const project=(s,d,h=0)=>[cx+s*rx,cy+d*ry,h+Z]
 const arc=a=>project(cos(a),sin(a),70*sin(a))
 const curve=Array.from({length:81},(_,i)=>arc(i*tau/80))
 const c=colors[g]
 light(cx,cy,max(rx,ry)*1.65,c+(g===2?'30':'20'))
 if(g===0){
 stroke(curve,c+'66')
 stroke(curve.map(([x,y])=>[x,cy-(y-cy)*.93+(x-cx)*.27]),c+'49')
 for(const k of [-1,1])stroke([project(-1.18,k*.63),project(1.18,-k*.63)],c+'45')
 light(...arc(time*.53).slice(0,2),6,c+'ff')
 }else if(g===1){
 const p=[project(-1,-.5),project(.4,-.92),project(1,.59),project(-.48,.85)]
 for(let i=0;i<4;i++)for(let j=0;j<i;j++){
 stroke([p[i],p[j]],c+'88')
 const f=(time*.27+i*.3+j*.12)%1
 light(mix(p[i][0],p[j][0],f),mix(p[i][1],p[j][1],f),7,c+'ff')
 }
 }else if(g===2){
 const rect=(x,y)=>stroke([project(-x,-y),project(x,-y),project(x,y),project(-x,y),project(-x,-y)],c+'64')
 rect(1.21,1.16);rect(.02,1.16)
 stroke(curve.map(([x,y])=>[cx+(x-cx)*.2,cy+(y-cy)*.51]),c+'72')
 for(const sign of [-1,1])light(cx+sign*rx,cy-ry,ry*1.4,c+'4a')
 }else for(let k=-2;k<=2;k++)stroke(curve.map(([x],i)=>[cx+(i/40-1)*rx*1.32,cy+ry*.51*sin(i*.17+time)+k*8]),c+'70')
 return {cx,cy,arc,project,Z}
 }
 function place(el,x,y,extra=''){el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) '+extra}
 function paint(){
 ctx?.clearRect(0,0,width,height)
 if(ctx){ctx.fillStyle='#d9edc66b';for(const [x,y,s] of stars.slice(0,mobile?45:105))ctx.fillRect(x*width,y*height,s*2,s*2)}
 const mid=mobile?height*.514:height*.48
 place(centre,width/2,mid)
 const amount=systems.reduce((n,s)=>n+s.zoom,0)
 centre.hidden=active>=0
 systems.forEach(({title,items,zoom:u},g)=>{
 const other=amount-u,fade=1-other
 if(fade<.01)return
 if(ctx)ctx.globalAlpha=fade*(.18+.82*ease(age/2))
 const {cx,cy,arc,project,Z}=scene(g,u)
 if(active<0)stroke([[width/2,mid],[cx,cy]],colors[g]+'54')
 place(title,cx,cy+(g===3?min(110,height*.17):g===2?(mobile?76:height*.172):g===1?(mobile?96:height*.197):0))
 items.forEach(({button,text,i,rate,phase,radius,tilt,amplitude},j)=>{
 const a=j*tau/items.length+(g===1?.57:g===0?0:.3)+.13*sin(time*rate+phase)
 let [x,y,z]=arc(a)
 if(g===1)[x,y,z]=project(...[[-1,-.5],[.4,-.92],[1,.59],[-.48,.85]][j],sin(a)*46)
 if(g===2)[x,y,z]=project((j-1.5)*.72,cos(j*2.1)*.78,sin(a)*50)
 if(g===3){x=cx;y=cy-18;z=Z}
 const n=items.length,cols=g===3?1:mobile?2:g===0?3:2,total=n/cols
 const cell=width/cols
 const spread=sin(Math.PI*u)
 const X=mix(x+theta*(z-Z)*.48,(j%cols+.5)*cell,u)+(x-cx)*spread*.28
 const Y=mix(y,(Math.floor(j/cols)+.5)*height/total-35,u)
 const angle=time*.89+phase
 const near=(z*cos(tilt)+18*sin(angle))*radius
 const scale=1+near/1150*(1-u)
 const side=mobile?min(75,width*.184):min(width*.094,height*.157)
 const W=mix(g===3?side*1.58:side,cell*.78,u)
 const H=mix(g===3?side*1.78:side*.99,height/total-(mobile?110:95),u)
 const arrive=ease((age-.04*i)/1.36)
 const frozen=(hover===i&&u===0&&!drag&&active<0&&age>2.5&&Math.abs(goal-theta)<.001)||lens.open
 if(!frozen||!button.style.transform){
 button.style.width=W+'px';button.style.height=H+'px'
 const zoom=scale*(.42+.58*arrive)*(1+.13*(1-ease(age/2.48)))*(1+spread*.12)
 place(button,mix(width/2,X,.5+.5*arrive),mix(mid,Y,.5+.5*arrive)+amplitude*sin(angle)*(1-u)+65*(1-arrive),'perspective(760px) rotateY('+((theta*16+sin(a)*18+4*cos(angle))*(1-u))+'deg) rotateX('+((1-u)*tilt*9)+'deg) scale('+zoom+')')
 button.style.zIndex=near>35?3:2
 button.style.opacity=arrive*fade
 button.style.filter='brightness('+mix(clamp(.92+near/950),1,u)+')'
 }
 text.hidden=u<.9
 })
 })
 if(ctx)ctx.globalAlpha=1
 }
 function schedule(){if(!chart.hidden&&visible&&!frame&&!lens.open)frame=requestAnimationFrame(tick)}
 function tick(now){
 frame=0;if(chart.hidden||!visible||lens.open)return
 const dt=min(.05,(now-last)/1000);last=now
 const stop=still()||paused
 pause.hidden=still()
 chart.querySelectorAll('[data-spin]').forEach(b=>b.hidden=active>=0)
 if(stop)age=3
 else{age+=dt;if(hover<0)time+=dt}
 theta=mix(theta,goal,stop?1:dt*7)
 systems.forEach((s,g)=>{
 const dest=Number(g===active)
 s.zoom=stop?dest:mix(s.zoom,dest,1-Math.exp(-dt*5.7))
 if(Math.abs(s.zoom-dest)<.006)s.zoom=dest
 });systems.forEach((s,g)=>{for(const {button} of s.items)button.hidden=active>=0&&g!==active&&s.zoom===0&&systems[active].zoom>.98
 })
 paint();if(!stop)schedule()
 }
 function target(name){
 active=systems.findIndex(s=>s.name===name);hover=-1;goal=0;freeze=false
 systems.forEach(s=>{s.title.hidden=active>=0;s.items.forEach(({button})=>{button.classList.remove('marked');button.hidden=false;button.inert=active>=0&&name!==s.name})})
 size();hint();schedule()
 }
 function locate(i){
 filter(rows[i].dataset.discipline)
 const b=systems[active].items.find(x=>x.i===i).button
 b.focus({preventScroll:true});hover=-1;b.classList.add('marked')
 }
 centre.onclick=()=>{goal=0;schedule()}
 chart.querySelectorAll('[data-spin]').forEach(b=>b.onclick=()=>{goal= Math.max(-.58,min(.58,goal+Number(b.dataset.spin)*.24));schedule()})
 const pause=chart.querySelector('[data-freeze]')
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause';schedule()}
 stage.onpointerdown=e=>{drag=[e.clientX,theta];freeze=false}
 stage.onpointermove=e=>{
 if(!drag||!e.buttons||active>=0)return
 const delta=e.clientX-drag[0]
 if(Math.abs(delta)>6){freeze=true;stage.setPointerCapture(e.pointerId);goal=max(-.58,min(.58,drag[1]+delta/width));schedule()}
 }
 stage.onpointerup=stage.onpointercancel=()=>drag=null
 new ResizeObserver(()=>{if(!chart.hidden){size();schedule()}}).observe(stage)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(stage)
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 lens.addEventListener('close',schedule)
 return {target,locate}
}



