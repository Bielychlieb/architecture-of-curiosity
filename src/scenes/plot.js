window.geometryPlot=function(canvas){
 const ctx=canvas.getContext('2d')
 const {sin,cos,min,max,PI}=Math
 const particle=new Float32Array(3)
 let w,h,screen,base,density=1
 const clamp=x=>min(1,max(0,x))
 function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const d=min(devicePixelRatio||1,density*1.65)
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 ctx.setTransform(d,0,0,d,0,0)
 }
 const rgb=(r,g,b)=>'rgb('+[r|0,g|0,b|0].join(',')+')'
 const palette=Array.from({length:128},(_,i)=>{
 const v=i/127
 return {ink:rgb(43+140*v,93+145*v,84+121*v),shadow:rgb(10+21*v,26+42*v,29+32*v),metal:rgb(19+118*v,49+152*v,49+110*v)}
 })
 function stroke(buffer,start,end,stride,color,width=1){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
 for(let k=start;k<=end;k+=stride)ctx.lineTo(buffer[k*3],buffer[k*3+1])
 ctx.stroke()
 }
 function dot(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()
 }
 function render(s,view){
 if(!w||!h||!s.mesh)return
 const {mesh:m,g,stage,mode,split,scale,position}=s
 const {U,V,xyz,centres,normals,faces}=m
 if(screen?.length!==xyz.length)screen=new Float32Array(xyz.length)
 if(base?.length!==centres.length)base=new Float32Array(centres.length)
 const {ca,sa,cb,sb}=view
 const radius=min(w*.46,h*.485)*scale*view.zoom/(1+.14*s.anim.separation),inv=1/m.bound
 ctx.globalAlpha=1;ctx.clearRect(0,0,w,h)
 const spread=s.anim.separation*clamp(s.anim.phase-3)
 const expand=1+spread*(g.tube?.16:.08)
 for(let i=0;i<(s.reduced||w<420?26:55);i++){
 ctx.fillStyle=i%3?'#9ad4b940':'#ffdfaa63'
 ctx.fillRect(w*(.5+.484*sin(i*9.31)),h*(.5+.47*cos(i*7.31))+4*sin(s.anim.clock*.3+i),1.3,1.3)
 }
 
 function project(x,y,z,out,k){
 const a=(x*ca-y*sa)*inv,b=(x*sa+y*ca)*inv
 const c=z*inv,d=b*sb+c*cb,r=radius/(1-d*.155)
 out[k]=w*.5+a*r;out[k+1]=h*.5-(b*cb-c*sb)*r;out[k+2]=d
 }
 // A projected coordinate triad stays anchored to the figure, independent of zoom.
 if(h>158){
 const x=w>420?40:30,y=h-32,len=w>420?22:15
 ctx.font='10px Consolas, monospace';ctx.textAlign='center'
 for(const [label,a,b] of [['x',ca,sa*cb],['y',-sa,ca*cb],['z',0,-sb]]){
 const X=x+len*a,Y=y-len*b
 ctx.strokeStyle='#97c2b3a0';ctx.lineWidth=.92;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 ctx.fillStyle='#bbd1c7';ctx.fillText(label,X+7*a,Y-7*b+3)
 }
 }
 const row=V+1
 for(let i=0;i<=U;i++){
 const n=i*3
 project(centres[n]*expand,centres[n+1]*expand,centres[n+2]*expand,base,n)
 for(let j=0;j<=V;j++){
 const k=(i*row+j)*3
 project(xyz[k]+centres[n]*(expand-1),xyz[k+1]+centres[n+1]*(expand-1),xyz[k+2]+centres[n+2]*(expand-1),screen,k)
 }
 }
 function points(buffer,stride=1){
 for(let k=0;k<buffer.length;k+=3*stride){
 ctx.fillStyle=palette[Math.floor(127*clamp(.58+buffer[k+2]*.48))].ink
 ctx.fillRect(buffer[k]-1,buffer[k+1]-1,2.1,2.1)
 }
 }
 function surface(style){
 for(const f of faces)f.z=(screen[f.a*3+2]+screen[f.c*3+2])*.5
 faces.sort((a,b)=>a.z-b.z)
 ctx.lineWidth=w<390?.67:.82
 for(const f of faces){
 const a=f.a*3,b=f.b*3,c=f.c*3,d=f.d*3
 const k=f.index*3,x=normals[k],y=normals[k+1],z=normals[k+2]
 const nx=x*ca-y*sa,ny=(x*sa+y*ca)*cb-z*sb,nz=(x*sa+y*ca)*sb+z*cb
 const key=max(0,Math.sign(nz)*(-.43*nx+.64*ny+.62*nz))
 const shade=clamp(.22+.29*f.z+.39*key+.20*(1-Math.abs(nz))+.37*key**14)
 const paint=palette[Math.floor(127*shade)]
 ctx.beginPath()
 ctx.moveTo(screen[a],screen[a+1]);ctx.lineTo(screen[b],screen[b+1]);ctx.lineTo(screen[c],screen[c+1]);ctx.lineTo(screen[d],screen[d+1]);ctx.closePath()
 ctx.fillStyle=style===0?paint.shadow:paint.metal;ctx.fill()
 ctx.strokeStyle=style===1?paint.metal:paint.ink;ctx.stroke()
 }
 }
 const {intro,transition,blend,modeMix,fromMode,phase,separation,clock,leave}=s.anim
 const smooth=v=>clamp(v)**2*(3-2*clamp(v))
 const progress=intro<2.65?intro<.55?smooth((intro-.32)/.23):intro<1.23?1+(intro-.55)/.68:2+2*clamp((intro-1.23)/1.42):phase
 const splitAmount=separation*smooth(progress-3)
 const steps=max(1,Math.round(U/22))
 function opacity(alpha,fn){
 if(alpha<=.001)return
 const old=ctx.globalAlpha;ctx.globalAlpha=old*clamp(alpha);fn();ctx.globalAlpha=old
 }
 // Moving points are samples, not an interpolated topological surface.
 function particles(oldMesh,f){
 const size=s.reduced||w<430?600:1380
 const p=oldMesh.xyz,out=particle
 const a=smooth((f-.12)/.74),lift=sin(PI*a)
 for(let i=0;i<size;i++){
 const k=3*Math.floor(oldMesh.count*i/size),j=3*Math.floor(m.count*i/size)
 const X=p[k]/oldMesh.bound,Y=p[k+1]/oldMesh.bound,Z=p[k+2]/oldMesh.bound
 const x=X+(xyz[j]*inv-X)*a,y=Y+(xyz[j+1]*inv-Y)*a,z=Z+(xyz[j+2]*inv-Z)*a
 const swirl=lift*(.75+.16*cos(i*.63)),b=cos(swirl),d=sin(swirl)
 project((b*x-d*y)*m.bound,(d*x+b*y)*m.bound,(z+.14*lift*sin(i*.15))*m.bound,out,0)
 ctx.fillStyle=palette[Math.floor(127*clamp(.66+out[2]*.47))].ink
 ctx.fillRect(out[0],out[1],1.8,1.8)
 }
 }
 if(transition){
 opacity(1-smooth((blend-.74)/.26),()=>particles(transition,blend))
 if(blend<.74)return
 }
 const appear=smooth((blend-.74)/.26)
 ctx.globalAlpha=appear
 function equation(){
 ctx.fillStyle='#e4eddf';ctx.font='13px Consolas, monospace';ctx.textAlign='center'
 g.eq.forEach((str,i)=>ctx.fillText(str,w/2,h/2+(i-(g.eq.length-1)/2)*25,w*.92))
 }
 opacity(1-smooth(progress),equation)
 if(progress<=0)return
 const fade=1-smooth((leave-.24)/.74)
 if(leave>.24)opacity(1-fade,()=>points(screen,3))
 ctx.globalAlpha*=fade
 const build=smooth(progress-3)
 const full=build*(1-splitAmount)
 function drawMode(style){
 if(style===3)points(screen)
 else if(style!==4)opacity(style===2?.25:1,()=>surface(style))
 }
 if(modeMix<1)opacity(full*(1-modeMix),()=>drawMode(fromMode))
 opacity(full*modeMix,()=>drawMode(mode))
 const construction=mode===4?1:1-full
 opacity(1-Math.abs(progress-1),()=>points(g.tube?base:screen,g.tube?1:2))
 const end=intro<1.23?Math.floor(smooth(progress-1)*U):U
 const curveOpacity=intro<2.65?1:smooth(progress-1)
 const index=Math.round(position*U)
 if(g.tube){
 opacity(curveOpacity*(.18+.82*construction),()=>stroke(base,0,end,1,'#fce0a6',1.4))
 if(progress>=1){
 const head=intro<1.23?end:index
 for(let k=0;k<12;k++){
 const j=(head+U-k)%U
 if(intro<1.23&&k>head)break
 opacity((1-k/12)*.72,()=>stroke(base,j,j+1,1,'#ffe3ac',1.75))
 }
 const x=base[head*3],y=base[head*3+1]
 const halo=ctx.createRadialGradient(x,y,0,x,y,11)
 halo.addColorStop(0,'#fff5bd9e');halo.addColorStop(1,'#ffdc7f00')
 dot(x,y,11,halo);dot(x,y,2.65,'#fff0c2')
 }
 }else opacity(curveOpacity*construction,()=>{
 for(let j=0;j<=V;j+=max(1,Math.round(V/8)))stroke(screen,j,U*row+j,row,'#c3e4cc',1)
 })
 const section=smooth(progress-2)
 if(section>0){
 opacity(construction*section,()=>{
 for(let i=0;i<=U;i+=steps){
 if(g.tube){
 ctx.save();const x=base[i*3],y=base[i*3+1]
 ctx.translate(x,y);ctx.scale(section,section);ctx.translate(-x,-y)
 stroke(screen,i*row,i*row+V,1,'#a8dfc6',1);ctx.restore()
 }else{
 const j=min(U,i+max(1,Math.round(steps*(1-.76*splitAmount))))
 for(let k=0;k<V;k++){
 const a=3*(i*row+k),b=3*(j*row+k)
 ctx.fillStyle='rgba(118,204,168,.22)'
 ctx.beginPath();ctx.moveTo(screen[a],screen[a+1]);ctx.lineTo(screen[b],screen[b+1])
 ctx.lineTo(screen[b+3],screen[b+4]);ctx.lineTo(screen[a+3],screen[a+4]);ctx.fill()
 }
 stroke(screen,i*row,i*row+V,1,'#a8dfc6',1)
 }
 }
 })
 if(g.tube&&(stage===3||splitAmount>0||mode!==1&&mode!==3))opacity(section,()=>stroke(screen,index*row,index*row+V,1,'#efcb8d',1.5))
 }
 if((mode===4||splitAmount>.02||stage===3)&&progress>2.75){
 const i=g.tube?index:Math.floor(U*.38),j=Math.floor(V*.39),idx=i*row+j
 const P=k=>Array.from(xyz.subarray(3*k,3*k+3)),delta=(a,b)=>P(a).map((x,k)=>x-P(b)[k])
 const F=m.frame?.[i],origin=(F?F.C:P(idx)).map((v,k)=>v+centres[i*3+k]*(expand-1))
 function vector(d,label,color){
 const a=[],b=[],len=.29*m.bound/Math.hypot(...d)
 project(...origin,a,0);project(...origin.map((x,k)=>x+d[k]*len),b,0)
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
 ctx.lineWidth=1.6;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
 for(const sign of [-1,1]){ctx.moveTo(b[0],b[1]);ctx.lineTo(b[0]-6*cos(angle+sign*.5),b[1]-6*sin(angle+sign*.5))}
 ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.font='bold 13px Consolas';ctx.fillText(label,b[0],b[1]-6)
 }
 vector(F?F.T:delta(idx+row,idx-row),F?'T':'u','#ffdf9f')
 vector(F?F.N:delta(idx+1,idx-1),F?'N':'v','#a6ffe1')
 }
 ctx.globalAlpha=1

 }
 return {resize,render,economy(){density=.73;resize()}}
}