window.geometryCamera=function(canvas,request,still){
 let target=null,yaw=.34,pitch=.52,x=0,y=0,dx=0,dy=0,velX=0,velY=0,drag=null,zoom=1,angle=0
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function reset(g){target=null;[yaw,pitch]=g.view;zoom=1;angle=velX=velY=x=y=dx=dy=0;request()}
 function orbit(a,b){target=null;yaw+=a;pitch+=b;request()}
 function magnify(k){target=null;zoom=clamp(zoom*k,.55,2.6);request()}
 canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button)return
 canvas.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,e.timeStamp];velX=velY=0
 }
 canvas.onpointermove=e=>{
 if(!e.isPrimary)return
 if(drag){
 const dt=Math.max(12,e.timeStamp-drag[2]),a=(e.clientX-drag[0])*.009,b=(e.clientY-drag[1])*.009
 velX=clamp(a*760/dt,-2,2);velY=clamp(b*760/dt,-2,2)
 drag=[e.clientX,e.clientY,e.timeStamp];orbit(a,b)
 }else if(e.pointerType==='mouse'){
 const r=canvas.getBoundingClientRect()
 dx=((e.clientX-r.left)/r.width-.5)*.25;dy=((e.clientY-r.top)/r.height-.5)*.22
 }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(drag&&(e.timeStamp-drag[2]>90||still()))velX=velY=0
 drag=null
 }
 canvas.onpointerleave=()=>{dx=dy=0}
 canvas.onkeydown=e=>{
 const keys={ArrowLeft:()=>orbit(-.18,0),ArrowRight:()=>orbit(.18,0),ArrowUp:()=>orbit(0,-.18),ArrowDown:()=>orbit(0,.18),'+':()=>magnify(1.15),'=':()=>magnify(1.15),'-':()=>magnify(1/1.15)}
 if(keys[e.key]){e.preventDefault();keys[e.key]()}
 }
 function update(dt,rate,scroll,reveal,turn){
 if(target){
 const f=still()?1:1-Math.exp(-dt*5)
 yaw+=Math.atan2(Math.sin(target[0]-yaw-angle),Math.cos(target[0]-yaw-angle))*f
 pitch+=(target[1]-pitch)*f;zoom+=(1-zoom)*f
 if(still()||Math.abs(pitch-target[1])+Math.abs(Math.atan2(Math.sin(target[0]-yaw-angle),Math.cos(target[0]-yaw-angle)))<.003)target=null
 }
 if(!drag&&dt){
 if(!target)angle+=dt*rate;yaw+=velX*dt;pitch+=velY*dt
 velX*=Math.exp(-6*dt);velY*=Math.exp(-6*dt)
 x+=(dx-x)*(1-Math.exp(-5*dt));y+=(dy-y)*(1-Math.exp(-5*dt))
 }
 const a=yaw+angle+x+.36*scroll+.21*turn-.27*reveal
 const b=pitch+y+.14*scroll+.11*Math.sin(angle*1.43)+.2*reveal
 return {ca:Math.cos(a),sa:Math.sin(a),cb:Math.cos(b),sb:Math.sin(b),zoom:zoom*(1-.11*scroll+.14*reveal-.09*turn)}
 }
 return {update,reset,orbit,magnify,aim(g){target=g.view;velX=velY=0;request()}}
}
