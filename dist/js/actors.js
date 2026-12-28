import {smudgeActor} from './smudge.js'
// NOMEN | Character assembly and performance.
import {embellish} from './costumes.js'
// The silhouette is composed in a +Z facing bind pose. One draw per animated joint.
import * as THREE from 'three'
import maquettes from './maquettes.js'
function sculpt(o,key,color,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 const g=primitive('sculpt'+key+(w<0?'mirror':''),()=>{
  const [pos,norm,f]=maquettes[key]
  const mesh=new THREE.BufferGeometry()
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  mesh.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3))
  if(w<0){const idx=f.slice();for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];mesh.setIndex(idx)}else mesh.setIndex(f)
  return mesh
 })
 part(o,g,color,x,y,z,w,h,d,rx,ry,rz)
}
const {sin,cos,PI,abs,max,min,sqrt}=Math, TAU=2*PI
const ink=0x272135,blue=0x204cca,ivory=0xfff2cf,amber=0xffb126,gold=0xe08b2a,red=0xda283b,copper=0x8a4830,sea=0x4fe3d9,pink=0xff769d,silver=0xbeddde,plum=0x561e58,skin=0xffbd89,porcelain=0xffdec3,tan=0xad5c37,dark=0x713828,white=0xfff9ed,navy=0x22204b,green=0x306b52
const V=(...v)=>new THREE.Vector3(...v),Y=V(0,1,0),geo=new Map(),colors=new Map()
function primitive(k,f){if(!geo.has(k))geo.set(k,f());return geo.get(k)}
const glass=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
const prototypes=new Map()
function joint(parent,name,x=0,y=0,z=0){
 const o=new THREE.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
}
const pt=V(),norm=V(),temp=new THREE.Matrix4(),rot=new THREE.Quaternion(),normalMatrix=new THREE.Matrix3()
function part(o,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
 if(!colors.has(c))colors.set(c,new THREE.Color(c))
 const col=colors.get(c),a=g.attributes.position,n=g.attributes.normal,I=g.index
 const {p,N,C,F}=o.raw??={p:[],N:[],C:[],F:[]},base=p.length/3
 temp.compose(V(x,y,z),typeof rx==='number'?rot.setFromEuler(new THREE.Euler(rx,ry,rz)):rx,V(w,h,d))
 normalMatrix.getNormalMatrix(temp)
 for(let i=0;i<a.count;i++){
   pt.fromBufferAttribute(a,i).applyMatrix4(temp);norm.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize()
   p.push(pt.x,pt.y,pt.z);N.push(norm.x,norm.y,norm.z)
   const tone=.91+.09*norm.y
   C.push(col.r*tone,col.g*tone,col.b*tone)
 }
 if(I)for(let i=0;i<I.count;i++)F.push(base+I.array[i])
 else for(let i=0;i<a.count;i++)F.push(base+i)
}
function bake(o){
 for(const child of o.children)bake(child)
 if(!o.raw)return
 const {p,N,C,F}=o.raw,g=new THREE.BufferGeometry()
 for(const [k,a] of [['position',p],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3))
 g.setIndex(F);g.computeBoundingSphere()
 o.add(new THREE.Mesh(g,glass));delete o.raw
}
function ball(o,c,x,y,z,w,h=w,d=w,...r){
 const k=detail?max(w,h,d)>.95?24:max(w,h,d)>.32?14:10:max(w,h,d)>.95?16:max(w,h,d)>.43?10:7
 part(o,primitive('o'+k,()=>new THREE.SphereGeometry(1,k,k*.5+1)),c,x,y,z,w,h,d,...r)
}
function box(o,c,x,y,z,w,h,d,...r){part(o,primitive('box',()=>new THREE.BoxGeometry()),c,x,y,z,w,h,d,...r)}
function cyl(o,c,x,y,z,b,t,h,n=10,...r){if(detail&&n>=8)n=max(n,max(t,b)>.81?25:14);part(o,primitive([b,t,n].join(),()=>new THREE.CylinderGeometry(t,b,1,n,1)),c,x,y,z,1,h,1,...r)}
function ring(o,c,x,y,z,r,b,...a){part(o,primitive('r'+r+','+b+detail,()=>new THREE.TorusGeometry(r,b,detail?8:5,detail?r>1?36:24:18)),c,x,y,z,1,1,1,...(a.length?a:[PI/2]))}
function bar(o,c,a,b,r,t=r,n=7){
 const v=V(...b).sub(V(...a)),l=v.length()
 cyl(o,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,t,l,n,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()))
}
function line(o,c,r,...p){for(let i=1;i<p.length;i++)bar(o,c,p[i-1],p[i],r,r,5)}
function fold(o,c,...ps){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps.flat(),3))
 let F=[];for(let i=1;i<ps.length-1;i++)F.push(0,i,i+1);g.setIndex(F);g.computeVertexNormals();part(o,g,c,0,0,0,1,1,1)
}
function gem(o,c,x,y,z,w,h=w,d=w,...r){part(o,primitive('gem',()=>new THREE.OctahedronGeometry()),c,x,y,z,w,h,d,...r)}
function tassel(o,c,x,y,z,l){
 bar(o,gold,[x,y,z],[x,y-.31*l,z],.048)
 ball(o,amber,x,y-.32*l,z,.17);bar(o,c,[x,y-.4*l,z],[x,y-l,z],.11,.29)
}
function bow(o,c,x,y,z,w){
 for(const s of [-1,1]){ball(o,c,x+s*w*.48,y+.13*w,z,.56*w,.35*w,.22*w,0,0,s*.44)
 bar(o,c,[x,y,z],[x+s*.51*w,y-.95*w,z+.09],w*.08,w*.21,4)}
 ball(o,amber,x,y,z+.2,w*.26)
}
function spikes(o,c,x,y,z,r,n=8){
 for(let i=0;i<n;i++){
 const a=i/n*TAU,v=sin(a),u=cos(a)
 bar(o,c,[x+r*v*.62,y,z+r*u*.62],[x+r*(1.09*v+.18),y+r*(i%2?.82:1.1),z+r*u*1.13],r*.5,0)
 }
}
// Fabric and ink use the same continuous surfaces as our sculpted organic forms.
// Local coordinates are kept on each joint, so these can be baked into the shared mesh.
let detail=true
const swatches=new Map()
function tone(c,v) {
 let id=c+'@'+v
 if(!swatches.has(id))swatches.set(id,new THREE.Color(c).multiplyScalar(v).getHex())
 return swatches.get(id)
}
function patch(o,c,U,V,pt,flip=false){
 const p=[],f=[],palette=[]
 for(let y=0;y<=V;y++)for(let x=0;x<=U;x++){
  const u=x/U,v=y/V,a=pt(u,v)
  p.push(a[0],a[1],a[2]);if(a[3]!==undefined)palette.push(a[3])
  if(y<V&&x<U){
   const i=y*(U+1)+x,k=i+U+1
   if(flip)f.push(i,k,i+1,k,k+1,i+1);else f.push(i,i+1,k,k,i+1,k+1)
  }
 }
 const mesh=new THREE.BufferGeometry()
 mesh.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
 mesh.setIndex(f);mesh.computeVertexNormals()
 const offset=o.raw?.C.length||0
 part(o,mesh,c,0,0,0,1,1,1)
 if(palette.length){
  const colors=o.raw.C
  for(let i=0;i<palette.length;i++){
   let d=palette[i];for(let k=0;k<3;k++)colors[offset+3*i+k]*=d
  }
 }
}
// A tapered swept curve with transported frame, also used for eyelids and calligraphic seams.
function stroke(o,c,path,radii,width=1,steps=2,round=6,axis=[0,0,1]){
 const curve=new THREE.CatmullRomCurve3(path.map(v=>V(...v))),N=max(path.length-1,(path.length-1)*(detail?steps:1)),K=detail?round:max(4,round-3)
 const v=V(...axis),u=V(),start=V(),tangent=V()
 let radius=0
 patch(o,c,K,N,(a,b)=>{
   if(a===0){
    curve.getPoint(b,start);curve.getTangent(b,tangent)
    u.crossVectors(v,tangent)
    if(u.lengthSq()<1e-6)u.crossVectors( Y,tangent )
    u.normalize();v.crossVectors(tangent,u).normalize()
    if(typeof radii==='number')radius=radii
    else {const j=b*(radii.length-1),i=j|0;radius=radii[i]+(j-i)*((radii[i+1]??radii[i])-radii[i])}
   }
   const r=max(.001,radius),x=r*cos(a*TAU),y=r*width*sin(a*TAU)
   return [start.x+x*u.x+y*v.x,start.y+x*u.y+y*v.y,start.z+x*u.z+y*v.z,.93+.07*cos(a*TAU)]
 })
}
function edge(o,c,a,b,r,t=r,width=1,steps=1){
 stroke(o,c,[a,b],[r,t],width,steps,8)
}
function wrapped(o,c,pts,rs,flat=.7,light=1.55){
 stroke(o,c,pts,rs,flat,3,8)
 if(detail)stroke(o,tone(c,light),pts.map(([x,y,z],i)=>[x+.28*rs[i],y,z+.956*flat*rs[i]]),rs.map(r=>.109*r),.42,3,4)
}
function textile(o,c,U,V,P,flip=false){
 // Same front and back on the circular seam. Points supplied bottom-to-top.
 patch(o,c,U,V,(tu,v)=>P(TAU*tu,v),flip)
}
function stitch(o,c,P,r=.03,n=48){
 stroke(o,c,Array.from({length:(detail?n:n/2)+1},(_,i)=>P(TAU*i/(detail?n:n/2))),r,1,1,5,[0,1,0])
}
// Interpolate the actual Blender face rather than a generic oval, keeping facial
// lines in contact with the cheeks in profile and from oblique angles.
const faceRows=maquettes.portrait[0],rowSize=86*3
function surface(x,y){
 x=abs(x)
 let i=rowSize
 while(i<faceRows.length-rowSize&&faceRows[i+1]<y)i+=rowSize
 const t=(y-faceRows[i-rowSize+1])/(faceRows[i+1]-faceRows[i-rowSize+1])
 const at=k=>{
  let a=k+3
  while(a<k+29*3&&faceRows[a]<x)a+=3
  const f=min(1,(x-faceRows[a-3])/(faceRows[a]-faceRows[a-3]))
  return faceRows[a-1]+f*(faceRows[a+2]-faceRows[a-1])
 }
 const z=at(i-rowSize)
 return z+(at(i)-z)*t
}
function face(o,c,name,hairColor){
 const deep=c===dark||c===tan,sm=name==='Smudge',shaded=deep?0x4a1421:0x752235
 const iris=['Skim','Pip & Gulp','April','Fen','Moss','Sola','Panna'].includes(name)?0x007d78:['Iris','Paige','Tess','Hocus'].includes(name)?0x713b9b:sm?0xa95819:0x91411f
 const proud=['Sola','Mara','Oriel','Vitra','Iris','Rivet','Check','Nell','Corvin'].includes(name)
 const beam=['Smudge','Fen','Slice','Ducky','Sizzle','Pip & Gulp','Rally'].includes(name)
 const sleepy=['Snooze','Orris','Oriel','Moss'].includes(name)
 const mature=['Orris','Nana Nix','Sizzle','Ducky','Check','Smudge','Corvin','Hocus','Jolt'].includes(name)
 const ci=0x281321,eyeliner=sm?0x180c18:0x241827
 const base=o.raw?.p.length||0
 sculpt(o,detail?'portrait':'portraitLite',c)
 let {p,C}=o.raw
 const g=(x,y,a,b)=>Math.exp(-(x*x/(a*a)+y*y/(b*b)))
 for(let i=base;i<p.length;i+=3){
  const x=abs(p[i]),y=p[i+1],z=p[i+2]
  if(z<0)continue
  const blush=g(x-.728,y+.332,.338,.159)+.5*g(x,y+.313,.145,.124),socket=g(x-.545,y-.115,.45,.26)
  const glow=.88+.21*z-.17*socket-.2*max(0,y-.42)
  C[i]*=glow*(1+.16*blush);C[i+1]*=glow*(1-.41*blush-.24*socket);C[i+2]*=glow*(1-.3*blush-.11*socket)
 }
 // Eyelids carry the iris geometry. Their pivot is exactly the lash line.
 const eye=joint(o,'eyelids',0,-.055,0)
 const mark=(x,y,d=.018)=>[x,y,surface(x,y)+d]
 const paint=(color,a,b,w=.03,w2=.01)=>stroke(o,color,[mark(...a),mark(...b)],[w,w2],.73,3)
 for(const s of [-1,1]){
  ball(o,c,s*1.132,-.186,-.016,.243,.366,.173,0,0,-.42*s)
  ball(o,tone(c,.49),s*1.201,-.172,.107,.112,.215,.048,0,0,-.48*s)
  stroke(o,c,[[1.14*s,-.31,.154],[1.2*s,-.12,.167],[1.289*s,-.049,.145]],[.01,.051,.01])
  const w=sm?.35:.32,f=sm?.115:mature?.157:proud?.164:.218
  const baseline=t=>-.057+.09*t+.018*(sm?s:0)
  const along=(t,v,d=.057)=>{
   let x=s*(.523+t*w),zz=sqrt(max(0,1-t*t))
   let y=baseline(t)+v*zz*f
   return [x,y+.055,surface(x,y)+d+.073*(1-t*t)*(1-v*v)]
  }
  if(!sleepy){
   patch(eye,0xfff3dc,detail?18:10,5,(u,v)=>along(2*u-1,(v-.418)*1.69,.06),s<0)
   // Crop iris at the lower lid for a confident expression.
   const center=sm?-.166:-.072
   const irisDisk=(color,r,z,offset=0)=>patch(eye,color,detail?18:12,4,(u,v)=>{
      const a=u*TAU,t=center+sin(a)*r*v,vv=offset+.94*cos(a)*r*v*w/f
      const q=along(t,max(-.685,min(.926,vv)),z);q.push(.84+.57*max(0,-vv))
      return q
   },s<0)
   irisDisk(ci,mature?.404:.485,.077)
   irisDisk(iris,mature?.337:.409,.087,-.026)
   irisDisk(0x251421,mature?.213:.26,.098,.105)
   const pt=along(center-.108*s,.392,.132)
   ball(eye,white,...pt,sm?.033:.046,sm?.033:.046,.019)
   stroke(eye,eyeliner,[-1,-.76,-.35,.06,.5,.89,1,1.243].map(t=>along(t,1,.089)),[.009,.021,.034,.044,.046,.043,.03,.001],.62,2,5)
   stroke(eye,eyeliner,[.18,.48,.796,1.03].map(t=>along(t,-.71,.081)),[.002,.016,.021,.03],.6)
   if(!mature)for(let j=0;j<2;j++)stroke(eye,ci,[along(.6+j*.21,1,.088),along(.844+j*.202,1.27,.083),along(.928+j*.203,1.88,.081)],[.025,.017,.001],.68)
  }else stroke(o,eyeliner,[mark(.195*s,-.069),mark(.497*s,-.149),mark(.771*s,-.045),mark(.923*s,.017)],[.01,.046,.047,.002],.74,3)
  const lift=sm?s<0?.085:-.112:proud?-.062:.025
  stroke(o,mature?ci:0x452034,[mark(.205*s,.285+lift),mark(.357*s,.337+lift),mark(.674*s,.405+lift*.62),mark(.894*s,.34+lift*.56),mark(.969*s,.274+lift*.32)],[.021,mature?.095:.063,mature?.081:.044,.024,.003],.637,3,7)
  paint(shaded,[s*.058,-.386,.012],[s*.163,-.394,.011],.014,.007)
  if(!deep&&!mature&&detail)for(const k of [0,1,2])paint(0xda766b,[s*(.662+.072*k),-.303],[s*(.631+.074*k),-.371],.01,.005)
 }
 if(sm){
  for(const [i,c] of [0x173690,0xfff7df,0x214bc6].entries()){
   const pts=[[-1.07,-.402],[-.879,-.327],[-.74,-.266],[-.56,-.219]].map(([x,y],j)=>mark(x+i*.029,y-i*.091,.039))
   stroke(o,c,pts,[.005,.081,.071,.004],.43,3)
  }
 }
 const W=beam?sm?.539:.432:proud?.333:.289
 const arc=(t,v,offset=.025)=>{
   const x=t*W,y=-.66+(sm?.054:.012)*t+(beam?.128:proud?.118:.091)*t*t+v*(1-t*t)*(beam?.168:.061)
   return [x,y,surface(x,y)+offset]
 }
 const strip=(color,from,to,d=.031)=>patch(o,color,detail?23:12,3,(u,v)=>arc(2*u-1,from+(to-from)*v,d))
 strip(shaded,-1,.64)
 if(beam){strip(0x311222,-.75,.51,.044);strip(0xfff3dc,-.324,.509,.058)}
 stroke(o,deep?0xbc5940:0xf68874,[-.76,-.34,.16,.64].map(x=>arc(x,-1.11,.038)),[.001,.039,.036,.001],.69)
 if(detail&&!mature)paint(0xffe5d1,[-.101,-.725],[.034,-.725],.019,.009)
}
function hair(o,c,round=false,bob=false){
 const who=o.castName,blunt=['Paige','Oriel','Iris','April'].includes(who),silk=['Sola','Check','Corvin','Nell','Skim','Rivet','Nana Nix'].includes(who)
 const warm=tone(c,.69)
 ball(o,warm,0,.688,-.288,1.37,1.054,1.303)
 if(blunt){
  // Sculpted pageboy cut with a single connected fringe.
  const A=.96,end=TAU-A,rad=who==='Iris'?2.046:who==='Paige'?1.889:1.571
  const strand=(t,v)=>{
   const a=A+t*(end-A),y=-1.147+2.22*v-.146*cos(a*3)
   const r=rad-(rad-1.178)*v+.024*sin(32*a)
   return [r*sin(a),y,r*cos(a)-.087,.81+.21*v+.13*sin(a*12)]
  }
  patch(o,c,detail?60:23,6,strand)
  patch(o,warm,detail?60:23,2,(u,v)=>{const [x,y,z]=strand(u,0);return [x*(1-.53*v),y+.273*v,z*(1-.53*v)]},true)
  for(let k=0;k<=16;k++){
   const mid=k/16
   stroke(o,k%4===0?tone(c,1.89):warm,[.97,.67,.28,.01].map(t=>strand(mid,t).slice(0,3)),[.018,.026,.018,.011],.68)
  }
  for(let i=0;i<=10;i++){
   const a=(i-5)*.18,dx=sin(a),dz=cos(a)
   wrapped(o,i%4===1?tone(c,1.24):c,[[.298*dx,1.655,.299*dz],[1.083*dx,1.378,1.071*dz],[1.302*dx,.742,1.204*dz],[1.321*dx,.463-.07*sin(i*2),1.212*dz]],[.142,.276,.183,.088],.758,1.46)
  }
  return
 }
 if(silk){
  for(let s of [-1,1])for(let i=0;i<6;i++){
   const a=i*.451+.192,x=s*1.27*sin(a+.071),z=1.11*cos(a)-.229
   wrapped(o,i%3===0?tone(c,1.41):c,[[-.53,1.173,1.077],[.836*x,1.505,z*.762],[x*1.1,.888,z],[1.086*x,.306,-.61+.337*z],[.88*x,-.102,-1.204+.526*z]],[.094,.402,.364,.312,.126],.912)
  }
  for(const s of [-1,1])wrapped(o,c,[[s*.489,1.375,.862],[s*1.065,.771,.825],[s*1.177,.202,.507],[s*1.09,-.569,.576],[s*1.265,-.803,.71]],[.184,.275,.174,.079,.004],.66)
  return
 }
 if(round){
  for(let i=0;i<14;i++){
   const a=i*TAU/14,x=1.159*sin(a),z=1.078*cos(a),y=(z>.623?.95:.53)+.159*sin(6*a)
   const q=i%5===0?tone(c,.762):c
   ball(o,q,x,y,z,.543,.6,.527,0,a,.45*sin(a*4))
   const curls=Array.from({length:8},(_,k)=>{
    const h=k*.693,f=.579-k*.039
    return [x+f*sin(h)*cos(a)+.397*sin(a),y+f*cos(h),z+.41*cos(a)-f*sin(h)*sin(a)]
   })
   stroke(o,tone(c,1.34),curls,[.041,.079,.155,.171,.133,.136,.121,.006],1,2)
  }
  return
 }
 for(let i=0;i<16;i++){
  const a=i*TAU/16,x=sin(a),z=cos(a),front=z>.63
  const swish=front?.256:.108,y=front?.439:-.681-.265*cos(i*7)
  wrapped(o,i%5===0?tone(c,1.326):c,[[x*.531,1.519,z*.503],[x*1.113,1.301,z*1.021-.06],[x*1.325+swish*.61,.914,z*1.233-.083],[x*1.304+swish*.87,y+.211,z*1.234-.118],[x*1.419+swish,y,z*1.303-.166]],[.23,.416,.377,.213,.004],.88)
 }
}
const exquisite=['Paige','Tess','Oriel','Nell','Check','Sola','Panna','Hocus','Corvin','Vitra','Jolt','Penny','Gill','Rally','Iris','Snooze','Moss','Orris','Skim','Skip','April','Fen']
const broad=['Sizzle','Ducky','Rivet','Orris','Nana Nix','Pip & Gulp','Snooze']
const heels=['Tess','Paige','Rally','Iris','Penny','Vitra','Oriel','Sola','Panna','Nana Nix','Hocus','Gill','Mara','Fen','Skim','Slice','Skip','Corvin','Check','Moss']
function digitGrip(arm,s,c,open=false){
 const skin=tone(c,.938)
 if(open){
  ball(arm,c,0,-.082,-.04,.235,.382,.161,.3,.527*s)
  for(let k=-1.5;k<=1.5;k++){
   const x=k*.137,y=.78-.086*abs(k)
   stroke(arm,c,[[x*s,-.2,-.121],[x*1.28*s,-.423,-.112],[x*1.59*s,-y,.029],[(x*1.73-.039)*s,-y-.163,.184]],[.082,.079,.065,.039],1,3)
  }
  stroke(arm,c,[[-s*.13,.086,0],[-s*.281,-.128,.123],[-s*.427,-.234,.262],[-s*.507,-.23,.33]],[.127,.107,.086,.031],1,3)
 }else{
  ball(arm,skin,.069*s,.015,-.165,.344,.381,.24,.21,s*.631)
  for(let k=0;k<4;k++){
   const y=.283-.178*k
   stroke(arm,k===2?skin:c,[[s*.228,y,-.218],[s*.309,y,.047],[s*.198,y-.016,.242],[s*.01,y-.063,.283],[-s*.151,y-.135,.223]],[.105,.109,.101,.083,.052],.981,detail?3:1,7)
  }
  stroke(arm,c,[[-s*.136,.127,-.299],[-s*.299,.131,-.02],[-s*.286,.257,.223],[-s*.109,.151,.314],[-s*.011,.056,.331]],[.14,.141,.128,.098,.051],1,3)
 }
}
function limbs(name,{leg,arm,s,sc,hc,coat,sleeve,pants,shoe,w,left,grip}){
 if(name==='Toll')return bellLimbs(arm,leg,grip,s)
 const big=broad.includes(name),slim=exquisite.includes(name)
 const k=big?1.123:slim?.789:.93
 const striking=['Rally','April','Panna','Paige','Sola','Skim','Penny','Skip','Hocus','Vitra','Corvin','Iris','Smudge','Slice','Moss','Jolt','Check','Fen']
 const formal=heels.includes(name),legColor=['Rally','Panna','Paige','Sola'].includes(name)?sc:pants
 sculpt(leg,'leggy',legColor,0,0,0,s*k,1,k)
 if(name==='Smudge'){
  smudgeLeg(leg,s,sc)
 }else if(formal){
  const color=['Tess','Paige'].includes(name)?ink:name==='Rally'?0xe33135:shoe
  sculpt(leg,'pump',color,0,0,0,s*k,1,k)
  sculpt(leg,'heel',tone(color,.74),0,0,0,s*k,1,k)
  bar(leg,gold,[s*.34*k,-4.57,-.24*k],[s*.34*k,-4.48,-.24*k],.1*k,.105*k)
  bar(leg,color,[s*.35*k,-3.71,0],[s*.347*k,-3.557,0],.352*k,.338*k,15)
  ring(leg,gold,s*.352*k,-3.56,.002,.34*k,.024)
  gem(leg,amber,s*.35*k,-3.635,.362*k,.093,.104,.064)
  stroke(leg,tone(color,1.7),[[s*.32*k,-4.306,1.623*k],[s*.37*k,-4.219,1.33*k],[s*.369*k,-4.156,.964*k]],[.006,.023,.014])
 }else{
  sculpt(leg,'boot',shoe,0,0,0,s*k,1,k)
  sculpt(leg,'sole',ink,0,0,0,s*k,1,k)
  if(name==='April'||name==='Nell'||name==='Jolt')bar(leg,shoe,[s*.35*k,-3.41,0],[s*.26*k,-2.51,0],.48*k,.58*k,17)
  const y=['April','Nell','Jolt'].includes(name)?-2.53:-3.348
  for(let j=0;j<2;j++)ring(leg,j?gold:tone(shoe,.716),s*(y>-3?.27:.35)*k,y+j*.096,0,(y>-3?.547:.458)*k,.046)
  for(let j=0;j<3;j++)for(const f of [-1,1])stroke(leg,amber,[[s*(.35+.246*f)*k,-3.88+.13*j,(.52-.077*j)*k],[s*.35*k,-3.94+.123*j,(.694-.119*j)*k],[s*(.35-.246*f)*k,-3.99+.144*j,(.61-.101*j)*k]],.024)
 }
 if(name==='Smudge')return
 if(name==='Toll')return
 const scale=big?1.01:slim?.747:.934
 const rs=big?.967:slim?.766:.891
 sculpt(arm,'sleeve',sleeve,0,0,0,s,1,rs)
 const a=V(s*.7,-1.616,.161),g=V(s*.701,-2.481,1.141),to=g.clone().sub(a)
 const q=new THREE.Quaternion().setFromUnitVectors(Y,to.clone().normalize())
 sculpt(arm,'forearm',sc,...a.toArray(),rs,to.length(),rs,q)
 const free=left?['Sola','Vitra','April','Ducky','Nell','Skip','Fen','Sizzle','Oriel','Jolt','Paige','Orris','Panna','Rivet','Pip & Gulp','Gill','Iris','Corvin','Moss'].includes(name):['Skim','Skip','Moss','Snooze','Fen','Orris','Penny','Ducky'].includes(name)
 if(name!=='Ducky'){
  sculpt(arm,'cuff',coat,.688*s,-1.678,.171,.647,.659,.61,.113,0,.311*s)
  bar(arm,gold,[s*.709,-1.776,.193],[s*.723,-1.849,.203],.63,.624,17)
 }
 const glove=joint(grip,'glove'+s)
 glove.scale.setScalar(big?1.027:slim?.814:.891)
 digitGrip(glove,s,['Hocus','Nell','Mara','Rivet','Ducky','Jolt'].includes(name)?sleeve:sc,free&&!(left&&['Nell','Paige','Iris','Corvin','Moss'].includes(name)))
}
function repose(name,{b,h,p,l,hand,other,w}){
 const slim=exquisite.includes(name),big=broad.includes(name),float=['Skip','Toll','Gill'].includes(name)
 const L=b.getObjectByName('legL'),R=b.getObjectByName('legR')
 const stately=['Jolt','Check','Corvin','Sola','Mara','Nell','Hocus','Iris','Vitra','Smudge','Gill','Paige','Penny','Oriel','Skip','Slice'].includes(name)
 const height=name==='Smudge'?7.12:stately?7.18:slim?6.78:big?5.59:6.47
 const width=name==='Smudge'?.859:big?.99:stately?.816:slim?.839:.88
 b.scale.set(width,1,width);b.position.y=height
 for(const e of [L,R])e.scale.y=(height+.16)/4.55
 for(const e of [l,p])e.scale.y=slim?1.182:1.083
 hand.scale.y=1/p.scale.y;other.scale.y=1/l.scale.y
 h.position.y=float?5.302:big?5.032:5.247
 h.scale.setScalar(float?.84:big?.826:stately?.727:.759)
 h.scale.x*=1.063;h.scale.z*=1.046
 if(name==='Smudge'){h.position.y=5.383;h.scale.set(.778,.741,.786);p.scale.y=l.scale.y=hand.scale.y=other.scale.y=1}
 // Shift weight onto the supporting heel, with one foot relaxed and turned out.
 if(!big){
  const wide=['Smudge','Jolt','Corvin','Sola','Moss','Pip & Gulp','Rivet','Slice','Ducky','Check','Skip'].includes(name)
  const d=Object.keys(style).indexOf(name)
  const side=d%3===0?-1:1
  const heel=side>0?R:L,toe=side>0?L:R
  heel.rotation.z=.029*side;heel.rotation.y=.212*side
  toe.rotation.z=(wide?-.123-.014*(d%6):.13+.009*(d%8))*side
  toe.rotation.y=-.379*side;toe.rotation.x=toe.userData.lift=(d%2?.121:-.16)
 }
 if(name==='Smudge'){
  L.rotation.z=.165;L.rotation.y=-.481;L.rotation.x=L.userData.lift=-.1
  R.rotation.z=.2;R.rotation.y=-.367;R.rotation.x=R.userData.lift=.366
  b.rotation.z=-.059;h.rotation.z=.203;h.rotation.y=.29
 }
 if(name==='Toll'){
  h.scale.setScalar(.965);b.position.y=7.62
 }
}
// Art direction for individual gestures. Poses are applied once to the rest rig,
// then modulated by each animation without changing the bind coordinates.
function poise(name,{b,h,p,l,hand,other,tr,suit,sc,sleeve,coat,w}){
 const L=b.getObjectByName('legL'),R=b.getObjectByName('legR')
 const lean=(yaw,tilt,pitch=0,body=0)=>{
   h.rotation.set(pitch,yaw,tilt);h.userData.settle=[pitch,yaw,tilt]
   b.rotation.z=body;b.userData.settle=body
 }
 const balance=(left,right,Llift=0,Rlift=0)=>{
   L.rotation.z=left;R.rotation.z=right
   L.rotation.x=L.userData.lift=Llift
   R.rotation.x=R.userData.lift=Rlift
 }
 function reach(a,x,z,tilt=0,turn=0){
  a.rotation.x=a.userData.raise=x;a.rotation.z=a.userData.spread=z
  a.rotation.y=a.userData.turn=turn
  let g=a===p?hand:other
  g.rotation.z=g.userData.tilt=tilt
 }
 const tail=(low,diameter)=>{
   const end=name==='Oriel'?4.1:1.7
   textile(suit,coat,72,9,(a,t)=>{
    const v=1-t,r=diameter+.21*sin(9*a+.21*v)-.92*t
    return [r*sin(a),low+(end-low)*t+.097*sin(5*a),(r*.751)*cos(a),.78+.151*sin(10*a)]
   })
 }
 if(!['Tess','Smudge','Toll','Gill','Jolt','Oriel','Iris','Nana Nix','Panna','Rivet'].includes(name)){
   ring(b,tone(coat,.776),0,3.691,0,.588,.13)
   ring(b,gold,0,3.777,0,.577,.036)
 }
 switch(name){
 case 'Smudge':{
  // Opening at the neck, bone buttons and turned shirt facing.
  ring(b,0x34243b,0,3.66,0,.714,.146)
  ring(b,0xffedd4,0,3.637,0,.788,.079)
  for(const s of [-1,1]){
    patch(b,s===1?0xfff8e8:0xf3dabd,11,7,(u,v)=>{
     const x=.079+u*1.151,slope=-.61+.414*v
     return [s*x,2.837+u*.846+v*.096,1.33-u*u*.587-.078*v,.9+.099*cos(4*u)]
    },s<0)
    stroke(b,0x392639,[[.1*s,2.913,1.337],[s*.724,3.344,1.132],[1.14*s,3.651,.726]],[.038,.044,.032])
  }
  stroke(b,0x372237,[[-.596,3.811,.086],[-.726,3.624,.729],[-.233,3.097,1.261],[-.524,2.676,1.321]],[.038,.083,.08,.034])
  ball(b,0x452d28,.357,1.394,1.061,.26,.26,.14)
  ring(b,amber,.357,1.394,1.181,.218,.047,0)
  break
 }
 case 'Tess':{
  lean(-.28,-.132,-.013,-.036);balance(.189,-.155,.362,0)
  reach(p,-.246,.387,-.335,.19);reach(l,-.11,-.385,-.274,-.44)
  // Both needles intersect their palm centers at the wrist sockets.
  if(other.raw)for(let i=0;i<other.raw.p.length;i+=3)other.raw.p[i]+=.42
  if(hand.raw)for(let i=0;i<hand.raw.p.length;i+=3)hand.raw.p[i]-=.47
  ring(b,red,0,3.597,0,.675,.152)
  for(let s of [-1,1]){
   ring(h,gold,1.25*s,-.332,.136,.209,.052,0)
   gem(h,red,1.25*s,-.648,.137,.154,.24,.151)
   for(let i=0;i<6;i++){
    const a=i/6*TAU,x=(1.936+.672*sin(a))*s,y=.547+.723*cos(a)
    wrapped(h,i%2?0xdb3d12:0xbc2c10,[[s*1.66,.668,.138],[x,y,.291],[x+.226*s,y-.23,.326],[x-.057*s,y-.29,.456]],[.403,.352,.194,.031],.991)
   }
  }
  break
 }
 case 'Paige':{
  lean(.51,-.146,-.031,.028);balance(-.005,-.152,0,.367)
  reach(p,-.58,.869,-.603,.494);reach(l,-.46,-.153,.198,.153)
  hand.rotation.x=.13
  if(other.raw)for(let i=1;i<other.raw.p.length;i+=3)other.raw.p[i]-=.207
  break
 }
 case 'Penny':{
  lean(.328,.154,-.121,.014);balance(.201,.053,.349,-.06)
  reach(l,-.669,-.698,-.31,.67);reach(p,-.32,.21,-.643,-.367)
  ring(b,ivory,0,3.785,0,.693,.152)
  break
 }
 case 'Fen':{
  lean(.314,-.071,-.11,-.058);balance(.167,-.251,0,.565)
  reach(p,-.221,.764);reach(l,-.751,-.152,.136)
  const a=h.getObjectByName('earDrop')
  break
 }
 case 'Hocus':{
  lean(.311,-.167,-.11,-.008);balance(.171,-.169,.241,-.027)
  reach(p,-.106,.461,-.317);reach(l,-.618,-.432,-.196)
  break
 }
 case 'Snooze':lean(-.18,.319,.216,.06);balance(.14,-.038,.32,0);reach(l,-.584,-.075);reach(p,-.578,.09);break
 case 'Oriel':lean(.136,-.099,-.098);balance(.114,-.107);break
 case 'Vitra':lean(.376,.089,-.06,.041);balance(.111,-.261,.364,0);reach(p,-.287,.192,-.262,.307);reach(l,-.271,-1.14);break
 case 'Gill':lean(.236,-.113);balance(.078,-.023,0,.31);break
 case 'Sola':lean(.683,.167,-.187,-.038);balance(-.023,.196,0,.28);reach(p,-.797,.731,-.114);reach(l,-.478,-.081,.138,.129);break
 case 'Orris':lean(-.183,-.118,.216,.026);reach(l,-.628,-.125,-.233,.2);reach(p,-.528,.064,.47,-.379);break
 case 'Sizzle':lean(.393,.166,-.168,-.046);reach(p,-.417,.257,-.315);reach(l,-.54,-.112,-.206,.315);break
 case 'Panna':lean(.226,.137,-.081,.014);balance(.049,-.126,.23,0);reach(p,-.413,.576,-.476);reach(l,-.26,-.451);break
 case 'Moss':lean(.307,.192,-.177,-.074);balance(.253,-.049,.236,0);break
 case 'Nana Nix':lean(.219,-.073,.126,.061);balance(.172,.088,.34,-.307);reach(p,-.451,.239,.217);reach(l,-.369,-.213,-.364);break
 case 'Skim':lean(.391,.165,-.04,-.053);balance(.014,-.435,.338,0);reach(l,-.401,-.452,-.602);reach(p,-.403,.548);break
 case 'Jolt':lean(.439,.074,-.056);balance(.124,-.072,.143,0);break
 case 'April':lean(.421,.143,-.126,-.021);balance(.106,.062,0,.551);reach(p,-.568,.239,-.071,.386);reach(l,.024,-.684,-.337);break
 case 'Ducky':lean(.31,.196,-.177);reach(l,-.476,-.926,-.705);break
 case 'Rivet':lean(.414,.072,-.064,-.039);balance(-.11,.129);break
 case 'Pip & Gulp':lean(-.16,.198,-.081,-.068);balance(-.227,.106,.238);reach(l,-.293,-.152,-.072,.183);break
 case 'Iris':lean(.281,-.113,-.053,.048);balance(.223,-.114,.146);reach(p,-.555,.38,-.236);break
 case 'Slice':lean(.462,.162,-.139,-.049);balance(.071,-.076,0,.469);reach(l,-.796,-.653,.458,-.529);break
 case 'Check':lean(.445,.124,-.187,-.016);balance(-.131,.063);break
 case 'Rally':lean(-.275,.196,-.032,-.058);balance(.149,-.167,.521);reach(l,-.746,-.888,-.739);break
 case 'Mara':lean(.231,-.133,.011);balance(.077,-.07);reach(p,-.467,.274,.217);break
 case 'Corvin':lean(-.236,.163,.065,.056);balance(.237,-.115,0,.083);break
 case 'Skip':lean(.293,-.118,-.085,-.075);balance(.114,.234,.038,.217);break
 case 'Toll':lean(-.211,-.171,-.036,.043);balance(.174,-.261,.189,-.278);reach(p,-.172,.926);reach(l,-.446,-.649);break
 case 'Nell':lean(.416,-.099,-.062,.087);balance(.063,-.112,.326);reach(p,-.361,.264,-.131);reach(l,-.076,-1.116,-.067);break
 }
}
function bellLimbs(arm,leg,grip,s){
 const jade=0x64d4c6,bronze=0xf2b95b,coal=0x173143
 bar(arm,0x1d4251,[0,0,0],[s*.722,-1.602,.102],.433,.281,18)
 ball(arm,bronze,s*.722,-1.602,.102,.321)
 bar(arm,coal,[s*.722,-1.602,.102],[s*.7,-2.53,1.14],.27,.141,18)
 bar(arm,bronze,[s*.696,-2.34,.897],[s*.7,-2.479,1.071],.248,.267,18)
 ball(grip,bronze,0,0,0,.183)
 let a=joint(grip,'bellHand'+s)
 a.rotation.z=-s*1.22
 a.scale.set(.771,.871,.612);digitGrip(a,s,ivory,true)
 bar(leg,0x1e3a4b,[0,0,0],[s*.24,-2.21,0],.413,.334,17)
 bar(leg,bronze,[s*.23,-2.061,0],[s*.239,-2.193,0],.343,.326,17)
 ball(leg,jade,s*.245,-2.303,0,.296)
 bar(leg,0x425772,[s*.25,-2.408,0],[s*.37,-4.46,0],.286,.059,17)
 bar(leg,bronze,[s*.355,-4.19,0],[s*.381,-4.493,0],.103,.038,16)
}
// Smudge uses two independent arm chains and an explicitly authored brush curve.
// Both hands follow sockets on one timber shaft all the way through the wind-up.
function smudgeLeg(o,s,c){
 sculpt(o,'foot',c,0,0,0,s*.897,1,.88)
 bar(o,0x302638,[.36*s,-3.562,-.02],[.248*s,-2.081,.14],.352,.421,18)
 bar(o,0x241d2b,[.361*s,-3.563,-.02],[.359*s,-3.449,-.014],.369,.372,18)
 // Raised wooden sandals and knotted cords.
 for(let t of [1,-1]){
  stroke(o,0xe8b666,[[s*(.31+t*.473),-4.281,.127],[s*(.291+t*.394),-4.106,.474],[s*.274,-4.057,.85],[s*.249,-4.214,.947]],.068,1,3,7)
  box(o,0x7c422d,s*.319,-4.514,.391+.477*t,.884,.248,.191)
  box(o,0xe59639,s*.319,-4.411,.391+.477*t,.734,.09,.208)
 }
 box(o,0xc78131,s*.319,-4.309,.392,1.013,.142,1.841)
 box(o,0xffc46c,s*.319,-4.255,.392,1.02,.069,1.845)
}
function smudge(name,{b,h,suit,tr,p,l,hand,other,sc}){
 const cream=0xfff1d6,indigo=0x142373,paint=0x213fa2,lapis=0x344ec4,orange=0xee5219,wood=0xc8833d
 const lash=joint(h,'earDrop',-1.225,-.413,.087)
 ring(lash,amber,0,-.043,0,.111,.067,0)
 bar(lash,orange,[0,-.168,0],[0,-1.062,0],.084,.266,16)
 for(let j=0;j<7;j++)bar(lash,j%2===0?0xff7824:0xb6371a,[0,-.198,0],[.238*sin(j),-1.136+.038*sin(j),.238*cos(j)],.032,.043)
 // Inky curls follow the shape of the cranium in a rising arc.
 ball(h,0x14184e,0,.816,-.447,1.411,1.171,1.324)
 for(let j=0;j<17;j++){
  const a=j/17*TAU,x=sin(a),z=cos(a),front=z>.637
  const r=front?.866:1,top=.971+sin(j*44)*.221,kk=sin(a*13)*.292
  const pt=(r0,y,d)=>[r0*x-d*z+.246,y+kk,r0*z+d*x-.331]
  const pts=[pt(.622,1.211,.03),pt(1.244,front?1.634:top,.245),pt(1.792,front?1.658:top+.338,.091),pt(2.018,front?1.305:top+.29,-.119),pt(1.93,front?1.156:top+.59,-.308)]
  wrapped(h,[0x112460,0x1d348c,0x182374,0x18277b][j%4],pts,[.212,.305*r,.243*r,.137*r,.002],1,2.31)
  if(!front)wrapped(h,0x10205b,[pt(1.12,.81,0),pt(1.41,.486,-.314),pt(1.678,.256,-.273),pt(1.883,.182,-.017),pt(1.992,.31,.189)],[.227,.397,.282,.149,.003],.934,1.42)
 }
 for(let j=-2;j<=2;j++){
  const x=j*.482,tip=2.076+.293*cos(5*j)
  wrapped(h,j%2?0x12247f:0x192a8a,[[x*.82,1.237,.876],[x+.196,1.847,.411],[x+.32,tip,-.01],[x+.217,tip+.166,-.294],[x+.042,tip,-.562]],[.157,.302,.231,.148,.004],.996,2.03)
 }
 // Double-breasted cross-over and dyed hem. The cobalt edge is painted directly
 // into the fabric surface to avoid flicker when the skirt billows.
 const skirtAt=(a,t)=>{
  const fold=.116*sin(8*a+.722*t)+.108*cos(3*a+1.015*t)
  const v=1-t,r=1.116+1.73*v**.73+fold*(.249+.751*v)
  return [r*sin(a)-.292*v,-1.761+3.212*t+v*(.329*cos(3*a)+.182*cos(5*a)+.344*sin(a)),r*.764*cos(a)+.07*v,.931+.079*cos(8*a+.717*t)+.131*t]
 }
 const edge=(a)=>.263+.136*sin(a*3)+.079*sin(a*7)+.039*sin(a*31)+.045*sin(a*86)
 const count=detail?160:60
 textile(suit,cream,count,5,(a,v)=>skirtAt(a,edge(a)+(1-edge(a))*v))
 textile(suit,paint,count,4,(a,v)=>skirtAt(a,v*edge(a)))
 textile(suit,0xc3a980,count,3,(a,v)=>{let [x,y,z]=skirtAt(a,v*.373);return [x*.987,y+.015,z*.986]},true)
 for(let j=0;j<(detail?92:34);j++){
  const a=TAU*j/(detail?92:34),r=edge(a),c=j%4===1?indigo:j%3===1?lapis:paint
  const pts=[r*.29,r*.803,r+.048,r+.058+.071*sin(j*14)].map((t,i)=>{
   let [x,y,z]=skirtAt(a+.011*i,t)
   return [x*1.019,y,z*1.021]
  })
  stroke(suit,c,pts,[.03,.038,.025,.002],.76,1,4)
 }
 stroke(b,ink,[[-.451,3.828,.871],[-.918,3.671,1.033],[-.241,2.917,1.326],[-.556,2.429,1.283],[-.211,1.855,1.143]], [.074,.101,.114,.134,.11],.48)
 stroke(b,orange,[[.273,1.124,1.023],[.671,2.276,1.201],[.96,3.62,.793],[1.101,3.808,-.17],[1.02,3.531,-.872],[.46,1.384,-1.096]],.19,.519,5,8)
 for(let y of [1.928,2.92]){const z=y<2?1.078:1.28
  ball(b,0x302439,.173,y,z,.152,.167,.073)
  ball(b,0xe3ad6f,.129,y+.049,z+.079,.018)
 }
 // Oversized cuffs are hollow. Sculpt interior lining, turn-back and scalloped rim.
 for(const [arm,s] of [[p,1],[l,-1]]){
  const at=(a,t)=>{
   const y=-2.48+2.62*t+.144*(1-t)*sin(2*a+.1),f=.92+.091*cos(a*3+t*1.71),r=f*(.67+.691*(1-t)+.169*sin(PI*t))
   return [sin(a)*r,y,cos(a)*r,.874+.097*cos(a*3+t*1.71)+.076*sin(t*PI)]
  }
  textile(arm,cream,36,9,at)
  textile(arm,0xb98667,32,5,(a,t)=>{const [x,y,z]=at(a,t);return [x*(.964-.336*t),y,z*(.964-.336*t),.973-.38*t]},true)
  textile(arm,0xfff4df,48,6,(a,t)=>{
   const [x,y,z]=at(a,.241*t),f=1.103+.127*sin(t*PI)
   return [x*f,y-.144,z*f,.916+.091*sin(t*PI)]
  })
  textile(arm,0xf2d2b0,48,3,(a,t)=>{const [x,y,z]=at(a,0),f=.962+t*.143;return [x*f,y-.144*t,z*f]},true)
  ball(arm,cream,0,-.134,0,.743,.581,.769)
  const fore=joint(b,s>0?'elbowR':'elbowL')
  sculpt(fore,'forearm',sc,0,0,0,1,1,1)
 }
 // Lower hand at y=-2.34, upper hand at y=3.86.
 b.add(hand); hand.add(other)
 other.position.set(0,3.86,0)
 const grip=joint(hand,'lowerGrip',0,-2.34,0)
 for(const [e,s] of [[other,-1],[grip,1]]){
   e.scale.setScalar(1.124);digitGrip(e,s,sc,false)
 }
 bar(hand,wood,[0,-6.585,0],[0,5.686,0],.206,.156,22)
 for(const s of [-1,1])bar(hand,0xf9c271,[s*.091,-6.554,s*.166],[s*.075,5.634,s*.123],.036,.024)
 for(let j=0;j<4;j++){
  let y=-6.366-.216*j
  bar(hand,j%2?0xde5414:0xff8124,[0,y,0],[0,y-.213,0],.26+j*.03,.29+j*.03,20)
  ring(hand,0x9f3c1b,0,y,0,.257+j*.03,.03)
 }
 bar(hand,0x633825,[0,-7.181,0],[0,-7.53,0],.351,.585,18)
 bar(hand,0xdb8b35,[0,5.37,0],[0,5.769,0],.209,.234,18)
 ring(hand,amber,0,5.377,0,.221,.043)
 const knot=joint(hand,'knot',0,4.914,0)
 for(const t of [-1,1])ring(hand,orange,0,4.98+.096*t,0,.178,.064)
 stroke(knot,orange,[[0,0,0],[-1.031,-.487,.256],[-1.158,-1.104,.351],[-.823,-1.181,.227],[0,0,0]],.057,1,4)
 tassel(knot,orange,-.96,-1.108,.284,1.308)
 const tip=(a,t)=>{
  const r=(.118+.916*(1-t**3.01))*(.376+.889*sin(t*PI))
  return [r*sin(a)+.689*t*t,-7.36-2.489*t,.89*r*cos(a),.872+.1*cos(a*19)+.028*sin(a*31)]
 }
 const border=a=>.598+.092*sin(7*a)+.054*sin(13*a)+.042*sin(27*a)
 textile(hand,cream,detail?80:38,6,(a,t)=>tip(a,border(a)*t),true)
 textile(hand,paint,detail?80:38,6,(a,t)=>tip(a,border(a)+(1-border(a))*t),true)
 for(let j=0;j<(detail?32:14);j++){
  let a=j*TAU/(detail?32:14)
  const points=[.193,.349,.574,.781,.973,1.052].map((t,i)=>{
   let [x,y,z]=tip(a+.023*i,t)
   return [1.031*x,y+.027*j/32,1.04*z]
  })
  stroke(hand,j%2===1?indigo:lapis,points,[.002,.017,.048,.069,.096,.003],1,2,5)
 }
 solveBrush(b,0,0,0,0,0)
}
function solveBrush(b,sway,lift,wind,attack,move){
 const hold=b.getObjectByName('prop'),P=b.getObjectByName('armR'),L=b.getObjectByName('armL')
 const pole=V(-.39+.116*sway+.186*wind,2.01+.056*lift+.44*attack,2.068+.294*attack)
 hold.position.copy(pole)
 hold.rotation.set(-.044+.088*lift+.435*wind,.104*sway,.479+.037*sway+.611*attack+.094*move)
 for(const [arm,s] of [[P,1],[L,-1]]){
  const wrist=V(0,s>0?-2.34:3.86,-.271).applyQuaternion(hold.quaternion).add(pole)
  const shoulder=arm.position,dist=wrist.distanceTo(shoulder),axis=wrist.clone().sub(shoulder).normalize()
  const hint=V(s*1,-.59,-.277)
  const normal=hint.addScaledVector(axis,-axis.dot(hint)).normalize()
  const h=sqrt(max(.043,2.32**2-dist*dist*.25))
  const elbow=shoulder.clone().lerp(wrist,.5).addScaledVector(normal,h)
  const up=elbow.clone().sub(shoulder),down=wrist.clone().sub(elbow)
  const fore=b.getObjectByName(s>0?'elbowR':'elbowL')
  fore.position.copy(elbow);fore.scale.y=down.length()
  fore.quaternion.setFromUnitVectors(Y,down.normalize())
  arm.scale.y=up.length()/2.162
  arm.quaternion.setFromUnitVectors(Y,up.normalize().negate())
 }
}
function glasses(o,c,r=.45){
 for(const s of [-1,1])ring(o,c,s*.53,0,1.18,r,.075,0)
 bar(o,c,[-.16,0,1.18],[.16,0,1.18],.07)
}
function skirt(o,c,y,w,h,trim,n=14,alternate=c){
 for(let i=0;i<n;i++){
 const a=i*TAU/n,b=(i+1)*TAU/n,xy=(a,r,h)=>[r*sin(a),h,r*cos(a)]
 const f=i%2?.94:1
 fold(o,i%2?alternate:c,xy(a,w*f,y-h),xy(b,w*(1.94-f),y-h),xy(b,1.08,y),xy(a,1.08,y))
 bar(o,trim,xy(a,w*f,y-h),xy(b,w*(1.94-f),y-h),.073)
 }
}
function cape(o,c,t,wide=2,long=4){
 for(let i=-2;i<2;i++){
  const at=(i,use)=>use?[i*wide*.5,3.45-long-((i+2)%2)*.67,-2.14+.18*i*i]:[i*.58,3.38,-.96+.084*i*i]
  fold(o,c,at(i,0),at(i+1,0),at(i+1,1),at(i,1))
  bar(o,t,at(i,1),at(i+1,1),.11)
 }
}
const style={
 Smudge:[0x97523a,0x15368c,0xfff0d8,ivory,0x302638,copper,1.014],
 Tess:[porcelain,0xd94719,0x9d202a,ivory,porcelain,ink,.86],
 Paige:[porcelain,ink,plum,ivory,plum,0x84223a,.87],
 Slice:[tan,ink,green,ivory,ivory,copper,1.09],
 April:[porcelain,navy,0xffb70f,amber,0x39204b,amber,.9],
 Ducky:[tan,amber,0xf9b520,navy,navy,red,1.34],
 Fen:[porcelain,0x158695,0xed5267,pink,0x3c576b,pink,.86],
 Skip:[tan,copper,0xc54127,red,ink,copper,1],
 Vitra:[skin,0xee4d42,amber,amber,ink,ink,.87],
 Toll:[sea,ink,0x24484b,gold,0x224354,0x30636c,.87],
 Penny:[skin,0x66223f,0xfb8f80,plum,0x742448,copper,.92],
 Hocus:[porcelain,ivory,0x511840,ink,red,ink,.92],
 Snooze:[skin,0x523c71,0x7d74b5,0x8782bc,ivory,amber,1.12],
 Oriel:[porcelain,ink,ink,ivory,ink,red,.92],
 Gill:[sea,green,0x155755,ivory,ivory,gold,.93],
 Sola:[dark,ink,0x632643,ivory,0x60294a,amber,.95],
 Orris:[tan,ivory,0x274634,0x435f44,ink,green,1.08],
 Sizzle:[tan,0xf44420,0x942622,ivory,copper,0x522232,1.31],
 Panna:[porcelain,white,ivory,0xc8dd86,ivory,red,.9],
 Moss:[0xadbf87,0x627536,0x526e31,copper,0x657246,green,.94],
 'Nana Nix':[skin,white,0x303d70,0x39478a,0x784469,navy,1.01],
 Skim:[tan,0x158c98,navy,ivory,navy,ivory,.93],
 Jolt:[0x894635,ink,navy,navy,navy,amber,1.06],
 Rivet:[0x8d442d,ink,0x343050,0xffc230,navy,copper,1.23],
 'Pip & Gulp':[tan,0xa5bb3e,0x9374b2,0xb6a3d4,0x89659f,0x534164,1],
 Iris:[porcelain,0x402343,0x392537,ivory,ink,plum,.92],
 Check:[tan,ink,ink,ivory,ink,copper,1.11],
 Rally:[tan,ink,ivory,white,skin,ivory,.96],
 Mara:[porcelain,ivory,0x751125,red,red,gold,.96],
 Corvin:[porcelain,ink,0x201f36,0x242438,0x31345d,ink,.96],
 Nell:[skin,copper,0x1f535c,ivory,0x233a46,gold,.91],
}
function hero(root,name){
 const [sc,hc,coat,sleeve,pants,shoe,w]=style[name]||style.Smudge
 const b=joint(root,'body',0,5.3),h=joint(b,'head',0,5.15),suit=joint(b,'coat'),tr=joint(b,'train'),p=joint(b,'armR',1.29*w,3.28),l=joint(b,'armL',-1.29*w,3.28)
 const hand=joint(p,'prop',.7,-2.53,1.14),other=joint(l,'off',-.7,-2.53,1.14)
 const floater=['Toll','Gill','Skip'].includes(name),big=w>1.15,slim=w<1
 h.castName=name
 h.scale.setScalar(floater?.92:slim?.83:.887)
 h.position.y=floater?5.25:5.02
 sculpt(b,'coat',coat,0,0,0,w,1,w)
 cyl(b,ink,0,1.38,0,1.04*w,1.06*w,.31)
 if(name!=='Toll')cyl(b,sc,0,4.124,0,big?.585:.494,big?.511:.384,name==='Smudge'?2.18:1.83,16)
 if(!floater)face(h,sc,name,hc)
 if(!floater&&!['Smudge','Fen','April','Moss','Panna','Snooze'].includes(name))hair(h,hc,['Tess','Vitra','Slice','Sola','Rally'].includes(name),['Paige','Iris','Oriel'].includes(name))
 for(const s of [-1,1]){
  const arm=s===1?p:l,leg=joint(b,s===1?'legR':'legL',s*.64*w,.16,0)
  limbs(name,{leg,arm,s,sc,hc,coat,sleeve,pants,shoe,w,left:s===-1,grip:s===1?hand:other})
 }
 tailored(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w})
 switch(name){
 case 'Smudge':{
   smudge(name,{b,h,suit,tr,p,l,hand,other,sc})
   break
 }
 case 'April':{
  hair(h,navy,false,true);ball(h,amber,0,1.15,-.324,1.79,1.56,1.73)
  cyl(h,0xffbd24,0,.84,0,1.98,1.65,.5,16);cyl(h,0xdd8315,0,1.201,0,1.847,1.676,.267,16)
  skirt(suit,0xffb50e,1.55,2.19,2.64,ivory,14,0xee9512)
  for(let i=0;i<3;i++)for(const s of [-1,1])ball(b,ink,s*.43,1.82+i*.62,1+i*.075,.116)
  ring(b,red,0,3.52,0,1.15,.24);bow(b,red,0,3.21,1.19,.68)
  const a=joint(hand,'umbrella');a.rotation.z=-.39
  bar(a,ink,[0,-.75,0],[0,7.43,0],.095)
  ring(a,copper,-.31,-.61,0,.32,.1,0)
  for(let i=0;i<12;i++){
   const pt=(j,r,y)=>[r*sin(j*TAU/12),y,r*cos(j*TAU/12)]
   const c=i%2?0xe13443:0xff6059
   fold(a,c,pt(i,0,7.24),pt(i,2.41,6.44),pt(i+1,2.41,6.44))
   fold(a,c,pt(i,2.41,6.44),pt(i,3.67,5.16),pt(i+.5,3.7,4.84),pt(i+1,3.67,5.16),pt(i+1,2.41,6.44))
   line(a,0x9c223a,.051,[0,7.25,0],pt(i,2.42,6.45),pt(i,3.67,5.17))
   ball(a,ivory,...pt(i,3.67,5.16),.2)
  }
  ball(a,gold,0,7.4,0,.26)
  break
 }
 case 'Slice':{
  ball(h,red,0,1.39,-.12,1.71,.98,1.63);ball(h,0xae2029,0,1.03,1.32,1.57,.18,1.28)
  ball(h,amber,0,1.62,1.32,.45,.43,.11)
  for(const s of [-1,1]){
    fold(suit,red,[-2.77,3.72,s*1.15],[2.77,3.72,s*1.15],[0,-.61,s*1.49])
    for(const [x,y] of [[1.31,2.77],[-.32,3],[-1,1.92],[.61,1.48],[0,.49]])ball(suit,ivory,x,y,s*(1.54-y*.08),.36,.36,.096)
    bar(suit,0xe78c36,[-2.83,3.77,s*1.12],[2.83,3.77,s*1.12],.25)
  }
  bar(hand,copper,[0,-1,0],[1.33,3.35,0],.22,.16)
  for(const [c,r,d] of [[silver,2.07,.2],[white,1.71,.24],[gold,.49,.37]])cyl(hand,c,1.37,3.49,0,r,r,d,20,PI/2)
  ring(hand,ink,1.37,3.49,0,2.09,.07,0)
  for(let i=0;i<3;i++){box(other,i%2?red:ivory,-.72,.35+i*.58,0,2.74,.55,2.74,0,i*.1)
   box(other,i%2?ivory:red,-.72,.35+i*.58,1.4,1.55,.21,.07)}
  break
 }
 case 'Paige':{
  glasses(h,gold);skirt(suit,ivory,1.64,3.11,2.85,plum,20,0xe2bc86)
  cape(tr,plum,2.52,4.1);ring(b,plum,0,3.38,0,1.35,.41)
  bow(b,red,0,2.95,1.3,.65)
  bar(tr,red,[0,3.3,-1.17],[.73,-2.83,-2.97],.14,.17,4)
  for(const s of [-1,1]){
   box(other,plum,s*.85,.24,.59,1.91,.41,2.55,.54,0,.24*s)
   box(other,ivory,s*.85,.52,.61,1.7,.4,2.35,.54,0,.24*s)
   for(let i=0;i<4;i++)box(other,copper,s*.85,.52+i*.23,.05+i*.31,1.06,.06,.1,.54,0,s*.24)
  }
  bar(hand,gold,[0,-1.04,0],[1.68,4.41,0],.079,.13)
  for(let i=0;i<7;i++){
   const x=.38+.19*i,y=1.14+i*.56
   bar(hand,i%2?red:0xf34451,[x,y,0],[x+1,y+1.47,0],.45,.03,5)
   bar(hand,red,[x,y,0],[x-.41,y+1.32,0],.32,.01,5)
  }
  break
 }
 case 'Ducky':{
  spikes(h,amber,0,1.26,-.04,1.19,12)
  for(const s of [-1,1]){
   box(h,copper,s*.61,.03,1.08,1.21,.69,.37,0,.25*s,-s*.14);box(h,0x391e29,s*.61,.03,1.17,1.1,.592,.287,0,.25*s,-s*.14)
   box(h,sea,s*.66,.16,1.31,.59,.1,.056,0,.25*s,-s*.14)
   const leg=b.getObjectByName(s===1?'legR':'legL')
   bar(leg,navy,[0,0,0],[s*.17,-1.86,.09],.91,.84)
   bar(leg,ivory,[s*.17,-1.73,.09],[s*.17,-1.86,.09],.87,.87)
   box(leg,amber,.33*s,-4.34,1,1.51,.26,2.62,0,.16*s)
  }
  ring(b,amber,0,3.26,0,2.04,.83)
  ball(b,amber,-1.85,4.26,1.52,1.2,1.26,1.22)
  ball(b,0xf26713,-2.49,4.04,2.42,.77,.38,.75)
  for(const s of [-1,1])ball(b,ink,-2.12+s*.59,4.52,2.47+s*.18,.143)
  bar(b,amber,[.08,3.47,-1.97],[.51,4.55,-3.51],.83,.04)
  ring(hand,red,1.11,.66,.42,1.94,.63,0)
  for(let i=0;i<4;i++){
   const a=i*PI/2+.74
   ball(hand,ivory,1.11+1.94*cos(a),.66+1.94*sin(a),.42,.67,.81,.65,0,0,a)
  }
  break
 }
 case 'Fen':{
  hair(h,0x1ca9bc)
  ball(h,0xda324e,0,.33,-.61,1.82,1.97,1.63)
  ball(h,0xf5537d,0,1.26,.55,1.62,1.014,.75)
  skirt(suit,0x51d6ca,1.34,2.19,1.71,white,14,0x1ca9bc)
  bow(b,amber,0,3.11,1.22,.78);cape(tr,0x642975,2.3,5.1)
  for(const s of [-1,1]){
    ball(h,sea,1.37*s,-.97,.21,.58,1.23,.71,0,0,s*.29)
    bow(h,amber,1.49*s,-.69,.84,.52)
    bar(h,pink,[s*.82,1.32,0],[s*2.72,2.51,-.38],.46,.38)
    bar(h,0x9a4adf,[s*2.72,2.51,-.38],[s*4.36,1.62,-1.35],.39,.2)
    ball(h,0x6034b9,4.49*s,1.62,-1.34,.29)
    const a=joint(b,s===1?'pawR':'pawL',s*1.47,2.76,-.74),c=s===1?0x753cb2:0xf04d8a
    bar(a,c,[0,0,0],[s*1.91,-1.15,.17],.68,.94)
    bar(a,c,[s*1.91,-1.15,.17],[s*2.41,1.08,1.29],.96,1.35)
    ball(a,c,s*2.41,1.31,1.43,1.55,1.58,1.55)
    ball(a,ivory,s*2.41,1.31,2.43,1.13,1,.61)
    for(let i=-1;i<=1;i++){
     const x=s*(2.42+i*.86)
     ball(a,c,x,2.31-.34*abs(i),2.14,.54,.89,.79)
     bar(a,ivory,[x,2.48,2.38],[x-i*.18,2.43,3.45],.41,.05)
    }
  }
  break
 }
 case 'Skip':{
  box(h,ink,0,.32,0,4.31,3.64,2.86)
  box(h,0xd28244,0,.34,.21,4.34,3.69,2.63)
  box(h,ivory,0,.33,1.49,4.23,3.54,.43)
  box(h,ink,-.32,.35,1.73,3.12,2.8,.42)
  ball(h,0x163d48,-.32,.35,1.93,1.55,1.31,.28)
  for(const s of [-1,1]){
   ball(h,sea,-.32+s*.62,.46,2.219,.173,.367,.138)
   cyl(h,copper,1.64,.49+s*.61,1.76,.251,.251,.27,8,PI/2)
   bar(h,ink,[0,2.08,0],[s*1.36,3.83+s*.33,0],.084,.066)
   ball(h,amber,s*1.36,3.83+s*.33,0,.161)
  }
  line(h,sea,.087,[-1,-.14,2.215],[-.34,-.4,2.208],[.31,-.14,2.215])
  for(let i=-2;i<=2;i++)box(h,ink,.56+i*.35,.58,-1.49,.16,1.53,.16)
  skirt(suit,0xb3321f,1.4,2.13,2.43,ivory)
  for(let i=0;i<3;i++)ring(suit,ivory,0,-.74+i*.31,0,2-i*.13,.074)
  bar(b,copper,[-1.13,3.63,.92],[1.19,.47,1.17],.24)
  line(tr,ink,.133,[0,2.51,-.71],[-1,1.81,-2.63],[-2.16,-.51,-3.73],[-1.61,-2.79,-3.93],[.23,-3.43,-3.16],[1.51,-2.37,-3.61],[1.43,-1.31,-3.51])
  box(tr,ink,1.43,-1.05,-3.51,.72,.75,.66)
  for(const s of [-1,1])box(tr,amber,1.43+s*.19,-.46,-3.51,.14,.61,.14)
  break
 }
 case 'Tess':{
  for(const s of [-1,1])ball(h,0xf45016,s*1.71,.61,-.16,.93,.99,.88)
  const a=joint(h,'spool',-.41,1.2,0);a.rotation.z=.29
  cyl(a,0xb31325,0,1,0,1.11,1.14,2.26)
  for(const y of [0,2])cyl(a,ivory,0,y,0,1.46,1.46,.29)
  for(let i=0;i<4;i++)ring(a,red,0,.44+i*.34,0,1.1,.09)
  for(let i=0;i<3;i++){
   bar(a,silver,[0,.56,0],[1.54+i*.5,2.72-.64*i,.04],.069)
   ball(a,[red,amber,ink][i],1.54+i*.5,2.72-.64*i,.04,.2)
  }
  ball(suit,0xc21c27,0,0,0,2.66,2.16,2.62)
  for(let i=0;i<18;i++){
   const a=TAU*i/18,y=(i%3-1)*1.14,r=2.58*sqrt(1-y*y/4.66)
   ball(suit,ivory,sin(a)*r,y,cos(a)*r,.309,.31,.145,0,a)
  }
  bow(b,amber,0,3.15,-1.42,2.32)
  for(let i=0;i<3;i++)ring(b,amber,0,2.32+i*.55,0,1.05+.089*i,.29,.5*PI,0,.26)
  line(hand,red,.069,[1.26,4.53,0],[1.99,2.41,-.35],[2.41,-2.74,-.57],[.21,-4.78,-1.28],[-3.81,-4.79,-.78],[-4.55,.21,-.32])
  bar(hand,silver,[-.34,-4.64,0],[1.21,4.12,0],.019,.16)
  ring(hand,silver,1.29,4.45,0,.32,.133,0)
  bar(other,silver,[-1.63,-2.85,0],[.75,2.77,0],.05,.132)
  break
 }
 case 'Vitra':{
  const a=joint(h,'lamp',0,.854,-.15);a.rotation.z=.29
  cyl(a,amber,0,0,0,2.26,2.05,.35,18)
  bar(a,amber,[0,0,0],[0,2.19,0],1.56,.71,12);bar(a,amber,[0,2.19,0],[-.98,4.42,.31],.71,0,10)
  skirt(suit,0xf8a511,2.61,3.06,3.84,ivory,16,0xf9d436)
  for(let i=0;i<16;i++){
   const angle=i/16*TAU,c=[sea,0xc52f86,0xff603a,0x3638a6][i%4]
   for(const [o,r,y] of [[a,1.34,.59],[suit,2.64,-.43]])gem(o,c,r*sin(angle),y,r*cos(angle),.41,.67,.24,0,angle)
  }
  bar(hand,ink,[0,-4.76,0],[.47,5.54,0],.21,.136)
  ball(hand,ink,.46,5.36,0,.61,1.1,.57)
  ball(hand,ink,.47,6.46,0,.81,.87,.76)
  for(const s of [-1,1]){
   bar(hand,ink,[.47+.42*s,6.87,0],[.47+.71*s,7.85,0],.39,.01)
   gem(hand,sea,.47+.32*s,6.46,.72,.12,.21,.1)
  }
  line(hand,ink,.11,[.45,4.49,0],[1.43,5,0],[1.82,6.54,0],[2.52,6.37,0],[2.44,5.71,0])
  gem(hand,pink,2.42,5.04,0,.51,.71,.53)
  break
 }
 case 'Toll':{
  ball(h,sea,0,.11,0,1.15,1.06,1.12);ring(h,gold,0,0,0,1.09,.13,1.36,0,.35)
  const a=joint(h,'bellhat',0,1.15,0);a.rotation.z=-.18
  cyl(a,0x16464d,0,0,0,3.61,3.21,.43,20);ring(a,amber,0,-.12,0,3.49,.14)
  cyl(a,0x18333b,0,1.95,0,1.15,.05,4.12)
  cyl(a,amber,0,1.13,0,.947,.83,.33)
  for(const s of [-1,1]){
   bar(a,ink,[s*3,0,0],[s*3,-1.93,0],.043);gem(a,sea,3*s,-2.08,0,.31,.81,.31)
  }
  cyl(suit,0x20545a,0,1.76,0,2.17,.65,3.84,14);ring(suit,gold,0,0,0,2.21,.27)
  skirt(suit,0x28545a,1.27,2.65,1.48,amber)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   gem(suit,amber,1.81*sin(a),.87,1.81*cos(a),.24,.48,.23,0,a)
   ball(suit,sea,1.84*sin(a),-.53,1.84*cos(a),.35)
  }
  break
 }
 default:otherHeroes(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w})
 }
 const joints={b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w}
 embellish(name,joints,{THREE,sculpt,joint,part,ball,box,cyl,ring,bar,line,fold,gem,tassel,bow,spikes,skirt,cape,ink,blue,ivory,amber,gold,red,copper,sea,pink,silver,plum,skin,porcelain,tan,dark,white,navy,green})
 repose(name,joints)
 poise(name,joints)
}
function otherHeroes(name,o){extra(name,o)}
function npc(root,u){
 const c=[0x50bfff,0xf1465a,amber][u.team]||amber
 const b=joint(root,'body',0,1.68),h=joint(b,'head',0,1.59)
 ball(b,ink,0,0,0,1.12,1.03,.84);cyl(h,c,0,0,0,1.27,.91,1.58,8)
 cyl(h,gold,0,-.71,0,1.41,1.31,.31,8)
 box(h,ink,0,-.04,1,1.71,.68,.31)
 gem(h,ivory,0,-.06,1.25,.42,.32,.29)
 bar(b,gold,[0,1.97,0],[0,2.89,0],.13)
 for(const s of [-1,1]){
  ring(b,gold,s*.35,2.91,0,.34,.107,0)
  const leg=joint(b,s===1?'legR':'legL',s*.55,-.44)
  ball(leg,ink,0,-.81,.19,.49,.53,.72)
  ball(b,c,s*1.08,0,.12,.58,.66,.55)
 }
 const a=joint(b,'armR',1.06,0,.21)
 bar(a,gold,[.19,-.68,.42],[.39,1.94,.71],.12)
 gem(a,c,.42,2.22,.82,.39,.87,.39)
}
const shadowGeometry=new THREE.CircleGeometry(1,24)
shadowGeometry.rotateX(-PI*.5)
const shadowMaterial=new THREE.MeshBasicMaterial({color:0x151933,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
function build(u){
 const root=new THREE.Group(),isHero=u.kind==='hero',isBoss=u.kind==='boss'
 if(isHero)hero(root,u.name)
 else npc(root,u)
 bake(root)
 const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.name='shadow'
 shadow.scale.setScalar(isHero?2.73:1.66);shadow.position.y=.09;root.add(shadow)
 return root
}
export function createActor(unit,lod=unit.id>=0?'medium':'studio'){
 if(unit.kind==='hero'&&unit.name==='Smudge'){
  const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.name='shadow';shadow.scale.setScalar(2.73);shadow.position.y=.09
  const actor=smudgeActor(unit,shadow);if(actor)return actor
 }
 detail=lod==='studio'
 const key=lod+'|'+unit.kind+'|'+unit.name+'|'+(unit.kind==='minion'?unit.team:'')
 if(!prototypes.has(key))prototypes.set(key,build(unit))
 const root=prototypes.get(key).clone(),j={}
 root.traverse(o=>{if(o.name)j[o.name]=o})
 const {body:b,head:h,coat,legR,legL,armR:p,armL:l,train,prop,pawR,pawL}=j
 const y=b.position.y,isHero=unit.kind==='hero',height=isHero?12:4.62
 const phase=Math.random()*TAU
 const painter=unit.name==='Smudge'
 let stride=phase,move=0,brushState
 function correctPose(){
  if(painter&&brushState)solveBrush(b,...brushState)
 }

 function update(u,dt,time){
  const anim=u.anim,t=max(0,u.animT||0),ult=anim==='r',cast=ult||anim==='q'||anim==='e',dead=anim==='dead',stun=anim==='stun'
  const speed=anim==='attack'?2.86:cast?ult?1.36:2.06:0
  const a=speed?min(t*speed,1):0,punch=sin(a*PI),wind=sin(a*TAU),slam=punch*(.73-.67*wind)
  move+=((u.moving?1:0)-move)*min(1,dt*16)
  stride+=dt*(isHero?12:15)
  const walk=sin(stride)*move,step=abs(cos(stride))*move,now=time+phase,breath=sin(now*2.84),sway=cos(now*2.21),fall=dead?min(1,t*3.4):0,recall=anim==='recall'?1:0
  b.position.y=y+(isHero?.128:.067)*breath+step*.31+slam*.35+recall*.68-fall*(y-.72)
  b.rotation.set(move*.17+.17*slam-.1*wind-fall*1.45,walk*.12+wind*.56+recall*time*3+(ult?a*TAU:0),walk*.061-.045*sway+.12*punch+(stun?sin(time*36)*.24:0))
  h.rotation.set(-move*.134+.055*sin(now*3.71)-punch*.19, .13*sway-.09*walk-.32*wind, .052*breath+stun*.23)
  if(h.userData.settle){
   const [a,x,z]=h.userData.settle
   h.rotation.x+=a;h.rotation.y+=x;h.rotation.z+=z
   b.rotation.z+=b.userData.settle||0
  }
  if(legR)legR.rotation.x=.67*walk+.28*slam+(legR.userData.lift||0)*(1-move)
  if(j.eyelids){
    const mark=(time+phase)%4.56
    const blink=max(0,1-abs(mark-2.27)*11.36)
    j.eyelids.scale.y=1-.927*blink
  }
  if(j.board)j.board.rotation.y=.14*sway
  if(j.lamp)j.lamp.rotation.z=.32+.055*breath
  if(j.spool)j.spool.rotation.y=.25*sway
  if(j.bellhat)j.bellhat.rotation.y=time*.57
  if(j.ribbon)j.ribbon.rotation.z=.11*sway+.14*walk
  if(j.wisp)j.wisp.rotation.y=.3*time
  if(legL)legL.rotation.x=-.67*walk-.29*slam+(legL.userData.lift||0)*(1-move)
  if(p){
   p.rotation.set((p.userData.raise||0)-walk*.31-.86*slam-.08*breath+.35*wind,-.5*slam,(p.userData.spread||.09)+.065*sway+punch*.32)
   if(l)l.rotation.set((l.userData.raise||0)+walk*.29-(cast?.76:.32)*punch+.05*breath,.28*punch,(l.userData.spread||-.07)-.045*breath-.34*punch)
  }
  if(p)p.rotation.y+=p.userData.turn||0
  if(l)l.rotation.y+=l.userData.turn||0
  if(j.off)j.off.rotation.z=j.off.userData.tilt||0
  if(prop)prop.rotation.set(.084*walk+slam*1.57+.09*sway,.08*breath,(prop.userData.tilt||0)-.137*sway-.2*wind)
  if(coat)coat.rotation.set(-move*.09+.044*breath,.11*sway+walk*.08,.066*walk)
  if(train)train.rotation.set(.31*move+.11*breath,.19*sway+walk*.08,-wind*.39)
  if(painter){
   brushState=[sway,breath,wind,slam,walk]
   correctPose()
   b.rotation.z-=.053;h.rotation.z+=.199;h.rotation.y+=.25
   j.earDrop.rotation.z=-.184+.181*breath-.21*slam
   j.knot.rotation.z=-(j.prop.rotation.z*.47)+.124*sway-.34*wind
  }
  if(pawR){
   pawR.rotation.set(.37+.21*sway+1.11*slam,-.4*slam,.18*breath)
   pawL.rotation.set(-.24-.335*sway+(cast?1.53:.66)*punch,.55*punch,.23*breath)
  }
 }
 return {root,height,update,correctPose,dispose(){root.removeFromParent()}}
}

function coin(o,x,y,z,r=1,a=PI/2){
 cyl(o,amber,x,y,z,r,r,r*.29,16,a)
 ring(o,gold,x,y,z,r,.11,a-PI/2)
 gem(o,ivory,x,y,z,r*.41,r*.72,r*.33,a-PI/2)
}
function clock(o,x,y,z,r,c=gold){
 cyl(o,ink,x,y,z,r,r,.49,16,PI/2)
 cyl(o,ivory,x,y,z+.23,r*.94,r*.94,.31,16,PI/2)
 ring(o,c,x,y,z+.33,r,.158,0)
 for(let i=0;i<12;i++){
  const a=i*TAU/12
  box(o,c,x+.76*r*sin(a),y+.76*r*cos(a),z+.43,.1,.19*r,.13,0,0,-a)
 }
 bar(o,ink,[x,y,z+.49],[x+.45*r,y+.61*r,z+.49],.083)
 bar(o,red,[x,y,z+.49],[x-.39*r,y+.11*r,z+.49],.098)
 ball(o,c,x,y,z+.48,.21)
}
function star(o,x,y,z,r,c){
 const ps=[]
 for(let i=0;i<10;i++){
  const a=i*PI/5,t=i%2?.46:1
  ps.push([x+r*t*sin(a),y+r*t*cos(a),z])
 }
 for(let i=0;i<10;i++)fold(o,c,[x,y,z+.14],ps[i],ps[(i+1)%10])
}
function daisy(o,x,y,z,r=1,c=white){
 for(let i=0;i<7;i++){
  let a=i*TAU/7
  ball(o,c,x+r*.71*sin(a),y+r*.71*cos(a),z,.36*r,.72*r,.28*r,0,0,-a)
 }
 ball(o,amber,x,y,z+.12,.53*r)
}
function extra(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w}){
 switch(name){
 case 'Penny':{
   const blush=0xff9e9e
   ball(suit,blush,0,.16,-1.13,2.78,2.21,2.69)
   ball(suit,0xdc5568,0,.05,1.41,1.03,.68,.61)
   for(const s of [-1,1]){
    ball(suit,ink,.37*s,.13,1.94,.15,.31,.126)
    ball(suit,ink,1.14*s,.69,1.27,.2)
    bar(suit,pink,[s*1.39,1.53,-.23],[s*2.37,2.83,.34],.78,.08)
   }
   ring(suit,0xf36f87,0,.66,-3.85,.51,.16,0)
   box(suit,plum,0,2.32,-1.53,1.92,.18,.25)
   bow(b,plum,0,3.12,1.07,1.13)
   const coinHat=joint(h,'coinHat',0,1.71,0);coinHat.rotation.z=-.41
   coin(coinHat,0,0,0,2.33,0)
   coin(hand,.53,.88,.43,1.22)
   coin(other,-.23,.92,.32,.91)
   break
 }
 case 'Hocus':{
   for(const s of [-1,1]){
    bar(h,ivory,[.45*s,.86,.37],[1.42*s,3.55,1.06],.52,.13)
    bar(h,pink,[.55*s,1.24,.76],[1.34*s,3.29,1.22],.23,.08)
    fold(tr,0xe22744,[0,2,-.66],[s*1.31,2,-.64],[s*2.24,-3.49,-2.34])
    bar(b,ivory,[s*1.15,3.47,.96],[0,1.54,1.11],.31,.07)
   }
   cyl(suit,ink,0,-.11,0,1.55,2.06,2.14,12)
   ring(suit,red,0,.56,0,1.98,.21)
   cyl(suit,ink,0,.98,0,2.95,2.89,.23,20)
   ring(suit,amber,0,.94,0,2.91,.086)
   bow(b,red,0,3.23,1.28,.79)
   bar(hand,ink,[-.12,-1.18,0],[1.86,4.08,0],.176)
   bar(hand,ivory,[1.84,4.04,0],[2.11,4.78,0],.18)
   for(let i=-1;i<=1;i++){
    box(other,white,i*.61,.76,0,.88,1.66,.15,0,0,-i*.54)
    gem(other,i?red:ink,i*.74,1,.12,.23,.36,.07)
   }
   break
 }
 case 'Snooze':{
  hair(h,hc,true)
  bar(h,0x796bb5,[0,.51,-.06],[-1.07,2.44,0],1.69,.76)
  bar(h,0x796bb5,[-1.07,2.44,0],[-2.37,1.11,0],.76,.08)
  ball(h,ivory,-2.37,1.02,0,.53)
  ball(suit,0x6252a3,0,1.37,-.48,2.85,2.96,2.63)
  skirt(suit,0x6656ab,2.81,2.93,4.51,ivory,15,0x7c6dc6)
  for(let i=0;i<7;i++){
   const a=i*TAU/7,y=i%2?.7:1.93,q=joint(suit,'star'+i,2.75*sin(a),y,2.75*cos(a));q.rotation.y=a
   star(q,0,0,0,.62,ivory)
  }
  ball(b,ivory,.57,2.24,2.14,2.07,1.29,.72,0,0,.28)
  for(const s of [-1,1])for(const t of [-1,1])gem(b,ivory,.57+s*1.67,2.29+t*.88+.33*s,2.14,.56,.56,.38)
  break
 }
 case 'Oriel':{
   cyl(h,0x8bc6c3,0,1.36,0,2.32,2.19,.28,16)
   cyl(h,ink,0,2.23,0,1,.13,1.87)
   ball(h,red,0,3.22,0,.35)
   skirt(suit,ink,1.7,2.11,5.56,copper,20,0x413038)
   for(const [a,s] of [[p,1],[l,-1]]){
    const q=joint(a,'wing'+s,0,0,-.49)
    for(let i=0;i<6;i++){
     const y=.63-i*.83,x=(3.37-.18*i)*s
     ball(q,ink,x*.57,y-.13,-.53,2.14,.73,.48,0,0,s*(.4-i*.21))
     ball(q,i<3?ivory:ink,x*.61,y,-.21,1.96,.63,.4,0,0,s*(.4-i*.21))
     ball(q,i<3?ink:i===4?red:ivory,x*.87,y,-.01,.32,.31,.28)
     ball(q,i<3?ivory:ink,x*.57,y-.13,-.77,1.93,.621,.35,0,0,s*(.4-i*.21))
     ball(q,i<3?ink:i===4?red:ivory,x*.87,y,-.966,.32,.31,.28)
    }
    gem(q,amber,s*1.41,-5.01,0,.18,.86,.17)
   }
   bar(hand,green,[-.33,-1,0],[1.27,5.71,0],.118)
   daisy(hand,1.22,5.71,0,1.07,0xff94ad)
   break
 }
 case 'Gill':{
   // Open metal meridians keep the tiny pilot visible through the globe.
   for(const a of [-.67,.67,1.57])ring(h,gold,0,0,0,1.86,.098,0,a)
   ring(h,sea,0,0,0,1.92,.092)
   ring(h,gold,0,1.56,0,1.08,.2)
   ring(h,gold,0,-1.56,0,1.08,.22)
   ball(h,0xff5523,.21,.09,0,1.15,.92,.78)
   bar(h,0xfb7e0b,[-.35,0,.06],[-1.36,.63,0],.13,.53,4)
   bar(h,0xff9a13,[-.35,0,.06],[-1.26,-.53,0],.13,.46,4)
   ball(h,white,.77,.34,.61,.309);ball(h,ink,.79,.39,.86,.149)
   for(const s of [-1,1]){
    fold(tr,0xff5e24,[0,3.31,-.73],[1.43*s,2.71,-.78],[3.71*s,.24,-2.73],[1.01*s,-3.33,-3.06])
    fold(tr,ivory,[0,3.31,-.73],[1.05*s,2.81,-.86],[2.41*s,.26,-2.79],[.71*s,-3.43,-3.08])
   }
   bow(b,amber,0,2.73,1.01,.73)
   ring(hand,gold,1.16,2.41,0,1.78,.136,0)
   gem(hand,sea,1.16,2.41,0,.91,1.26,.91)
   break
 }
 case 'Sola':{
   for(let i=1;i<16;i++){
    const a=i*TAU/16
    bar(tr,amber,[sin(a)*1.91,3.33+cos(a)*1.91,-1.94],[sin(a)*3.76,3.33+cos(a)*3.76,-1.94],.41,.81,5)
    gem(tr,ivory,sin(a)*3.37,3.33+cos(a)*3.37,-1.28,.17,.41,.13,0,0,-a)
   }
   for(const s of [-1,1]){
     fold(suit,ivory,[0,1.64,1.19],[s*1.21,1.43,.31],[s*2.81,-3.77,-1.28],[s*.83,-2.71,1.05])
     ball(h,amber,s*1.37,-.28,.37,.31,.73,.29)
   }
   bar(b,ivory,[-1.41,3.39,.97],[1,1.32,.96],.61,.34)
   ball(hand,plum,.41,1.42,0,.83);ring(hand,amber,.41,1.42,0,.93,.16,0)
   break
 }
 case 'Orris':{
   bar(h,ivory,[0,-.33,.91],[.48,-3.33,1.63],.78,.08)
   for(const s of [-1,1]){
    ball(h,ivory,s*.49,-.37,1.06,.64,.27,.37,0,0,s*.19)
    line(h,copper,.117,[s,1,0],[s*1.52,2.21,-.41],[s*2.11,2.53,-.11],[s*2.41,3.19,-.68])
    bar(h,copper,[s*1.62,2.24,-.39],[s*1.52,3.1,-.39],.15,0)
   }
   for(let y=0;y<4;y++)for(let i=0;i<8;i++){
    const a=(i+y*.5)*TAU/8,r=1.82+y*.23
    ball(suit,[0x98b774,0x708c58,0x517954,0x3c6247][y],r*sin(a),2.96-y,-r*cos(a),.99,1.24,.49,-.35,-a)
   }
   bar(b,copper,[0,3.46,1.01],[0,2.13,2.74],.16)
   ball(b,amber,0,1.24,2.71,.92,1.21,.92)
   for(const y of [.23,2.19])cyl(b,copper,0,y,2.71,.72,.79,.32)
   break
 }
 case 'Sizzle':{
   spikes(h,0xff6517,0,1.47,0,1.31,8)
   bar(h,0xf34f1d,[0,1,0],[1.84,3.39,-.36],1.17,.02)
   skirt(suit,0x922219,2.12,2.63,3.81,ivory,14,0xb5311a)
   for(let i=-1;i<=1;i++){
    box(suit,ink,i*.76,.08,2.07,.67,1.19,.38)
    box(suit,i===0?ivory:amber,i*.76,.07,2.26,.38,.91,.19)
   }
   for(const a of [p,l])for(let i=0;i<3;i++)ball(a,ivory,0,-.48*i,0,.91,.54,.84)
   bar(hand,copper,[0,-.91,0],[1.21,1.94,0],.22)
   cyl(hand,ink,1.56,2.54,.19,1.69,1.77,.54,16,1.04)
   ball(hand,white,1.55,2.86,.46,1.31,.21,1.07,1.04)
   ball(hand,amber,1.56,2.91,.61,.61)
   for(let i=0;i<5;i++)sculpt(hand,'fang',i%2?amber:0xff5416,.482+i*.55,4.61+.294*sin(i),.093,.424,1.394,.403,0,.72,-.27)
   break
 }
 case 'Panna':{
   hair(h,white,true)
   cyl(h,0xe4a257,0,3.29,0,1.19,.05,3.84,10,0,0,.16)
   for(let i=0;i<4;i++)ring(h,ivory,-i*.11,1.74+i*.68,0,1.13-i*.21,.06)
   ball(suit,ivory,0,.31,0,2.34,2.29,2.27)
   for(const a of [p,l])ball(a,0xe1e79c,0,-.46,0,1.04,1.61,.97)
   for(let i=0;i<22;i++){
    const a=i*.96,y=.25+1.71*sin(i*3.15+.56*i),r=sqrt(2.38**2-(y-.31)**2)
    bar(suit,[red,amber,sea][i%3],[r*sin(a),y,r*cos(a)],[r*sin(a)+.11,y+.32,r*cos(a)],.091)
   }
   for(const s of [-1,1]){
    ball(b,red,s*.37,2.79,1.32,.39)
    bar(b,green,[s*.36,2.94,1.32],[0,3.76,1.17],.06)
   }
   break
 }
 case 'Moss':{
   ball(h,0x5f752d,0,1.09,0,1.58,1.01,1.37)
   line(h,green,.14,[0,1.26,0],[.29,2.84,0],[1.28,3.19,0])
   daisy(h,1.54,3.48,.12,1.21)
   cyl(suit,0xbc673c,0,2.33,0,1.42,2.53,2.44,12,0,0,-.21)
   ring(suit,0xe79855,.22,3.41,0,2.42,.38,PI/2,-.21,0)
   line(suit,ink,.089,[1.59,3.46,1.88],[.96,2.92,2.14],[1.18,2.21,1.84],[.44,1.46,1.72])
   for(let i=0;i<8;i++){
     let a=i*PI/4
     gem(suit,i%2?green:0x829433,2.08*sin(a),3.97,1.89*cos(a),.61,1.31,.49,.76,a)
   }
   bar(hand,copper,[0,-4.16,0],[.69,4.39,0],.18)
   gem(hand,silver,.82,4.66,0,1.16,1.61,.41)
   break
 }
 case 'Nana Nix':{
   glasses(h,copper);ball(h,white,.12,1.36,-.62,1.39,1.24,1.23)
   skirt(suit,0x733967,1.96,2.41,4.18,ivory)
   ring(b,0x435492,0,3.23,0,1.84,.67)
   ball(tr,0x283d87,0,2.26,-2.21,2.31,2.28,2.27)
   for(let i=0;i<7;i++)ring(tr,i%2?0x6e8bc3:0x405da4,0,2.26,-2.21,2.32,.16,.42,i*.56)
   for(const [a,s] of [[hand,1],[other,-1]]){
     bar(a,ivory,[-.34*s,-1,0],[1.18*s,4.61,.11],.18,.07)
     ball(a,amber,-.34*s,-1,0,.23)
   }
   break
 }
 case 'Skim':{
   sculpt(h,'lock',sea,1.112,1.374,.549,.711,2.013,.711,.37,.44,-1.08)
   for(let i=0;i<4;i++)bar(h,i%2?sea:hc,[0,1.26,-1],[i*.58,1.51-i*.49,-3.7],.86,.01)
   const brd=joint(b,'board',-2.94,-.28,.09);brd.rotation.z=-.22
   for(let j=0;j<5;j++)sculpt(brd,'sepal',j%2?white:sea,.44-j*.128,-2.82+j*.237,.483,.251,1.348,.09,0,0,.45-j*.261)
   ball(brd,0x18747b,0,.15,0,1.37,4.24,.36);ball(brd,ivory,0,.15,.22,1.19,3.99,.29)
   for(let i=0;i<4;i++)gem(brd,0x168981,0,-1.79+i*1.09,.46,.67,.73,.11)
   fold(tr,ivory,[1,5.92,0],[4.31,1.66,-2.28],[1.36,-.12,-1.33])
   fold(tr,sea,[1.18,5.39,.19],[3.71,1.89,-1.61],[1.41,.26,-1.05])
   break
 }
 case 'Jolt':{
   bar(h,ink,[-.642,1.314,0],[-1.61,2.31,0],.733,.54,5);bar(h,ink,[-1.61,2.31,0],[-.92,3.237,0],.54,.244,5)
   for(const s of [-1,1]){
    ball(h,amber,1.49*s,.03,.11,.47,.74,.68)
    for(const x of [1.18,1.77])bar(h,amber,[x*s,.11,0],[x*s,1.86,0],.115)
    for(let i=0;i<4;i++)fold(tr,i%2?amber:0xfb9411,[0,3.57,-.91],[s*(3.77-.23*i),3.19-i*1.31,-2.11],[s*.96,-3.74,-3.66])
   }
   line(hand,amber,.26,[1,-3.37,.43],[2.46,-1.09,.71],[1.36,-1,.33],[2.48,1.79,.35],[1.39,1.71,.44],[2.92,4.78,0],[1.73,6.78,0])
   bar(hand,ivory,[1,-3.37,.43],[1.73,6.78,0],.046)
   break
 }
 case 'Rivet':{
   cyl(h,amber,0,1.16,0,1.87,1.72,.36);gem(h,ivory,0,1.32,1.763,.267,.368,.134)
   ball(h,amber,0,1.31,0,1.58,1.07,1.56)
   for(let i=0;i<5;i++)ball(tr,ink,-1.28-.33*i,4.96-i*1.31,-1.53-i*.34,.82-i*.07,.99,.73)
   bar(b,amber,[-1.42,3.41,.95],[1.47,.74,1.41],.34)
   for(let i=0;i<5;i++)ring(hand,gold,.39*i,-.47*i,.33,.37,.124,.63,i*PI/2)
   ball(hand,ink,2.16,-2.66,.41,2.02)
   ring(hand,copper,2.16,-2.66,.41,2.02,.18)
   tassel(other,gold,.31,0,0,2.66)
   break
 }
 case 'Pip & Gulp':{
   spikes(h,0xbaca47,0,1.1,0,1.36)
   cyl(tr,0x79618f,0,2.01,-1.46,1.43,1.41,4.96)
   for(const y of [1.13,2.44])ring(b,ivory,0,y,0,1.78,.36,1.44,0,.42)
   line(hand,ivory,.41,[-2,.61,-2.93],[.84,-1,-1.73],[1.11,.74,-.94],[1.28,2.34,0])
   ball(hand,0xb4cb38,1.48,2.77,0,1.84,1.74,1.67);ball(hand,0x361729,1.48,2.77,1.527,1.706,1.712,.214)
   cyl(hand,ink,1.48,2.77,1,1.74,1.76,.96,12,PI/2)
   ring(hand,amber,1.48,2.77,1.61,1.74,.21,0)
   for(const s of [-1,1]){
    ball(hand,white,1.48+s*.69,4.42,.86,.62)
    ball(hand,ink,1.48+s*.69,4.44,1.38,.29)
    bar(hand,ivory,[1.48+s*.82,4.04,1.84],[1.48+s*.8,3.29,1.998],.34,0)
   }
   ball(hand,red,1.48,1.58,2,.93,.28,1.23)
   break
 }
 case 'Iris':{
   for(let i=0;i<7;i++){
     const r=1.46+i*.23
     cyl(suit,i%2?0x542747:ink,0,2.63-i*.68,0,r+.26,r-.17,.81,12)
     ring(suit,i%2?0x875572:plum,0,2.24-i*.68,0,r+.22,.11)
   }
   box(hand,ink,.74,1.74,0,3.44,2.13,1.34)
   box(hand,ivory,1.82,2.96,.08,1.09,.63,1.09)
   for(let i=0;i<3;i++)cyl(hand,[gold,ink,0xad76c5][i],.74,1.73,.69+i*.48,1.06-i*.12,1.06-i*.12,.55,12,PI/2)
   for(let i=0;i<3;i++){
    box(tr,ivory,-1.72,2.64-i*1.91,-1.67-i*.93,1.61,1.96,.11,.38,0,.21*i)
    box(tr,plum,-1.72,2.83-i*1.91,-1.83-i*.93,1.31,1.33,.12,.38,0,.21*i)
   }
   break
 }
 case 'Check':{
   for(let i=0;i<5;i++)for(let k=0;k<5;k++){
    box(tr,(i+k)%2?ivory:ink,(i-2)*.96,2.85-k*1.26,-1.44-k*.33,.964,1.37,.25,.26)
   }
   bar(tr,ink,[0,2.34,-1.41],[0,5.11,-2.36],1.89,1.16)
   ball(tr,ink,0,4.78,-3,1.13,1.08,1.68,.18)
   for(const s of [-1,1]){
     gem(tr,amber,s*.66,5.07,-3.92,.24,.31,.31)
     gem(tr,ink,s*.56,5.81,-2.51,.51,.88,.61)
   }
   bar(hand,ivory,[0,-4.69,0],[.61,6.76,0],.17,.14)
   gem(hand,gold,.63,6.84,0,.74,1.39,.61)
   break
 }
 case 'Rally':{
   skirt(suit,0xcdd400,1.37,3.19,2.71,ivory,20,0x9fa313)
   ring(h,red,0,.79,0,1.57,.22)
   for(let i=0;i<6;i++)ball(tr,ink,-.43-.33*i,5.91-i*.74,-1.29-i*.39,.72-i*.05,.61,.54)
   bar(hand,copper,[0,-.81,0],[.72,2.48,0],.16)
   ring(hand,red,1.03,3.61,0,1.77,.23,0)
   for(let i=-3;i<=3;i++){
    const x=.46*i,r=sqrt(1.71**2-x*x)
    box(hand,ivory,1.03+x,3.61,0,.063,r*2,.09)
    box(hand,ivory,1.03,3.61+x,0,r*2,.064,.09)
   }
   ball(other,0xe4ef32,-.54,1.11,0,.63)
   break
 }
 case 'Mara':{
   skirt(suit,0x8c132a,1.81,2.93,5.96,amber,12,0x52112f)
   cape(tr,red,3.8,7.13)
   ring(h,amber,0,1.44,0,1.12,.18)
   for(let i=0;i<6;i++){
    const a=i*TAU/6
    gem(h,amber,1.1*sin(a),2.22,1.1*cos(a),.31,1.08,.31)
    gem(hand,ivory,.26*i,1.48+i*.86,0,.72,.54,.41)
   }
   bar(hand,amber,[-.22,-1,0],[1.41,6.51,0],.13,.067)
   bar(hand,gold,[-1.1,.89,0],[1.39,.68,0],.21)
   gem(hand,red,.02,.66,.22,.29,.43,.24)
   break
 }
 case 'Corvin':{
   for(const [a,s] of [[p,1],[l,-1]]){
    for(let i=0;i<6;i++){
     const x=s*(3.29-.44*i)
     bar(a,i%2?ink:navy,[0,0,-.24],[x,-2.68-.87*i,-1.79],.83,.04,5)
     bar(a,blue,[.42*s,-1.64,.31],[x,-2.66-.87*i,-1.57],.42,0,4)
    }
   }
   bow(b,red,0,3.3,1.07,.8)
   box(tr,ivory,0,2.11,-1.51,3.49,2.21,.32,0,0,-.3)
   line(tr,copper,.086,[-1.37,3.64,-1.74],[.26,1.89,-1.74],[1.94,2.58,-1.74])
   ball(tr,red,.26,1.89,-1.74,.33)
   break
 }
 case 'Nell':{
   cyl(h,ink,0,1.27,0,1.86,1.74,.54,12,0,0,-.24)
   ring(h,gold,0,1.11,0,1.81,.13)
   skirt(suit,0x215a61,1.71,3.06,3.24,amber,18,ivory)
   for(let i=0;i<6;i++)ball(tr,copper,-1.17-.43*i,5.46-i*.81,-1.29-i*.29,.63-i*.05,.64,.61)
   bow(b,red,0,3.27,1.11,.83)
   line(hand,amber,.111,[0,0,0],[.42,2.57,0],[1.78,1.89,0])
   clock(hand,1.81,1.29,.11,1.64)
   bar(other,ink,[0,0,0],[-1.61,4.26,0],.43,.03)
   break
 }
 }
}
// Wardrobe and relaxed arm/leg poses are defined in the same local frame as the sculpted meshes.
function tailored(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w}){
 const L=b.getObjectByName('legL'),R=b.getObjectByName('legR')
 const trim=[0xebb340,0xffe5ae,0xfdf3d1],rose=0xd42545,deep=0x381735
 const seed=Object.keys(style).indexOf(name)
 function rest(right,left,bendR,bendL,tilt=0){
  p.rotation.z=p.userData.spread=right;l.rotation.z=l.userData.spread=-left
  p.rotation.x=p.userData.raise=bendR;l.rotation.x=l.userData.raise=bendL
  hand.rotation.z=hand.userData.tilt=tilt
 }
 function panels(o,c,top,low,r1,r2,n,depth,angle=0,cut=.45){
   for(let i=0;i<n;i++){
    const a=i*TAU/n+angle,da=PI/n
    const xyz=(a,r,y)=>[r*sin(a),y,r*cos(a)*depth]
    const pts=[xyz(a-da,r2,low),xyz(a,r2*1.09,low-cut),xyz(a+da,r2,low),xyz(a+da,r1,top),xyz(a-da,r1,top)]
    fold(o,Array.isArray(c)?c[i%c.length]:c,...pts)
    line(o,trim[seed%3],.039,...pts.slice(0,3))
   }
 }
 function lapels(c,d=gold,length=2.05){
  for(const s of [-1,1]){
   sculpt(b,'lapel',c,s*.49*w,3.78-length*.5,1.05*w,w*.52*s,length*.53,.62,-.076,s*.12,-s*.39)
   bar(b,d,[s*1.11*w,3.78,w*.959],[0,3.78-length,1.15*w],.048,.03)
  }
 }
 function buttons(c=amber,from=1.33,to=3.15,d=.48){
  for(let y=from;y<=to;y+=d)ball(b,c,0,y,w*(.94+.15*(y-1.54)),.127,.127,.104)
 }
 function crown(o,c,x,y,z,r,n,depth=1){
  for(let i=0;i<n;i++){
   const a=i*TAU/n
   gem(o,c,x+r*sin(a),y,z+r*cos(a)*depth,.119,.17,.119,0,a)
  }
 }
 function bracers(c){
  for(const [a,s] of [[p,1],[l,-1]]){
    bar(a,c,[s*.715,-1.86,.36],[s*.706,-2.25,.79],.439,.36)
    bar(a,gold,[s*.705,-2.22,.762],[s*.706,-2.29,.83],.382,.396)
  }
 }
 function swoop(o,c,x,y,z,length,width,flip=1){
  const q=joint(o,'ribbon',x,y,z)
  for(let i=0;i<6;i++){
   const at=(k,f)=>[flip*(k*.31+sin(k*.84)*.31+f*width*(1+k*.24)),k*-length/6,-k*.34+cos(k)*.09]
   fold(q,c,at(i,-1),at(i+1,-1),at(i+1,1),at(i,1))
   bar(q,amber,at(i,-1),at(i+1,-1),.051)
  }
 }
 function curls(c,n=5){
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const a=TAU*j/n
   ring(h,c,s*(1.32+.56*sin(a)),.58+.54*cos(a),.38,.339,.126,0,s*.15)
  }
 }
 rest(.166,.295,-.13,-.21)
 L.rotation.y=-.207;R.rotation.y=.16
 R.rotation.z=(seed%3)*.047
 if(['Paige','Panna','Rally','Sola','Hocus','Tess','Fen','Nell','April','Iris','Vitra','Toll','Gill'].includes(name)){
   L.rotation.z=.17;L.userData.lift=L.rotation.x=-.21;R.rotation.z=.047
 }else L.rotation.z=-.062
 switch(name){
 case 'Smudge':break
 case 'Tess':{
   rest(.231,.44,-.054,-.32,.065);curls(0xcb391c)
   for(let i=0;i<3;i++)for(let j=-4;j<5;j++){
    const t=j*.29
    box(b,ink,1.37*sin(t),2.36+i*.551+.32*sin(t),1.38*cos(t),.049,j%2?.121:.216,.114,0,t,.24)
   }
   for(const [x,y,r] of [[.73,1.25,.47],[-.69,1.57,.34],[1.47,-.27,.38]]){
    const z=sqrt(2.68**2-x*x-y*y)+.136
    cyl(suit,deep,x,y,z,r,r,.16,14,PI/2);ring(suit,copper,x,y,z+.107,r,.061,0)
    for(const s of [-1,1])for(const t of [-1,1])ball(suit,ink,x+s*.25*r,y+t*.25*r,z+.11,.068)
   }
   break
 }
 case 'Paige':{
   rest(.22,.34,-.042,-.276,.142);lapels(plum);buttons(gold,1.63,2.58)
   bow(h,ivory,-1.27,1.12,-.049,.762)
   for(const side of [-1,1])sculpt(h,'sepal',ivory,-1.61,1.22+side*.39,0,.314,.73,.376,0,0,side*1.09)
   panels(suit,[ivory,0xf0d39b],1.55,-.163,1.25,2.656,14,1,.14,.433)
   swoop(tr,red,-.41,1.46,-1.28,5.91,.203,-1)
   for(let j=0;j<5;j++) star(other,-1.25+j*.566,1.68+.5*sin(j*.77),.57,.104+.057*(j%2),amber)
   break
 }
 case 'Penny':{
   rest(.34,.23,-.33,.15);lapels(0x712439);buttons(gold)
   for(let k=-1;k<=1;k++){let y=.31*k+.44;line(suit,amber,.045,[1.12,y,1.251],[1.47,y+.34,1.141],[1.84,y-.03,.936])}
   curls(0x61203b,4);crown(h,amber,0,1.68,0,1.28,12)
   break
 }
 case 'Fen':{
   rest(.37,.12,-.24,-.35);lapels(0xffcf87,rose);buttons(amber)
   for(const s of [-1,1]){
    bar(h,0xdd4163,[s*1.11,1.17,.19],[s*1.52,2.04,.23],.41,.025)
    gem(h,gold,s*.883,.954,1.148,.189,.189,.123);line(h,ivory,.048,[.82*s,.779,1.147],[s*1.292,.481,.91],[s*1.4,0,.76])
    for(let i=0;i<4;i++)ball(h,i%2?0x087e8d:0x158f9f,s*(1.568+.463*i),-1.46-.63*sin(i),.21-.264*i,.432-i*.059,.454-i*.071,.416-i*.057)
    bow(h,amber,s*2.51,-2.21,-.24,.41)
    for(let i=0;i<9;i++)bar(tr,gold,[s*(1.25+i*.081),2.95-i*.52,-.961-i*.134],[s*(1.29+i*.081),2.78-i*.52,-.99-i*.134],.038)
   }
   panels(suit,[0x48938e,0x82c7b7],1.31,-1.54,1.14,2.267,14,.91,.31,.49)
   break
 }
 case 'Hocus':{
   rest(.28,.44,-.217,-.35);buttons(amber);bracers(ivory)
   star(suit,.63,-.26,1.74,.491,amber);star(suit,-.78,-.36,1.62,.23,ivory)
   for(const s of [-1,1])sculpt(h,'lock',ivory,s*1.22,2.89,.98,.531,1.315,.35,0,0,-s*.43)
   break
 }
 case 'Snooze':{
   rest(.06,.05,-.32,-.45)
   panels(suit,[0x8e81be,0x7766ae],2.63,.717,2.43,2.878,16,1,.02,.414)
   for(const [e,s] of [[R,1],[L,-1]]){bar(e,ivory,[0,-1.13,0],[s*.3,-3.44,0],.97,.628,13);for(let i=0;i<6;i++)bar(e,0xa596c6,[.906*sin(i),-1.13,.911*cos(i)],[s*.3+.604*sin(i),-3.427,.616*cos(i)],.087)}
   break
 }
 case 'Oriel':{
   rest(.335,.895,-.16,-.24,.14)
   for(const s of [-1,1]){
    tassel(h,red,s*2.03,1.33,.064,1.96)
    tassel(b,red,s*1.12,3.47,.964,2.43)
    bar(b,ivory,[s*1.057,3.603,.736],[0,2.886,1.04],.16,.082)
    for(let k=0;k<4;k++)gem(b,amber,s*(.21+.23*k),3+k*.137,1.145-.053*k,.11,.115,.104)
   }
   break
 }
 case 'Vitra':{
   rest(.227,.612,-.168,.04,.106);curls(0xfe7257)
   for(let i=0;i<16;i++){
    const a=i*TAU/16
    gem(suit,[0xf6585b,sea,0x9150dd,0xa6bdf8][i%4],2.06*sin(a),.631,2.06*cos(a),.391,.621,.333,0,a)
   }
   for(const s of [-1,1]){ring(h,amber,s*1.3,-.381,.518,.352,.072,0);bar(h,amber,[s*1.3,-.344,.484],[s*1.3,-1.169,.484],.071)}
   break
 }
 case 'Gill':{
   rest(.276,.713,-.13,-.36);lapels(0x175968);buttons(gold)
   for(const [e,s] of [[R,1],[L,-1]]){
    bar(e,ivory,[s*.167,-1.67,.15],[s*.341,-4.084,0],.463,.873,14)
    bar(e,0x194746,[s*.341,-3.836,.01],[s*.349,-4.088,0],.851,.912,14)
   }
   ring(h,amber,.81,2.143,0,1.24,.104,.67,.41);break
 }
 case 'Sola':{
   rest(.537,.06,-.04,-.356);lapels(ivory);bracers(amber)
   for(let i=0;i<5;i++)ball(h,ink,-.67-.24*i,1.26-.48*i,-.727,.926,.791,.742)
   ring(b,amber,0,3.813,0,.68,.119);gem(b,amber,0,3.41,1.104,.253,.395,.132)
   break
 }
 case 'Orris':{
   rest(.063,.061,-.38,-.43)
   for(const s of [-1,1]){
    for(let i=0;i<3;i++)sculpt(h,'sepal',0x758246,s*(1.628+.31*i),2.16+.291*i,-.14,.32,.493,.22,0,0,s*.62)
    bar(b,gold,[.583*s,2.293,2.744],[.583*s,.303,2.744],.064)
    fold(suit,0x2e583f,[s*1.58,1.21,.703],[s*.59,.53,1],[s*.691,-3.766,1.012],[s*2.178,-3.022,.471])
   }
   break
 }
 case 'Sizzle':{
   rest(.365,.276,-.271,-.134);lapels(ivory,ink);bow(b,rose,0,3.31,1.494,.65)
   for(let i=0;i<12;i++){let a=i*TAU/12;sculpt(suit,'fang',amber,sin(a)*2.59,-1.337,cos(a)*2.59,.451,.516,.067,0,a)}
   for(let i=0;i<3;i++)sculpt(h,'fang',i===1?amber:0xf54421,-.248+i*.51,2.073,-.196,.828,1.922,.784,.014,1.146,-.33)
   break
 }
 case 'Panna':{
   rest(.41,.415,-.031,.041);curls(white)
   for(const s of [-1,1])for(let i=0;i<5;i++)ball(suit,ivory,s*(.27+i*.41),-1.02+.2*i,1.329-.12*i,.55,.816,.649)
   for(let i=0;i<5;i++){const a=.789*i;bar(h,copper,[sin(a)*1.11,1.64,cos(a)*1.11],[.18*sin(a+1)-.267,4.61,.18*cos(a+1)],.041)}
   bar(hand,copper,[0,-3.944,0],[.57,2.9,0],.102);ball(hand,silver,.62,3.033,0,.694,.412,.691);ball(hand,pink,.63,3.47,0,.653,.659,.648)
   break
 }
 case 'Moss':{
   rest(.234,.361,-.059,-.296)
   for(const s of [-1,1])for(let i=0;i<3;i++)bar(h,green,[0,1.407,0],[s*(.76+i*.24),2.04-i*.245,-.221],.336,.01,5)
   ring(other,amber,0,-.376,0,.46,.082,0);cyl(other,copper,0,-1.26,0,.552,.662,1.17);bar(other,amber,[-.431,-1.1,0],[-1.393,-.691,0],.266,.141)
   break
 }
 case 'Nana Nix':{
   rest(.09,.07,-.317,-.304);panels(suit,[0x853471,0xad4373],1.023,-2.134,1.801,2.71,13,.969,.048,.522)
   for(let j=0;j<4;j++)ring(b,j%2?0x4c6ba4:0x293c73,0,2.52-j*.445,0,1.731+.12*j,.319,1.571,0,.146)
   for(const s of [-1,1])bar(h,silver,[s*.266,1.605,-.677],[s*1.317,3.149,-.778],.079)
   break
 }
 case 'Skim':{
   rest(.256,.113,-.383,-.09);lapels(ivory);swoop(tr,sea,.211,3.491,-1.08,4.86,.43,1)
   for(let j=0;j<5;j++)sculpt(h,'fang',j%2?0x1a9594:0x0f6b73,-1.23+j*.556,1.52,-.635,.634,1.551,.741,-.15,1.1,-.439)
   ring(b,amber,0,1.346,0,1.061,.126);tassel(b,amber,.568,1.65,.936,2.581)
   break
 }
 case 'Jolt':{
   rest(.095,.61,-.23,-.043,.064);buttons(amber);bracers(amber)
   cyl(b,navy,0,3.638,0,1.302,1.891,1.147,8)
   ring(b,amber,0,4.163,0,1.91,.077)
   for(let i=0;i<4;i++)ball(h,ink,-.657-i*.513,1.117+i*.493,-.671,.656-i*.066,.722-i*.08,.746-i*.069)
   break
 }
 case 'April':{
   rest(.106,.557,-.175,-.125,.052);lapels(0xf59b08,ivory);crown(suit,ivory,0,-.767,0,2.15,12)
   for(let j=0;j<7;j++){let a=PI*.5+j*PI/6;sculpt(tr,'sepal',j%2?0xed8f0e:amber,2.423*sin(a),-.443,2.628*cos(a),.911,2.761,.39,-.306,a,0)}
   box(b,ink,0,1.643,1.117,.992,.619,.215);box(b,amber,0,1.643,1.267,.670,.336,.126)
   break
 }
 case 'Ducky':{
   rest(.252,.799,-.227,-.609,.04)
   for(const s of [-1,1]){
    const e=s>0?R:L
    for(let j=0;j<4;j++)bar(e,j%2?navy:ivory,[s*.274,-1.902-j*.361,0],[s*.274,-2.28-j*.361,0],.58,.57)
    bar(b,amber,[s*.784,1.17,.653],[s*.71,3.37,.71],.811)
   }
   for(let j=0;j<2;j++)box(b,ink,0,1.416+.627*j,1.436,1.16,.251,.269)
   break
 }
 case 'Rivet':{
   rest(.054,.348,-.019,-.25);lapels(ivory);buttons(amber)
   for(const [e,s] of [[R,1],[L,-1]]){
    bar(e,navy,[0,0,0],[s*.326,-2.98,.121],.876,.726,10)
    bar(e,amber,[0,-.1,.011],[s*.221,-.69,.066],.891,.912,10)
    bar(e,navy,[s*.304,-2.798,.121],[s*.311,-3.237,.079],.891,.924,10)
   }
   for(let j=0;j<8;j++)ring(b,ink,-1.6+.26*sin(j),3.791-j*.589,.995,.376,.115,.367,j*PI/2)
   crown(hand,amber,2.16,-2.66,.41,2.061,12)
   break
 }
 case 'Pip & Gulp':{
   rest(.312,.256,-.303,-.172,-.413);lapels(0xa47dbf)
   for(const s of [-1,1]){ring(h,copper,s*.647,.955,1.219,.47,.152,0);ball(h,sea,s*.647,.955,1.224,.427,.426,.103)}
   for(let i=0;i<5;i++)ring(hand,amber,.993,1.026+.29*i,-.823+.19*i,.452,.056)
   break
 }
 case 'Iris':{
   rest(.329,.221,-.61,-.145);lapels(ivory)
   for(let i=0;i<10;i++){let a=i*TAU/10;sculpt(b,'sepal',ivory,sin(a)*1.142,3.58,cos(a)*1.142,.511,.681,.231,0,a)}
   for(let i=0;i<3;i++){
    box(other,ivory,-.26,-.755-i*1.441,.1+i*.471,1.303,1.56,.1,-.322,0,-.163)
    box(other,i%2?0x9881a5:0x6a495d,-.26,-.642-i*1.441,.236+i*.471,1,1.02,.084,-.322,0,-.163)
   }
   break
 }
 case 'Slice':{
   rest(.14,.516,-.067,-.404,-.258);swoop(tr,red,0,5.719,-1.38,3.298,.317,-1)
   for(const s of [-1,1])for(let i=0;i<3;i++)ball(h,ink,s*1.187,.284+i*.349,.108,.43)
   break
 }
 case 'Check':{
   rest(.129,.126,-.179,-.147,.061);lapels(ivory);buttons(amber)
   for(const s of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<2;i++){
    const at=(k,l)=>[s*(1.241+k*(.671+l*.106)),3.275-l*1.738,-1.105-l*.171]
    fold(tr,(i+j)%2?ink:ivory,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1))
   }
   for(let j=0;j<5;j++)box(hand,j%2?ink:ivory,.131-j*.044,-1.039-j*.82,.077,.438,.891,.322,0,0,-.04)
   break
 }
 case 'Rally':{
   rest(.152,.73,-.115,-.397,-.035);lapels(ivory);buttons(gold)
   for(const [e,s] of [[L,-1],[R,1]]){bar(e,0xd5de3a,[0,-.32,0],[s*.331,-3.352,0],.524,.317);bow(e,red,s*.31,-3.549,.515,.437)}
   ball(p,ivory,.451,-.659,.091,.942,1.221,.891,0,0,.346)
   break
 }
 case 'Mara':{
   rest(.239,.329,-.17,-.167,.081);lapels(ivory,amber,2.69)
   for(const s of [-1,1]){
    fold(tr,0xa3172d,[0,1.346,-1.64],[s*3.577,5.056,-1.706],[s*4.63,-5.125,-2.46],[s*1.653,-4.38,-1.844])
    line(tr,amber,.079,[0,1.346,-1.64],[s*3.577,5.056,-1.706],[s*4.63,-5.125,-2.46])
    for(let k=0;k<3;k++)sculpt(tr,'sepal',amber,s*(3.12+.336*k),-3.34,-1.81,.251,.749,.146,0,0,-s*(k-1)*.514)
   }
   fold(suit,ivory,[0,1.345,1.153],[.937,-4.157,3.051],[-.937,-4.157,3.051])
   break
 }
 case 'Corvin':{
   rest(.408,.519,-.142,-.206);lapels(ivory);buttons(gold)
   for(let j=0;j<6;j++)sculpt(h,'lock',ink,1.09+.375*j,.519-j*.519,-.871-j*.165,.547,1.221,.277,.233,.107,.554)
   for(const s of [-1,1])for(let k=0;k<4;k++)sculpt(tr,'sepal',k%2?navy:ink,s*(.612+k*.348),-.542,-1.297,.553,3.926,.279,.345,0,.119*s*k)
   box(other,ivory,-.342,-.592,.16,1.636,1.224,.109,0,0,.289);ball(other,red,-.342,-.59,.253,.198)
   break
 }
 case 'Skip':{
   rest(.768,.457,-.41,-.11);lapels(ivory);buttons(gold)
   swoop(tr,red,-.69,3.09,-1.01,6.381,.452,-1)
   for(let j=0;j<4;j++)box(h,ink,1.641,-.716-j*.119,1.759,.52,.067,.049)
   for(const s of [-1,1])ball(h,white,-.32+s*.617,.638,2.31,.071)
   break
 }
 case 'Toll':{
   rest(.625,.84,-.14,-.375);bracers(gold)
   for(const [o,s] of [[hand,1],[other,-1]])for(let j=-1;j<=1;j++){
    const x=s*j*.552,y=-1.12-abs(j)*.477
    line(o,copper,.057,[0,0,0],[x,y,0])
    cyl(o,gold,x,y-.328,0,.439,.138,.64,10);ring(o,amber,x,y-.625,0,.432,.071);ball(o,ink,x,y-.71,0,.142)
   }
   ball(h,0xc0fffc,-.247,.421,.989,.127);ball(h,navy,0,.244,.96,.513,.378,.221);ball(h,0x3effe1,0,.269,1.116,.287,.303,.126);ring(h,gold,0,.244,1.12,.521,.055,0)
   break
 }
 case 'Nell':{
   rest(.233,.813,-.178,-.31,.044);lapels(ivory);buttons(amber)
   for(let j=0;j<12;j++)ring(b,gold,1.253-.198*j,2.781-j*.217,.641+.647*sin(j*.27),.149,.044,0,j*.814)
   for(const e of [R,L])for(let j=0;j<3;j++)ball(e,amber,(e===R?1:-1)*.323,-2.781-.221*j,.546,.078)
   break
 }
 }
}

export function kit(){detail=true;return {joint,bake,ball,cyl,ring,bar,box,gem,stroke,fold,line,part,patch,textile,stitch,sculpt,face,hair,limbs,style,tassel,bow,digitGrip,wrapped}}
