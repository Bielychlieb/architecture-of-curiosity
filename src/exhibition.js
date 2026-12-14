(() => {
  if(!document.querySelector('#academics'))return;
  const horizon=document.querySelector('.horizon'),figure=document.querySelector('.specimen');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let pending=false;
  function choreograph(){
    pending=false;
    if(reduced.matches||document.documentElement.classList.contains('paused'))return;
    const h=innerHeight;const r=horizon.getBoundingClientRect();
    if(r.top<h&&r.bottom>0)horizon.style.setProperty('--approach',Math.min(32,Math.max(0,(h-r.top)/h*24))+'px');
    if(figure.getBoundingClientRect().bottom>0)figure.style.setProperty('--travel',Math.min(22,scrollY*.03)+'px');
  }
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(choreograph)}},{passive:true});
  const headline=document.querySelector('.hero h1 em');
  headline.addEventListener('pointermove',e=>{if(reduced.matches||document.documentElement.classList.contains('paused'))return;
    const r=headline.getBoundingClientRect();headline.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*4+'px,'+((e.clientY-r.top)/r.height-.5)*3+'px)'});
  headline.addEventListener('pointerleave',()=>headline.style.transform='');
})();

