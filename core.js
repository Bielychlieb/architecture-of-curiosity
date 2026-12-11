(function(scope){
  const TAU=Math.PI*2, unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function spine(t){return [(2+.79*Math.cos(3*t))*Math.cos(2*t),(2+.79*Math.cos(3*t))*Math.sin(2*t),1.18*Math.sin(3*t)]}
  function model(rings=128,sides=12){
    const vertices=[],faces=[];
    for(let i=0;i<rings;i++){
      const t=i/rings*TAU,p=spine(t),q=spine(t+.0001);
      const tangent=unit(q.map((v,j)=>v-p[j])),a=unit(cross(tangent,[0,0,1])),b=cross(tangent,a);
      for(let j=0;j<sides;j++){
        const u=TAU*j/sides;
        vertices.push(p.map((v,k)=>v+.39*(a[k]*Math.cos(u)+b[k]*Math.sin(u))));
        const at=(x,y)=>(x%rings)*sides+y%sides;
        faces.push([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]);
      }
    }
    return {vertices,faces};
  }
  function project(mesh,yaw=0,pitch=0){
    const a=.32+yaw,b=.79+pitch,c=-.44,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
    const verts=mesh.vertices.map(([x,y,z])=>{
      const u=x*ca-y*sa,v=x*sa+y*ca,w=v*cb-z*sb,d=v*sb+z*cb,k=65*10/(10-d);
      return [270+(u*cc-w*sc)*k,210+(u*sc+w*cc)*k,d];
    });
    return mesh.faces.map(f=>{
      const points=f.map(i=>verts[i]);const depth=points.reduce((n,p)=>n+p[2],0)/4;
      const l=Math.max(0,Math.min(1,(depth+2.9)/6));
      const ridge=Math.abs(points[1][1]-points[0][1])/(1+Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1])); const light=l*(.5+.5*ridge); return {points,depth,fill:'rgb('+[9+38*light,23+63*light,25+55*light].map(Math.round)+')',stroke:'rgb('+[48+157*light,83+164*light,78+152*light].map(Math.round)+')'};
    }).sort((a,b)=>a.depth-b.depth);
  }
  const api={model,project};
  if(typeof module!=='undefined')module.exports=api;else scope.CuriosityCore=api;
})(globalThis);

