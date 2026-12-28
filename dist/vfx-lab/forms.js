import * as T from '../lib/three.module.min.js'
const {sin,cos,PI}=Math, tau=2*PI, sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>sat(x)**2*(3-2*sat(x))
export function instrument(scene,kind,hex){
 const root=new T.Group();scene.add(root)
 const cl=new T.Color(hex), mats=[cl.clone().multiplyScalar(.64),cl.clone().multiplyScalar(1.4),cl.clone().lerp(new T.Color(0xfffaf0),.77),new T.Color(0xffbd64)].map(color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.34,metalness:.28,roughness:.26,side:T.DoubleSide}))
 const ball=new T.IcosahedronGeometry(1,1), cube=new T.BoxGeometry(), objs=[],paths=[]
 let count,cur
 function solid(geo,mat,x,y,z,a,b=a,c=a,angle=0){
  let m=objs[count++]
  if(!m){m=new T.Mesh(geo,mats[mat]);objs.push(m);root.add(m)}
  m.visible=true;m.material=mats[mat];m.geometry=geo;m.position.set(x,y,z);m.scale.set(a,b,c);m.rotation.set(0,angle,0);return m
 }
 const orb=(...p)=>solid(ball,...p),box=(...p)=>solid(cube,...p)
 // Extrude a tapered 3D cross section into a reusable buffer. Transport its side vector along the source path.
 function tube(fn,w,mat=1,ell=.65){
  let o=paths[cur++],n=34,m=6
  if(!o){
   const g=new T.BufferGeometry(),idx=[]
   g.setAttribute('position',new T.BufferAttribute(new Float32Array((n+1)*m*3),3).setUsage(T.DynamicDrawUsage))
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    let a=i*m+j,b=i*m+(j+1)%m;idx.push(a,b,a+m,b,b+m,a+m)
   }
   g.setIndex(idx);o=new T.Mesh(g,mats[mat]);paths.push(o);root.add(o);o.frustumCulled=false
  }
  o.visible=true;o.material=mats[mat]
  let attr=o.geometry.attributes.position,up=new T.Vector3(0,1,0),p=new T.Vector3(),d=new T.Vector3(),side=new T.Vector3()
  for(let i=0;i<=n;i++){
   const t=i/n;p.fromArray(fn(t));d.fromArray(fn(Math.min(1,t+.001))).sub(new T.Vector3().fromArray(fn(Math.max(0,t-.001)))).normalize()
   if(Math.abs(d.dot(up))>.995)up.set(1,0,0)
   side.crossVectors(d,up).normalize();up.crossVectors(side,d).normalize()
   const r=w*(.08+.92*sin(PI*t)**.62)
   for(let j=0;j<m;j++){
    let a=tau*j/m,c=r*cos(a),s=ell*r*sin(a)
    attr.setXYZ(i*m+j,p.x+c*up.x+s*side.x,p.y+c*up.y+s*side.y,p.z+c*up.z+s*side.z)
   }
  }
  attr.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 function paint(t){
  count=cur=0
  const a=t*tau,p=ease(t),r=sin(PI*t),x=4*p-2
  const ring=(x,y,z,d,w,m,start=0,end=tau)=>tube(u=>[x+d*cos(start+u*end),y,z+d*sin(start+u*end)],w,m)
  function ray(end,start=[0,.17,0],w=.04,m=2){tube(u=>end.map((v,i)=>v*u+(1-u)*start[i]),w,m)}
  function each(n,fn){for(let i=0;i<n;i++)fn(i,i*tau/n)}
  switch(kind){
   case 'ink':case 'wave':
    each(8,(j,b)=>tube(u=>{
     let q=(1-u)*1.82+(.3*sin(a+u*5)+b*.12),v=sin(u*PI)
     return [kind==='ink'?-x+2.9*(u-.5):x-1.75*u,.27+v*(.94+.44*cos(q))+.066*j,.88*sin(3*u+a)+.14*j-.6]
    },j===0?.36:j===2?.23:.05,[0,1,1,2,1,0,2,3][j],.5))
    each(37,(j,b)=>{let v=(j*.618+t)%1;orb(j%4,(kind==='ink'?-x:x)+1.48*cos(b),.17+sin(PI*v)*(1.2+.44*sin(j*31)),sin(b),.028,.074,.028)})
    break
   case 'wheel':solid(ball,1,x,.72,0,.63,.63,.117);each(14,(i,b)=>box(2,x+.63*cos(b-a),.72+.63*sin(b-a),0,.2,.11,.115).rotation.z=b-a);ray([x,.04,0],[-2,.04,0],.094,3);break
   case 'pages':case 'volley':each(3,i=>{let v=kind==='pages'?p:(t*3+i/3)%1;let q=[4*v-2,.21+sin(v*PI)*.76,(i-1)*v*1.55];ray(q,[-2,.2,0],.065,1);if(kind==='pages')each(2,j=>box(2,...q,.61,.045,.42).rotation.x=(j*2-1)*(.72+.46*sin(a*3)));else orb(3,...q,.14)});break
   case 'rain':each(3,i=>{let h=ease((t-i*.24)*5);box(0,1.35*(i-1),.04,0,.8,.055,3.8);each(22,j=>{let v=(j*.31+4*t)%1;orb(2,1.35*(i-1)+.34*cos(j*4),2*(1-v),1.8*sin(j*17),.015*h,.19*h,.015*h)})});break
   case 'tow':case 'cord':each(2,i=>{const s=i*2-1;let e=[x-1.5,.23,s*1.1];tube(u=>[x-u*1.5,.2+.44*sin(u*PI)*(1-p),u*s*1.1],.056,3);if(kind==='tow')ring(...e,.42,.139,1);else orb(1,...e,.153)});orb(2,x,.18,0,.22);break
   case 'claw':case 'eclipse':each(2,(i,b)=>{let d=1.94-p*.91;ring(0,.17,0,d,.18,1,b-.98+t*.43,2.24);if(kind==='claw')each(4,j=>orb(2,d*cos(b-.88+.5*j+t*.43),.41,d*sin(b-.88+.5*j+t*.43),.19,.29,.19))});break
   case 'echo':case 'print':each(3,i=>{let u=kind==='print'?i*1.3-1.3:x-i*.71;each(12,j=>box(j%3,u,.16+j*.13,.28*sin(i*5),.56+.22*cos(j*5+a),.074,.13));ring(u,.07,.28*sin(i*5),.55,.037,2)});break
   case 'seam':case 'fence':each(2,i=>{orb(3,4*i-2,.7,0,.075,.78,.075);tube(u=>[4*u-2,.49+(2*i-1)*sin(10*PI*u)*(.5-.42*p),.09*sin(u*PI*13)],.05,1+i)});if(kind==='fence')each(11,j=>box(1,j*.37-1.85,.11+p*.35,0,.29,p,.14));break
   case 'prism':case 'arc':{
    let last=[-2,.31,1];each(3,i=>{let to=[-1+1.4*i,.55,(i%2?1:-1)*.9];box(1,...to,.1,1,.9,.74);tube(u=>[last[0]*(1-u)+to[0]*u,last[1]*(1-u)+to[1]*u+(kind==='arc'?.13*sin(71*u+2*a)*sin(PI*u):0),last[2]*(1-u)+to[2]*u],.045,2);last=to});break}
   case 'bell':ring(0,.29,0,.2+1.9*r,t<.5?.2:.065,t<.5?1:2);orb(3,0,.48,0,.2,.48,.2);break
   case 'coins':case 'shards':each(8,(i,b)=>{let x0=1.99*cos(b),z0=1.94*sin(b),dst=kind==='coins'?0:x0*.45;let v=[dst*p+x0*(1-p),.34+.45*r,z0*(1-p)];ray(v,[x0,.1,z0],.03,2);if(kind==='coins')orb(3,...v,.18,.18,.044,a*3);else box(1,...v,.44,.11,.09,b)});break
   case 'hats':each(3,(i,b)=>{let h=1.4*cos(b),k=1.4*sin(b);ring(h,.34,k,.54,.085,1);orb(0,h,.17,k,.44,.24,.44);if(!i&&t>.8)each(2,j=>orb(2,h+j*.22-.11,.36,k,.081,.51,.081))});break
   case 'quilt':case 'rook':each(4,(i,b)=>{let q=b+PI/4,h=1.86*cos(q),k=1.86*sin(q);if(kind==='rook')box(1,1.64*cos(b),.35,1.64*sin(b),.28,.65,1.96,-b);else {box(0,h/2,.06,k/2,1.27,.095,1.27);orb(2,h,.08+1-ease(4*t-i),k,.135)}});break
   case 'bloom':each(11,i=>{let q=(i-5)*.21;tube(u=>[u*2.4*cos(q)-1,.14+sin(PI*u)*p*(.5+cos(q)),u*2.4*sin(q)],.162,1+i%2)});break
   case 'orbit':case 'dial':ring(0,.15,0,1.72,.058,1);each(12,(i,b)=>orb(2,1.7*cos(b),.21,1.7*sin(b),.044,.16,.044));if(kind==='dial')ray([1.65*sin(a),.27,1.65*cos(a)],[0,.27,0],.084,3);else each(4,(i,b)=>orb(1,1.7*cos(b+2*a),.36,1.7*sin(b+2*a),.23));break
   case 'fire':each(20,(i,b)=>tube(u=>[x-u*.78+.19*sin(b*4+a*3+u*4),.08+u*(1+.37*sin(4*b+a*3)),i*.19-1.89],.14,i%2?1:3));break
   case 'frost':case 'funnel':tube(u=>{let v=2.1*(1-u),q=17*u-a;return [v*cos(q),kind==='funnel'?1.85*(1-u):.22+.15*sin(q),v*sin(q)]},.15,1);orb(3,0,.2,0,.19);break
   case 'wall':each(15,i=>{let u=(i-7)*.16,h=ease(t*3-i/8)*(.92+.36*sin(i*37));box(i%2,1.99*cos(u)-1,h/2,1.99*sin(u),.39,h,.32,-u)});break
   case 'weight':ray([2*cos(a),.4,2*sin(a)],[0,.74,0],.061,2);orb(1,2*cos(a),.4,2*sin(a),.35);ring(0,.34,0,2,.08,3,a-1.85,1.85);break
   case 'dive':each(2,i=>tube(u=>[(2*i-1)*1.71*u,.14+(1-t)*1.48+sin(u*PI)*.88,u-.5],.25,1));ring(0,.035,0,.7,.048,2);break
   default:throw Error('Unknown form '+kind)
  }
  objs.slice(count).forEach(o=>o.visible=false);paths.slice(cur).forEach(o=>o.visible=false)
 }
 return {root,paint,dispose(){root.removeFromParent();[ball,cube,...mats,...paths.map(p=>p.geometry)].forEach(o=>o.dispose())}}
}
