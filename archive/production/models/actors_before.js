// Elsefall | articulated miniatures. Meshes are built once and shared by name.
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
 const k=max(w,h,d)>.95?16:max(w,h,d)>.43?10:7
 part(o,primitive('o'+k,()=>new THREE.SphereGeometry(1,k,k*.5+1)),c,x,y,z,w,h,d,...r)
}
function box(o,c,x,y,z,w,h,d,...r){part(o,primitive('box',()=>new THREE.BoxGeometry()),c,x,y,z,w,h,d,...r)}
function cyl(o,c,x,y,z,b,t,h,n=10,...r){part(o,primitive([b,t,n].join(),()=>new THREE.CylinderGeometry(t,b,1,n,1)),c,x,y,z,1,h,1,...r)}
function ring(o,c,x,y,z,r,b,...a){part(o,primitive('r'+r+','+b,()=>new THREE.TorusGeometry(r,b,5,18)),c,x,y,z,1,1,1,...(a.length?a:[PI/2]))}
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
function hair(o,c,round=false,bob=false){
 const blunt=['Paige','Oriel','Iris','April'].includes(o.castName)
 if(blunt){
   ball(o,c,0,.84,-.08,1.42,.827,1.29);cyl(o,c,0,.93,-.08,1.42,.79,.9,16)
   for(let i=0;i<=12;i++){
    const a=.89+i*(TAU-1.78)/12
    const pt=(u,r,y)=>[sin(u)*r,y,cos(u)*r-.11]
    fold(o,c,pt(a,1.94,-1.27),pt(a+.38,1.94,-1.27),pt(a+.38,1.39,.58),pt(a,1.39,.58))
    bar(o,c,pt(a,1.94,-1.27),pt(a+.38,1.94,-1.27),.046)
   }
   for(let j=0;j<6;j++){let a=(j-2.5)*.33;ball(o,c,sin(a)*1.18,.92,cos(a)*1.15,.35,.62,.27,0,a,.02)}
 }else{
  ball(o,c,0,.48,-.35,1.48,1.41,1.33)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,s=sin(a),k=cos(a),front=k>.6
   if(front&&['April','Slice','Rivet'].includes(o.castName))continue
   if(round)ball(o,c,s*1.18,front?1.14:.67,k*1.07,front?.46:.57,.63,.54,.14*s,.1,s*.31)
   else sculpt(o,'lock',c,s*1.18,front?1.12:.47,k*1.05-.07,.49,front?.79:1.2,.51,.14*s,a,.19+s*.29)
  }
 }
}
function face(o,c,name,hairColor){
 sculpt(o,'head',c);sculpt(o,'nose',c)
 const eye=['Skim','Pip & Gulp','April','Fen','Moss','Sola','Panna'].includes(name)?0x0c7c77:['Iris','Paige','Tess','Hocus'].includes(name)?0x704097:0x92431c
 const proud=['Sola','Mara','Oriel','Vitra','Iris','Rivet','Check','Nell'].includes(name)
 const beam=['Smudge','Fen','Slice','Ducky','Sizzle','Pip & Gulp','Rally'].includes(name)
 const sleepy=['Snooze','Orris','Oriel','Moss'].includes(name)
 for(const s of [-1,1]){
  ball(o,c,s*1.16,-.07,.008,.224,.336,.19)
  if(!sleepy){
   ball(o,white,s*.486,-.06,1.012,.269,.17,.085,0,.375*s,.16*s)
   ball(o,eye,s*.457,-.06,1.085,.151,.17,.068,0,.39*s)
   ball(o,0x241531,s*.456,-.05,1.136,.092,.127,.039,0,.39*s)
   ball(o,white,s*.444-.046,.016,1.181,.049)
   line(o,ink,.037,[.216*s,.013,1.09],[.453*s,.117,1.084],[.687*s,.116,.975],[s*.831,.183,.889])
   if(!proud)bar(o,ink,[s*.61,.09,1.018],[s*.801,.099,.921],.031,.009)
  }else line(o,ink,.047,[s*.24,-.067,1.074],[s*.48,-.13,1.032],[s*.79,-.014,.924])
  bar(o,ink,[s*.237,proud?.229:.343,1.09],[s*.644,.39,1],.066,.037)
  bar(o,ink,[s*.644,.39,1],[s*.841,.325,.849],.037,.012)
  ball(o,c===dark?0x9d4133:c===tan?0xcd5945:0xff9583,s*.733,-.336,.91,.175,.066,.055,0,.55*s)
 }
 const lip=c===dark?0x471121:0x922938
 if(beam){ball(o,lip,0,-.63,1.026,.37,.161,.062,0,0,.076);ball(o,white,0,-.576,1.073,.293,.074,.034,0,0,.076)}
 else {line(o,lip,.046,[-.251,-.568,1.061],[0,-.635,1.077],[.252,-.556+(proud?.032:0),1.05]);ball(o,0xe78277,.011,-.682,1.061,.146,.042,.031)}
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
 Smudge:[dark,0x15368c,ivory,blue,0x262957,copper,1.12],
 Tess:[porcelain,0xff6425,0x9d202a,ivory,porcelain,ink,.86],
 Paige:[porcelain,ink,plum,ivory,plum,0x84223a,.87],
 Slice:[tan,ink,green,ivory,ivory,copper,1.09],
 April:[porcelain,navy,0xffb70f,amber,0x39204b,amber,.9],
 Ducky:[tan,amber,0xf9b520,navy,navy,red,1.34],
 Fen:[porcelain,0x228da2,0xed5267,pink,0x3c576b,pink,.86],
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
 Jolt:[dark,ink,navy,navy,navy,amber,1.06],
 Rivet:[dark,ink,0x343050,0xffc230,navy,copper,1.23],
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
 cyl(b,sc,0,3.86,0,.49,.48,1.2)
 if(!floater)face(h,sc,name,hc)
 if(!floater&&!['Smudge','Fen','April','Moss','Panna','Snooze'].includes(name))hair(h,hc,['Tess','Vitra','Slice','Sola','Rally'].includes(name),['Paige','Iris','Oriel'].includes(name))
 for(const s of [-1,1]){
  const arm=s===1?p:l,leg=joint(b,s===1?'legR':'legL',s*.64*w,.16,0)
  const radius=big?.63:slim?.39:.49
  const k=big?1.3:slim?.786:.946
  sculpt(leg,'leg',pants,0,0,0,s*k,1,k)
  sculpt(leg,'boot',shoe,0,0,0,s*k,1,k)
  sculpt(leg,'sole',ink,0,0,0,s*k,1,k)
  leg.scale.y=1.18
  for(let i=0;i<2;i++)bar(leg,i?gold:shoe,[s*.35*k,-3.41+i*.102,0],[s*.35*k,-3.32+i*.102,0],.49*k,.49*k)
  if(name==='April'||name==='Nell'||name==='Jolt')bar(leg,shoe,[s*.35*k,-3.41,0],[s*.26*k,-2.51,0],.48*k,.58*k)
  const rs=big?.68:slim?.44:.52
  sculpt(arm,'sleeve',sleeve,0,0,0,s,1,rs*1.85)
  bar(arm,sc,[s*.72,-1.76,.21],[s*.7,-2.55,1.13],rs*.74,rs*.56)
  sculpt(arm,'fist',sc,0,0,0,s,1,1)
  ball(arm,sc,s*.48,-2.43,1.23,.168,.177,.281,-.35)
  for(let i=0;i<3;i++)ball(arm,sc,s*.706,-2.442-i*.154,1.489,.222,.088,.111)
  if(name!=='Ducky')bar(arm,coat,[s*.66,-1.61,.18],[s*.72,-1.83,.23],.637,.651)
 }
 tailored(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w})
 switch(name){
 case 'Smudge':{
   hair(h,0x182764,true);for(let j=0;j<13;j++)ring(h,blue,1.283*sin(j),1.706+.334*cos(j*2.7),1.196*cos(j),.436,.184,.256,j,.28)
   ball(h,blue,-.5,1.6,-.38,.91,.68,.94);tassel(h,0xff5b1b,-1.33,.13,.15,1.78)
   skirt(suit,ivory,.94,2.41,2.3,blue,12,0xf1cd93)
   for(const [a,s] of [[p,1],[l,-1]]){
    bar(a,ivory,[s*.07,.02,0],[s*.91,-2.9,.35],.76,1.29,10)
    bar(a,blue,[s*.83,-2.49,.31],[s*.94,-2.94,.35],1.27,1.34,10)
    for(let i=0;i<5;i++)ball(a,blue,s*(1.59+.22*cos(i)), -1.75-.31*sin(i),-.46+.33*cos(i*5),.13+.055*(i%3))
   }
   for(const s of [-1,1])bar(b,0xf8611d,[-1.18,3.72,s*1.26],[1.17,1.02,s*1.043],.146,.12)
   ring(b,blue,0,1.16,0,1.1,.18)
   bar(hand,copper,[0,-3,0],[1.48,5.34,0],.18,.33)
   bar(hand,amber,[1.27,4.11,0],[1.54,5.39,0],.45,.68)
   bar(hand,ivory,[1.5,5.28,0],[1.68,6.5,0],.59,.97)
   ball(hand,blue,1.74,6.84,0,.99,1.06,.98)
   bar(hand,blue,[1.78,7,0],[2.91,8.57,-.16],.86,0)
   bar(hand,0x4a90fa,[1.72,6.8,.85],[2.91,8.57,-.16],.23,0)
   tassel(hand,0xfb5421,1.89,4.78,0,2.34)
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
export function createActor(unit){
 const key=unit.kind+'|'+unit.name+'|'+(unit.kind==='minion'?unit.team:'')
 if(!prototypes.has(key))prototypes.set(key,build(unit))
 const root=prototypes.get(key).clone(),j={}
 root.traverse(o=>{if(o.name)j[o.name]=o})
 const {body:b,head:h,coat,legR,legL,armR:p,armL:l,train,prop,pawR,pawL}=j
 const y=b.position.y,isHero=unit.kind==='hero',height=isHero?12:4.62
 const phase=Math.random()*TAU
 let stride=phase,move=0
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
  if(legR)legR.rotation.x=.67*walk+.28*slam+(legR.userData.lift||0)*(1-move)
  if(j.board)j.board.rotation.y=.14*sway
  if(j.lamp)j.lamp.rotation.z=.32+.055*breath
  if(j.spool)j.spool.rotation.y=.25*sway
  if(j.bellhat)j.bellhat.rotation.y=time*.57
  if(j.ribbon)j.ribbon.rotation.z=.11*sway+.14*walk
  if(j.wisp)j.wisp.rotation.y=.3*time
  if(legL)legL.rotation.x=-.67*walk-.29*slam
  if(p){
   p.rotation.set((p.userData.raise||0)-walk*.31-.86*slam-.08*breath+.35*wind,-.5*slam,(p.userData.spread||.09)+.065*sway+punch*.32)
   if(l)l.rotation.set((l.userData.raise||0)+walk*.29-(cast?.76:.32)*punch+.05*breath,.28*punch,(l.userData.spread||-.07)-.045*breath-.34*punch)
  }
  if(prop)prop.rotation.set(.084*walk+slam*1.57+.09*sway,.08*breath,(prop.userData.tilt||0)-.137*sway-.2*wind)
  if(coat)coat.rotation.set(-move*.09+.044*breath,.11*sway+walk*.08,.066*walk)
  if(train)train.rotation.set(.31*move+.11*breath,.19*sway+walk*.08,-wind*.39)
  if(pawR){
   pawR.rotation.set(.37+.21*sway+1.11*slam,-.4*slam,.18*breath)
   pawL.rotation.set(-.24-.335*sway+(cast?1.53:.66)*punch,.55*punch,.23*breath)
  }
 }
 return {root,height,update,dispose(){root.removeFromParent()}}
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
 case 'Smudge':{
   rest(.135,.205,-.14,-.45,-.112);lapels(ivory,copper);buttons(ink,1.53,2.86,.59)
   for(let i=0;i<21;i++){
    const a=i*TAU/21,r=2.32
    sculpt(suit,'sepal',i%3?blue:0x497be2,r*sin(a),-.893+sin(i*15)*.21,r*cos(a),.41,.76,.14,-.44,a)
   }
   for(let j=0;j<4;j++)ring(h,blue,-.68+j*.39,1.39+sin(j)*.21,1.06,.327,.142,0)
   for(let i=0;i<10;i++){
    const a=i*TAU/10
    bar(hand,0x3066f1,[1.58+.55*sin(a),6.3,.55*cos(a)],[2.71+.32*sin(a),8.29+.147*sin(i),.27*cos(a)],.32,.024)
   }
   for(const e of [L,R]){const s=e===R?1:-1;box(e,copper,s*.35,-4.482,.23,1.19,.226,2.11);for(const z of [.69,-.24])box(e,dark,s*.35,-4.62,z,1.13,.232,.31)}
   break
 }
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
