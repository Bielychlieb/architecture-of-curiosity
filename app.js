'use strict';
document.documentElement.classList.add('js');
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const readStore=(key)=>{try{return sessionStorage.getItem(key)}catch{return null}};
const saveStore=(key,value)=>{try{sessionStorage.setItem(key,value)}catch{}};
const allowTransitions=location.protocol==='https:'||location.protocol==='http:';
function enterExhibit(){
  const saved=readStore('project-preview');if(!saved)return;
  saveStore('project-preview','');
  if(reduce.matches||readStore('motion')==='off')return;
  const visual=$('.case .diagram,.case .lab');if(!visual||!visual.animate)return;
  try{
    const previous=JSON.parse(saved);
    if(previous.path!==location.pathname||Date.now()-previous.time>4000)return;
    const current=visual.getBoundingClientRect();
    const dx=previous.x-current.x,dy=previous.y-current.y;
    visual.animate([{transformOrigin:'top left',transform:'translate('+dx+'px,'+dy+'px) scale('+previous.width/current.width+','+previous.height/current.height+')',opacity:.72},{transformOrigin:'top left',transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  }catch{}
}
enterExhibit();
const transition=fn=>{if(allowTransitions&&document.startViewTransition&&!document.documentElement.classList.contains('paused')&&!reduce.matches){const change=document.startViewTransition(fn);change.ready.catch(()=>{});change.finished.catch(()=>{})}else fn()};
const printButton=$('[data-print]');if(printButton)printButton.onclick=()=>window.print();
const nav=$('.menu');nav.addEventListener('click',e=>{if(e.target.closest('a'))nav.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.open){nav.open=false;nav.querySelector('summary').focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target))nav.open=false});
for(const a of $$('[data-return]'))a.addEventListener('click',()=>saveStore('collection',a.dataset.return));
for(const a of $$('.card'))a.addEventListener('click',()=>{
  saveStore('project-scroll',String(scrollY));const r=$('.thumb',a).getBoundingClientRect();
  saveStore('project-preview',JSON.stringify({path:new URL(a.href).pathname,time:Date.now(),x:r.x,y:r.y,width:r.width,height:r.height}));
});
for(const a of $$('[data-return]'))a.addEventListener('click',()=>saveStore('restore-project-scroll','yes'));
function showGroup(group){
  for(const el of $$('[data-cards]'))el.hidden=el.dataset.cards!==group;
  for(const b of $$('[data-group]'))b.setAttribute('aria-pressed',String(b.dataset.group===group));
  saveStore('collection',group);
}
if($('[data-group]')){
  showGroup(readStore('collection')==='workshops'?'workshops':'studies');
  if(readStore('restore-project-scroll')==='yes'){saveStore('restore-project-scroll','');const y=readStore('project-scroll');if(y!==null)window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo({top:Number(y),behavior:'instant'})),{once:true})}
  for(const b of $$('[data-group]'))b.onclick=()=>transition(()=>showGroup(b.dataset.group));
}
for(const a of $$('.road a'))a.addEventListener('click',()=>{if(a.hash){const target=$(a.hash);if(target?.tagName==='DETAILS')target.open=true}});
if('IntersectionObserver' in window){
  const chapters=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){for(const a of $$('.head nav a')){const current=a.hash==='#'+e.target.id;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}},{rootMargin:'-15% 0px -55% 0px'});
  $$('main>section[id]').forEach(s=>chapters.observe(s));
}
function startCore(){
  const plate=$('.space');if(!plate||!window.CuriosityCore)return;
  const canvas=$('canvas',plate),ctx=canvas.getContext('2d',{alpha:true}),still=$('img',plate),btn=$('[data-motion]');
  if(!ctx){btn.remove();return}
  const flap=$('[data-flap]'),interests=['Mathematics','Computing','Physics'];let flapIndex=0;
  let paused=reduce.matches||readStore('motion')==='off',visible=false,frame=0,previous=0,clock=0,target=0,tilt=0,angle=0,lastWidth=0,lastHeight=0,mesh;
  function sync(){document.documentElement.classList.toggle('paused',paused);btn.textContent=paused?'Enable motion':'Pause motion';btn.setAttribute('aria-pressed',String(!paused));if(paused){still.style.visibility='visible';canvas.style.visibility='hidden'}else canvas.style.visibility='visible';schedule()}
  btn.onclick=()=>{paused=!paused;saveStore('motion',paused?'off':'on');sync()};
  reduce.addEventListener('change',e=>{paused=e.matches||readStore('motion')==='off';sync()});
  function schedule(){if(frame)cancelAnimationFrame(frame);frame=0;previous=0;if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0;if(paused||!visible||document.hidden)return;
    if(now-previous>=46){
      const dt=previous?Math.min(100,now-previous):0;previous=now;clock+=dt;const newIndex=Math.floor(clock/5500)%interests.length;if(flap&&newIndex!==flapIndex){flapIndex=newIndex;flap.textContent=interests[newIndex];flap.animate?.([{transform:'rotateX(-75deg)',opacity:.4},{transform:'rotateX(0deg)',opacity:1}],{duration:210})}
      const portrait=plate.dataset.portrait==='true'?window.PortraitPoints:null;
      if(!mesh&&!portrait)mesh=CuriosityCore.model(innerWidth<740?80:138,12);
      const w=plate.clientWidth,h=plate.clientHeight,dpr=Math.min(devicePixelRatio||1,1.35);
      if(lastWidth!==w||lastHeight!==h){lastWidth=w;lastHeight=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
      const scale=Math.min(w/540,h/448)*dpr;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(scale,0,0,scale,(canvas.width-540*scale)/2,(canvas.height-448*scale)/2);
      angle+=(target-angle)*.1;
      const scroll=Math.min(1,scrollY/Math.max(1,innerHeight));
      if(portrait){
        const spacing=Math.min(370/portrait.width,345/portrait.height);
        const disperse=Math.min(1,Math.max(0,1-clock/1500)+scroll*1.2);
        for(let i=0;i<portrait.points.length;i++){
          const [u,v,color]=portrait.points[i],seed=Math.sin(i*3.789),depth=Math.cos(i*2.91);
          const px=270+(u-portrait.width/2)*spacing+seed*180*disperse+angle*depth*14;
          const py=213+(v-portrait.height/2)*spacing+depth*155*disperse+tilt*seed*14;
          ctx.fillStyle=color;ctx.fillRect(px,py,spacing*(1-.45*disperse),spacing*(1-.45*disperse));
        }
      }else{
      const faces=CuriosityCore.project(mesh,Math.sin(clock*.00011)*.2+angle+scroll*.45,tilt+scroll*.12);
      const split=Math.max(0,Math.min(1,(scroll-.07)*2.3));
      ctx.globalAlpha=1-split;ctx.lineWidth=.75;
      for(const f of faces){ctx.beginPath();f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle=f.stroke;ctx.stroke()}
      ctx.globalAlpha=1;
      if(split>0){
        ctx.fillStyle='#afe4cc';const stride=innerWidth<740?7:4;
        for(let i=0;i<faces.length;i+=stride){
          const f=faces[i],p=f.points[0],noise=Math.sin(i*19.17);
          const x=p[0]+split*(p[0]-270)*.38+noise*split*11,y=p[1]+split*(p[1]-210)*.38+Math.cos(i)*split*12;
          ctx.globalAlpha=split*(.48+.4*Math.sin(f.depth));ctx.fillRect(x,y,1.7,1.7);
        }
      }
      ctx.globalAlpha=1;}still.style.visibility='hidden';
    }
    frame=requestAnimationFrame(draw);
  }
  plate.addEventListener('pointermove',e=>{const r=plate.getBoundingClientRect();target=((e.clientX-r.left)/r.width-.5)*.42;tilt=((e.clientY-r.top)/r.height-.5)*.18});plate.addEventListener('pointerleave',()=>{target=0;tilt=0});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(plate);else visible=true;
  document.addEventListener('visibilitychange',schedule);window.addEventListener('pagehide',()=>{visible=false;schedule();mesh=null});window.addEventListener('pageshow',e=>{if(e.persisted){visible=plate.getBoundingClientRect().bottom>0;schedule()}});sync();
}
startCore();
const model=$('[data-model]');
if(model&&window.Models){
  const name=model.dataset.model,diagram=$('.diagram',model),range=$('input',model),sample=$('select',model),out=$('output',model);
  let spins=name==='ising'?Models.lattice():null,sweeps=0;
  function draw(){
    const n=Number(range.value);let svg,desc;
    if(name==='taylor'){svg=Models.taylor(n);desc=n+' term'+(n===1?'':'s')+' · solid: sin(x) · dashed: polynomial · error at x = 2: '+Math.abs(Math.sin(2)-Models.sine(2,n)).toPrecision(3)}
    else if(name==='riemann'){const mode=sample.value;svg=Models.riemann(n,mode);let sum=0;const offset={left:0,right:1,midpoint:.5}[mode];for(let i=0;i<n;i++)sum+=((i+offset)/n)**2/n;desc=n+' rectangles · x² on [0,1] · estimate '+sum.toFixed(5)+' · exact 1/3'}
    else{svg=spins.svg();desc='T = '+n.toFixed(1)+' · '+sweeps+(sweeps===1?' sweep':' sweeps')+' · mean spin '+spins.magnetisation().toFixed(3)}
    diagram.innerHTML=svg;out.textContent=desc;
  }
  range.addEventListener('input',draw);sample?.addEventListener('change',draw);
  if(spins){$('[data-sweep]').onclick=()=>{spins.sweep(Number(range.value));sweeps++;draw()};$('[data-reset]').onclick=()=>{spins=Models.lattice();sweeps=0;draw()}}
  draw();
}
const surface=$('[data-surface]');if(surface)surface.onclick=()=>{const active=surface.getAttribute('aria-pressed')!=='true';surface.setAttribute('aria-pressed',String(active));$('.lab').classList.toggle('solid',active)};
const explode=$('[data-explode]');if(explode){const set=()=>$('.stack').style.setProperty('--gap',(5+Number(explode.value)*.37)+'px');let manual=false;explode.oninput=()=>{manual=true;set()};set();if(!reduce.matches){let pending=false;window.addEventListener('scroll',()=>{if(manual||pending)return;pending=true;requestAnimationFrame(()=>{pending=false;const r=explode.closest('.lab').getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));explode.value=String(Math.round(100*Math.sin(Math.PI*progress)));set()}})},{passive:true})}}
function bindGallery(){
  const dialog=$('dialog'),data=$('#media-data');if(!dialog||!data)return;
  const collection=JSON.parse(data.textContent);let items=collection;const display=$('[data-display]');let index=0,opener,scrollBefore=0,startX=0;
  function render(){
    const [type,src,cap,poster]=items[index];display.replaceChildren();
    if(type==='record'){
      const [title,result,category,year]=cap.split(' · ');
      const entry=document.createElement('article');entry.className='record-entry';
      const label=document.createElement('small'),heading=document.createElement('h2'),value=document.createElement('strong'),note=document.createElement('p');
      label.textContent=year+' / '+category;heading.textContent=title;value.textContent=result;
      note.textContent='Source: Maximilian’s original portfolio, Academic Achievements chapter. Transcribed result.';
      entry.append(label,heading,value,note);display.append(entry);$('[data-count]').textContent=(index+1)+' / '+items.length;return;
    }
    const el=document.createElement(type==='document'?'iframe':type==='video'?'video':'img');el.src='media/'+src;
    if(type==='document'){el.title=cap;el.setAttribute('sandbox','');}
    if(type==='video'){el.controls=true;el.playsInline=true;el.preload='metadata';el.poster='media/'+poster;el.setAttribute('aria-label',cap)}else el.alt=cap;
    const caption=document.createElement('p');caption.textContent=cap;display.append(el,caption);
    $('[data-count]').textContent=(index+1)+' / '+items.length;
  }
  function step(direction){index=(index+direction+items.length)%items.length;render()}
  $$('[data-media]').forEach(b=>b.onclick=e=>{e.preventDefault();opener=b;scrollBefore=scrollY;index=Number(b.dataset.media);items=collection;if(b.closest('#certificates')){items=collection.filter(item=>item[0]==='image');index=items.indexOf(collection[index])}else if(collection[0][0]==='record'){items=collection.filter(item=>item[0]==='record')}$$('main video').forEach(v=>v.pause());render();dialog.showModal();document.body.style.overflow='hidden';$('[data-close]').focus()});
  const full=$('[data-full]');if(!dialog.requestFullscreen)full.hidden=true;else full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await dialog.requestFullscreen()}catch{dialog.classList.toggle('expanded')}};
  document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Exit full screen':'Full screen');
  $('[data-prev]').onclick=()=>step(-1);$('[data-next]').onclick=()=>step(1);$('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});dialog.classList.remove('expanded');display.replaceChildren();document.body.style.overflow='';opener?.focus({preventScroll:true});window.scrollTo({top:scrollBefore,behavior:'instant'})});
  dialog.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
  display.addEventListener('touchstart',e=>startX=e.changedTouches[0].clientX,{passive:true});display.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>65&&e.target.tagName!=='VIDEO')step(dx<0?1:-1)},{passive:true});
}
bindGallery();


