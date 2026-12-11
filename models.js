(function(scope){
  const W=460,H=230,grid='#30434b';
  const shell=(body,bg='#132129')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mathematical model illustration"><rect width="460" height="230" fill="${bg}"/>${body}</svg>`;
  const mesh=()=>Array.from({length:24},(_,i)=>`<path d="M${20*i} 0v230 M0 ${20*i}h460" stroke="${grid}" opacity=".55"/>`).join('');
  function curve(fn,scale=31){
    return Array.from({length:241},(_,i)=>{const x=(i-120)/32;return (i?'L':'M')+(i*W/240).toFixed(2)+' '+Math.max(-400,Math.min(650,H/2-fn(x)*scale)).toFixed(2)}).join(' ');
  }
  function sine(x,n){let term=x,sum=x;for(let i=1;i<n;i++){term*=-x*x/(2*i*(2*i+1));sum+=term}return sum}
  function taylor(n=2){
    const line=(f,col,width,dash='')=>`<path d="${curve(f,60)}" fill="none" stroke="${col}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
    return shell(mesh()+'<path d="M0 115h460M230 0v230" stroke="#789296"/>'+line(Math.sin,'#a8e7d5',3.2)+line(x=>sine(x,n),'#dfa77e',2.6,'7 4'));
  }
  function riemann(n=8,mode='midpoint'){
    const dx=356/n,h=165;
    const rects=Array.from({length:n},(_,i)=>{const val=((i+({left:0,right:1,midpoint:.5}[mode]))/n)**2;return `<rect x="${52+i*dx}" y="${196-val*h}" width="${dx}" height="${h*val}" fill="#bba3d5" fill-opacity=".52" stroke="#dfcdf0"/>`}).join('');
    const line=Array.from({length:101},(_,i)=>(i?'L':'M')+(52+i*3.56)+' '+(196-h*(i/100)**2)).join(' ');
    return shell(mesh()+rects+`<path d="${line}" fill="none" stroke="#ead5f3" stroke-width="3"/><path d="M52 19v177h369" stroke="#bcabcc" fill="none"/>`,'#272532');
  }
  function lattice(n=32){let seed=8301;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const cells=Array.from({length:n*n},()=>rand()<.5?-1:1);
    function sweep(temp){for(let k=0;k<n*n;k++){const i=Math.floor(rand()*cells.length),x=i%n,y=Math.floor(i/n);
      const at=(a,b)=>cells[((b+n)%n)*n+(a+n)%n];
      const de=2*cells[i]*(at(x-1,y)+at(x+1,y)+at(x,y-1)+at(x,y+1));if(de<=0||rand()<Math.exp(-de/temp))cells[i]*=-1;
    }}
    function svg(){let body='';const step=9;for(let y=0;y<n;y++)for(let x=0;x<n;x++){body+=`<rect x="${x*step}" y="${y*step}" width="8" height="8" fill="${cells[y*n+x]>0?'#e1be8e':'#64584e'}"/>`}return shell(`<g transform="translate(230 115) rotate(-15) scale(1.7 1.12) translate(-144 -144)">${body}</g>`,'#302d2a')}
    return {sweep,svg,magnetisation:()=>cells.reduce((a,b)=>a+b,0)/cells.length};
  }
  const api={taylor,riemann,lattice,sine};
  if(typeof module!=='undefined')module.exports=api;else scope.Models=api;
})(globalThis);

