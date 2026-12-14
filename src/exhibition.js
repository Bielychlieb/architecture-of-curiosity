(() => {
  if(!document.querySelector('#academics'))return;
  const links={
    taylor:['Mathematics','Olympiad problems and Taylor approximations offer two ways to investigate an unfamiliar question.','Explore Taylor series'],
    ising:['Physics','The Ising simulation connects four neighbouring spins to the pattern visible across the lattice.','Explore the Ising model'],
    jetarm:['Robotics','In the SUTD showcase, Maximilian explained how the team’s labelled images informed a physical pickup.','Explore JetArm']
  };
  for(const node of document.querySelectorAll('[data-interest]')){
    node.addEventListener('click',e=>{
      e.preventDefault();const [name,description,action]=links[node.dataset.interest],box=document.querySelector('.interest-note');
      const text=document.createElement('p'),heading=document.createElement('strong'),link=document.createElement('a');
      heading.textContent=name+'. ';text.append(heading,description);link.href=node.href;link.textContent=action+' ↗';box.replaceChildren(text,link);
      document.querySelectorAll('[data-interest]').forEach(n=>n.classList.toggle('selected',n===node));
    });
  }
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
  const sky=document.querySelector('.constellation');
  sky.addEventListener('pointermove',e=>{if(reduced.matches||document.documentElement.classList.contains('paused'))return;const r=sky.getBoundingClientRect();sky.style.setProperty('--spot-x',100*(e.clientX-r.left)/r.width+'%');sky.style.setProperty('--spot-y',100*(e.clientY-r.top)/r.height+'%')});
  const headline=document.querySelector('.hero h1 em');
  headline.addEventListener('pointermove',e=>{if(reduced.matches||document.documentElement.classList.contains('paused'))return;
    const r=headline.getBoundingClientRect();headline.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*4+'px,'+((e.clientY-r.top)/r.height-.5)*3+'px)'});
  headline.addEventListener('pointerleave',()=>headline.style.transform='');
})();

