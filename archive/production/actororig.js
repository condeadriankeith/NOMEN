// Elsefall | articulated miniatures. Meshes are built once and shared by name.
// The silhouette is composed in a +Z facing bind pose. One draw per animated joint.
import * as THREE from 'three'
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
 const k=max(w,h,d)>.95?10:max(w,h,d)>.43?8:6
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
 ball(o,c,0,.39,-.21,1.43,1.42,1.29)
 for(let i=0;i<10;i++){
 const a=i*TAU/10,s=sin(a),k=cos(a),front=k>.6
 ball(o,c,s*1.09,front?.94:round?.61:bob?-.25:.17,k*1.03-.09,round?.6:.39,front?.61:round?.64:bob?1.47:1.03,round?.6:.48,.14*s,.1,s*.31)
 }
}
function face(o,c,eyes=ink){
 ball(o,c,0,0,0,1.21,1.36,1.09)
 for(const s of [-1,1]){
  ball(o,c,s*1.16,-.09,.06,.25,.35,.22)
  ball(o,eyes,s*.48,.02,1.016,.126,.214,.081)
  ball(o,white,s*.48-.05,.105,1.079,.049)
  bar(o,ink,[s*.24,.27,1.025],[s*.7,.36,.94],.051,.035)
  ball(o,0xe47868,s*.74,-.25,.84,.202,.074,.056)
 }
 bar(o,0x813635,[-.18,-.48,1.02],[.21,-.46,1.016],.037)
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
 const b=joint(root,'body',0,4.44),h=joint(b,'head',0,5.15),suit=joint(b,'coat'),tr=joint(b,'train'),p=joint(b,'armR',1.29*w,3.28),l=joint(b,'armL',-1.29*w,3.28)
 const hand=joint(p,'prop',.7,-2.53,1.14),other=joint(l,'off',-.7,-2.53,1.14)
 const floater=['Toll','Gill','Skip'].includes(name),big=w>1.15,slim=w<1
 cyl(b,coat,0,.78,0,1.25*w,.87*w,1.86,10)
 cyl(b,coat,0,2.35,0,.89*w,1.44*w,2,10)
 ball(b,coat,0,3.21,0,1.46*w,.5,1.11*w)
 cyl(b,ink,0,1.38,0,1.04*w,1.06*w,.31)
 cyl(b,sc,0,3.86,0,.49,.48,1.2)
 if(!floater)face(h,sc)
 if(!floater&&!['Smudge','Fen','April','Moss','Panna','Snooze'].includes(name))hair(h,hc,['Tess','Vitra','Slice','Sola','Rally'].includes(name),['Paige','Iris','Oriel'].includes(name))
 for(const s of [-1,1]){
  const arm=s===1?p:l,leg=joint(b,s===1?'legR':'legL',s*.64*w,.16,0)
  const radius=big?.63:slim?.39:.49
  bar(leg,pants,[0,0,0],[s*.21,-2.18,.16],radius*1.07,radius*.8)
  bar(leg,pants,[s*.21,-2.18,.16],[s*.36,-3.97,-.04],radius*.82,radius*.59)
  bar(leg,shoe,[s*.36,-4,0],[s*.31,name==='April'?-2.73:-3.48,0],radius*.86,radius*.97)
  ball(leg,shoe,s*.36,-4.15,.26,radius*1.2,.42,.88)
  ball(leg,ink,s*.36,-4.44,.26,radius*1.23,.131,.89)
  const rs=big?.68:slim?.44:.52
  bar(arm,sleeve,[0,0,0],[s*.72,-1.76,.21],rs,rs*1.07)
  ball(arm,sleeve,0,-.1,0,rs*1.13,rs*1.2,rs*1.14)
  bar(arm,sc,[s*.72,-1.76,.21],[s*.7,-2.55,1.13],rs*.74,rs*.56)
  ball(arm,sc,s*.7,-2.53,1.14,rs*.84)
  if(name!=='Ducky')bar(arm,coat,[s*.66,-1.61,.18],[s*.72,-1.83,.23],rs*1.08,rs*1.1)
 }
 switch(name){
 case 'Smudge':{
   hair(h,0x182764,true);spikes(h,blue,0,.91,0,1.19,11)
   ball(h,blue,-.5,1.6,-.38,.91,.68,.94);tassel(h,0xff5b1b,-1.33,.13,.15,1.78)
   skirt(suit,ivory,.94,2.41,2.3,blue,12,0xf1cd93)
   for(const [a,s] of [[p,1],[l,-1]]){
    bar(a,ivory,[s*.07,.02,0],[s*.91,-2.9,.35],.76,1.29,10)
    bar(a,blue,[s*.83,-2.49,.31],[s*.94,-2.94,.35],1.27,1.34,10)
    for(let i=0;i<5;i++)ball(a,blue,s*(1.59+.22*cos(i)), -1.75-.31*sin(i),-.46+.33*cos(i*5),.13+.055*(i%3))
   }
   for(const s of [-1,1])bar(b,0xf8611d,[-1.18,3.72,s*.83],[1.17,1.02,s*.84],.21,.16)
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
  hair(h,navy,false,true);ball(h,amber,0,1,-.55,1.79,1.53,1.56)
  cyl(h,0xffbd24,0,.84,0,1.98,1.65,.5,16)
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
   box(h,ink,s*.61,.03,1.08,1.21,.69,.37,0,.25*s,-s*.14)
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
   ball(h,sea,-.32+s*.62,.46,2.19,.15,.36,.11)
   cyl(h,copper,1.64,.49+s*.61,1.76,.251,.251,.27,8,PI/2)
   bar(h,ink,[0,2.08,0],[s*1.36,3.83+s*.33,0],.084,.066)
   ball(h,amber,s*1.36,3.83+s*.33,0,.161)
  }
  line(h,sea,.073,[-1,-.14,2.19],[-.34,-.4,2.18],[.31,-.14,2.19])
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
  const a=joint(h,'lamp',0,.67,-.15);a.rotation.z=.35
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
  if(legR)legR.rotation.x=.67*walk+.28*slam
  if(legL)legL.rotation.x=-.67*walk-.29*slam
  if(p){
   p.rotation.set(-walk*.31-.86*slam-.08*breath+.35*wind,-.5*slam,.09+.11*sway+punch*.32)
   if(l)l.rotation.set(walk*.29-(cast?.76:.32)*punch+.05*breath,.28*punch,-.07-.045*breath-.34*punch)
  }
  if(prop)prop.rotation.set(.084*walk+slam*1.57+.09*sway,.08*breath,-.13-.16*sway-.2*wind)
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
   bar(hand,0xff6517,[1.57,4.21,.46],[2.09,6.41,.51],1.11,0)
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
   spikes(h,0x178590,0,1.19,0,1.36,10)
   for(let i=0;i<4;i++)bar(h,i%2?sea:hc,[0,1.26,-1],[i*.58,1.51-i*.49,-3.7],.86,.01)
   const brd=joint(b,'board',-2.94,-.28,.09);brd.rotation.z=-.22
   ball(brd,0x18747b,0,.15,0,1.37,4.24,.36);ball(brd,ivory,0,.15,.22,1.19,3.99,.29)
   for(let i=0;i<4;i++)gem(brd,0x168981,0,-1.79+i*1.09,.46,.67,.73,.11)
   fold(tr,ivory,[1,5.92,0],[4.31,1.66,-2.28],[1.36,-.12,-1.33])
   fold(tr,sea,[1.18,5.39,.19],[3.71,1.89,-1.61],[1.41,.26,-1.05])
   break
 }
 case 'Jolt':{
   spikes(h,ink,0,1.04,0,1.41,10)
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
   cyl(h,amber,0,1.16,0,1.87,1.72,.36)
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
   ball(hand,0xb4cb38,1.48,2.77,0,1.84,1.74,1.67)
   cyl(hand,ink,1.48,2.77,1,1.74,1.76,.96,12,PI/2)
   ring(hand,amber,1.48,2.77,1.61,1.74,.21,0)
   for(const s of [-1,1]){
    ball(hand,white,1.48+s*.69,4.42,.86,.62)
    ball(hand,ink,1.48+s*.69,4.44,1.38,.29)
    bar(hand,ivory,[1.48+s*.82,4.04,1.64],[1.48+s*.8,3.29,1.58],.34,0)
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
