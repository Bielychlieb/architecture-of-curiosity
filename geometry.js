(function(scope){
'use strict'
const {sin,cos,cosh,PI,hypot}=Math,T=2*PI
const modes=['Wireframe','Solid','Translucent','Point cloud','Construction']
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
const sub=(p,q)=>p.map((a,i)=>a-q[i])
const unit=p=>{const d=hypot(...p);return p.map(x=>x/d)}
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const radial=(u,r,z)=>[r*cos(u),r*sin(u),z]
const tubeEq='S = C(t) + r (N cos v + B sin v)'
const tubeDomain='t, v ∈ [0, 2π] · N and B span the normal plane.'
const registry=[
 {id:'trefoil',name:'Trefoil knot',type:'Closed curve · (2, 3) torus knot',tube:true,
 params:[['r','Tube radius',.12,.48,.01,.36]],view:[.34,.32],rate:.13,
 curve:t=>radial(2*t,2+.79*cos(3*t),1.18*sin(3*t)),
 eq:['q = 2 + 0.79 cos(3t)','C(t) = (q cos(2t), q sin(2t), 1.18 sin(3t))',tubeEq],domain:tubeDomain,
 text:'Trace one closed curve around a torus. It winds twice around the central axis and three times around the tube. A circle swept along the curve gives the knot its thickness.'},
 {id:'torus',name:'Torus',type:'Closed orientable surface',view:[.18,.91],rate:.17,wrap:true,
 params:[['R','Major radius',1.4,3,.05,2],['r','Minor radius',.22,1.15,.01,.72]],
 point:(u,v,{R,r})=>radial(u,R+r*cos(v),r*sin(v)),
 eq:['x = (R + r cos v) cos u','y = (R + r cos v) sin u','z = r sin v'],domain:'u, v ∈ [0, 2π] · R > r > 0',
 text:'Revolve a circle of radius r around an axis at distance R from its centre. Increase r to see the central opening shrink.'},
 {id:'eight',name:'Figure-eight knot',type:'Closed curve · four-crossing knot',tube:true,view:[-.2,.63],rate:-.12,
 params:[['r','Tube radius',.08,.29,.01,.23]],
 curve:t=>radial(3*t,2+cos(2*t),sin(4*t)),
 eq:['q = 2 + cos(2t)','C(t) = (q cos(3t), q sin(3t), sin(4t))',tubeEq],domain:tubeDomain,
 text:'The centreline has a minimum of four crossings in a plane diagram. Rotate the view to see which strand passes above the other.'},
 {id:'mobius',name:'Möbius strip',type:'Non-orientable · one boundary',view:[-.8,.92],rate:.14,
 params:[['R','Ring radius',1.7,3,.05,2],['w','Strip width',.4,2.6,.05,1.85]],
 point:(u,v,{R})=>radial(u,R+v*cos(u/2),v*sin(u/2)),range:({w})=>[-w/2,w/2],
 eq:['x = (R + v cos(u/2)) cos u','y = (R + v cos(u/2)) sin u','z = v sin(u/2)'],domain:'u ∈ [0, 2π] · v ∈ [−w/2, w/2]',
 text:'A single half-twist reverses the width coordinate at the join. Follow an edge through the seam and it continues along what looked like the opposite edge.'},
 {id:'helicoid',name:'Helicoid',type:'Ruled minimal surface · finite patch',view:[.58,1.12],rate:.21,
 params:[['p','Pitch per turn',.8,2.4,.05,1.65],['R','Radius',1.1,2.8,.05,1.9],['n','Turns',1,3,.25,2]],
 point:(u,v,{p})=>radial(u,v,p*u/T),range:({R})=>[-R,R],span:({n})=>[-PI*n,PI*n],
 eq:['x = v cos u','y = v sin u','z = p u / (2π)'],domain:'u ∈ [−πn, πn] · v ∈ [−R, R]',
 text:'Rotate a straight line as it rises along an axis. Each full turn raises it by p. The rectangular parameter domain shows a finite part of the surface.'},
 {id:'catenoid',name:'Catenoid',type:'Minimal surface of revolution · finite band',view:[.21,1.17],rate:.16,
 params:[['a','Neck radius',.9,1.9,.05,1.15],['h','Height',1.4,4,.05,3.5]],
 point:(u,v,{a})=>radial(u,a*cosh(v/a),v),range:({h})=>[-h/2,h/2],
 eq:['x = a cosh(v/a) cos u','y = a cosh(v/a) sin u','z = v'],domain:'u ∈ [0, 2π] · v ∈ [−h/2, h/2]',
 text:'Revolve a catenary around the vertical axis. At v = 0 the radius is a. Away from that waist, the hyperbolic cosine controls the widening.'},
 {id:'klein',name:'Klein bottle',type:'Closed non-orientable immersion',wrap:true,view:[-.41,.92],rate:.12,
 params:[['R','Ring radius',1.8,3.4,.05,2.25],['a','Section scale',.45,1.1,.05,.94]],
 point:(u,v,{R,a})=>radial(u,R+a*(cos(u/2)*sin(v)-sin(u/2)*sin(2*v)),a*(sin(u/2)*sin(v)+cos(u/2)*sin(2*v))),
 eq:['A = a sin v,   B = a sin(2v)','q = R + A cos(u/2) − B sin(u/2)','x = q cos u,   y = q sin u','z = A sin(u/2) + B cos(u/2)'],domain:'u, v ∈ [0, 2π] · (2π, v) joins (0, −v) modulo 2π',
 text:'Carry a figure-eight section around a circle while turning it halfway. The resulting surface has no boundary. In three dimensions this immersion intersects itself along a circle.'}
]
for(const g of registry){
 g.modes=modes
 g.defaults=Object.fromEntries(g.params.map(([k,,,,,v])=>[k,v]))
}
// Minimal rotation between successive tangents, then distribute the residual
// rotation over the loop to match the first and last normal planes exactly.
function frames(curve,U){
 const ts=[],ns=[],centres=[]
 for(let i=0;i<=U;i++){
 const t=T*i/U
 centres.push(curve(t))
 const b=unit(sub(curve(t+.00001),curve(t-.00001)))
 ts.push(b)
 if(!i){ns.push(unit(cross(b,[0,0,1])));continue}
 const a=ts[i-1],n=ns[i-1],s=dot(n,b)/(1+dot(a,b))
 ns.push(unit(n.map((x,j)=>x-s*(a[j]+b[j]))))
 }
 const residual=Math.atan2(dot(ts[0],cross(ns[U],ns[0])),dot(ns[U],ns[0]))
 return ns.map((n,i)=>{
 const a=residual*i/U,k=cross(ts[i],n),N=n.map((x,j)=>x*cos(a)+k[j]*sin(a))
 return {C:centres[i],T:ts[i],N,B:cross(ts[i],N)}
 })
}
function generate(g,p,U,V,reuse){
 const count=(U+1)*(V+1)
 const mesh=reuse&&reuse.U===U&&reuse.V===V?reuse:{U,V,xyz:new Float32Array(count*3),centres:new Float32Array(3*(U+1)),faces:[],normals:new Float32Array(3*U*V)}
 const {xyz,faces,normals,centres}=mesh
 const build=!faces.length
 const frame=g.tube?frames(g.curve,U):null
 const [u0,u1]=g.span?.(p)||[0,T],[v0,v1]=g.range?.(p)||[0,T]
 let bound=0
 for(let i=0;i<=U;i++){
 const u=u0+(u1-u0)*i/U,F=frame?.[i]
 const base=F?F.C:g.point(u,(v0+v1)/2,p)
 centres.set(base,i*3)
 for(let j=0;j<=V;j++){
 const v=v0+(v1-v0)*j/V
 const P=F?F.C.map((x,k)=>x+p.r*(cos(v)*F.N[k]+sin(v)*F.B[k])):g.point(u,v,p)
 const k=i*(V+1)+j
 xyz.set(P,3*k);bound=Math.max(bound,dot(P,P))
 if(build&&i<U&&j<V)faces.push({a:k,b:k+V+1,c:k+V+2,d:k+1,i,j,index:i*V+j,z:0})
 }
 }
 for(const f of faces){
 const at=k=>xyz.subarray(3*k,3*k+3)
 normals.set(unit(cross(sub(at(f.c),at(f.a)),sub(at(f.d),at(f.b)))),f.index*3)
 }
 mesh.bound=Math.sqrt(bound);mesh.frame=frame;mesh.count=count
 return mesh
}
const api={registry,generate,frames}
if(typeof module==='object')module.exports=api
else scope.Geometry=api
})(globalThis)


