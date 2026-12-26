// Mechanical bestiary. Shared geometry, each creature animates its own parts.
import {Group,Mesh,MeshLambertMaterial,MeshBasicMaterial,BufferGeometry,Float32BufferAttribute,Color,SphereGeometry,CylinderGeometry,OctahedronGeometry,BoxGeometry,Vector3,CircleGeometry,Matrix4,Quaternion,Matrix3} from 'three'
import {createActor} from './actors.js'
const palette=new MeshLambertMaterial({vertexColors:true,side:2}),prototypes=new Map(),{sin,cos,PI}=Math
const dark=0x242043,cream=0xffeed4,gold=0xf9b438,sky=0x89e9ff,teal=0x138297,ink=0x0d2038
const orb=new SphereGeometry(1,9,6),gem=new OctahedronGeometry(),cone=new CylinderGeometry(.04,1,1,7),rod=new CylinderGeometry(1,1,1,8),cube=new BoxGeometry()
const V=(...a)=>new Vector3(...a),up=V(0,1,0)
function segment(parent,name,x=0,y=0,z=0){
 const g=new Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
function shape(root,g,col,x,y,z,a,b,c,q=new Quaternion()){
 const {p,N,C,F}=root.buff??={p:[],N:[],C:[],F:[]},matrix=new Matrix4().compose(V(x,y,z),q,V(a,b,c)),axis=new Matrix3().getNormalMatrix(matrix),color=new Color(col),k=p.length/3,pt=V(),n=V()
 for(let i=0;i<g.attributes.position.count;i++){
  pt.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix)
  n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(axis).normalize()
  p.push(pt.x,pt.y,pt.z);N.push(n.x,n.y,n.z);C.push(color.r,color.g,color.b)
 }
 if(g.index)for(let i of g.index.array)F.push(i+k)
 else for(let i=0;i<g.attributes.position.count;i++)F.push(k+i)
}
function bar(o,col,a,b,r,taper=false){
 const d=V(...b).sub(V(...a)),len=d.length()
 shape(o,taper?cone:rod,col,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,new Quaternion().setFromUnitVectors(up,d.normalize()))
}
function finish(o){
 for(let child of o.children)finish(child)
 if(!o.buff)return
 const {p,N,C,F}=o.buff,g=new BufferGeometry()
 for(let [k,v] of [['position',p],['normal',N],['color',C]])g.setAttribute(k,new Float32BufferAttribute(v,3))
 g.setIndex(F);o.add(new Mesh(g,palette));delete o.buff
}
function bestiary(u){
 const root=new Group(),boss=u.kind==='boss',b=segment(root,'body'),bird=u.name==='Glass Heron',fox=u.name==='Rimefox',worm=u.name==='Rail Leviathan',color=fox||bird?sky:gold
 const h=segment(b,'head',0,bird?3.3:worm?1.1:.94,bird?1.5:worm?2.1:1.01)
 if(bird){
  shape(b,orb,teal,0,0,0,2.72,2.07,3.61)
  bar(b,cream,[0,0,1.91],[0,2,1.1],1.08);bar(b,cream,[0,1.7,1.1],[0,3.42,1.5],.77)
  shape(h,orb,cream,0,0,0,1.44,1.66,1.54)
  bar(h,gold,[0,-.28,.84],[0,-.84,4.9],.78,true)
  for(let i=-1;i<=1;i++)bar(h,teal,[0,.36,-.3],[i*1.6,2.8,-2.95],.62,true)
  for(let i=-2;i<=2;i++)bar(b,i%2?sky:teal,[0,0,-1.4],[i*1.6,.37,-6.7+Math.abs(i)],.89,true)
 }else if(worm){
  shape(b,orb,dark,0,.17,0,3,3.31,3.23)
  shape(h,cube,teal,0,-.5,1.2,5.9,3.83,4.11)
  shape(h,cube,dark,0,-.69,3.19,5.17,1.51,.9)
  for(let s=-2;s<=2;s++)bar(h,cream,[s,-.13,3.65],[s,-1.08,3.76],.37,true)
  for(let i=0;i<5;i++){
   shape(b,orb,i%2?0xc94f37:0x15718d,0,-i*.15,-1.52*i,2.9-.38*i,2.6-.38*i,2)
   bar(b,gold,[0,1.81-.37*i,-i*1.52],[0,4.73-.64*i,-i*1.98],.72,true)
  }
 }else{
  shape(b,orb,fox?teal:dark,0,0,0,1.58,1.52,1.91)
  shape(h,orb,fox?cream:gold,0,0,0,1.64,1.43,1.34)
  shape(h,orb,ink,0,-.12,.97,1.49,.79,.62)
  if(!fox){
   bar(h,ink,[0,1.27,0],[0,2.56,0],.11)
   shape(h,gem,sky,0,2.65,0,.53,.81,.53)
   shape(b,orb,gold,0,0,-1.45,1.41,1.43,.88)
  }
 }
 for(const s of [-1,1]){
  const a=segment(b,s<0?'left':'right',s*(boss?2:1),0,0)
  if(bird){
   for(let i=0;i<7;i++)bar(a,[cream,sky,teal][i%3],[s*.13,.23,1.3-.65*i],[s*(6.9-.58*i),4.66-.53*i,1.8-i*1.42],.91,true)
   bar(b,gold,[s*.88,0,.05],[s*1.11,-3.5,-.4],.22)
   shape(h,orb,dark,s*.91,.23,1.18,.26,.29,.24)
  }else if(worm){
   for(let i=0;i<4;i++)bar(a,i%2?gold:0xe85a2f,[0,0,1.3-i],[s*(4.7-i*.4),2.35-i*.44,-.45-i*1.43],1.13,true)
   bar(h,gold,[s*1.76,.6,.3],[s*3.48,3.49,-2.34],.64,true)
   shape(h,gem,0xff5134,s*1.53,.68,3.39,.74,.55,.67)
  }else{
   shape(h,gem,color,s*.58,-.06,1.55,.21,.39,.22)
   bar(h,fox?teal:dark,[s*.95,.68,0],[s*1.62,2.57,-.7],.61,true)
   shape(a,orb,gold,0,-1.25,1.07,.48,.59,.76)
   shape(a,orb,ink,0,-1.25,-1.06,.48,.59,.76)
   if(fox)bar(a,sky,[0,0,-1.11],[s*1.52,2.11,-4.4],1.13,true)
   else {shape(a,orb,teal,s*.73,.21,.04,.63,.89,.67);bar(a,gold,[s*.6,.73,.24],[s*2.04,1.46,-.86],.39,true)}
  }
 }
 finish(root)
 const shadow=new Mesh(new CircleGeometry(u.r*.89,24),new MeshBasicMaterial({color:0x131033,transparent:true,opacity:.41,depthWrite:false}))
 shadow.name='shadow';shadow.rotation.x=-PI/2;shadow.position.y=.04;root.add(shadow)
 return root
}
export function battleActor(u){
 if(u.kind==='hero')return createActor(u)
 if(u.kind==='minion'){
  const a=createActor(u),body=a.root.getObjectByName('body'),key=u.name+u.team
  if(!prototypes.has(key)){
   const prop=new Group(),col=u.team?0xe62738:0x098ed8
   if(u.engine){
    shape(prop,cube,dark,0,-.74,-.28,3.58,1.31,3.54)
    for(let k of [-1,1])for(let z of [-1,1])bar(prop,gold,[k*1.68,-.84,z],[k*2.28,-.84,z],.85)
    bar(prop,dark,[0,-.05,1.05],[0,.53,4.02],.68)
    bar(prop,gold,[0,.46,3.71],[0,.57,4.24],.83)
    bar(prop,ink,[0,.54,4.24],[0,.57,4.31],.61)
   }else if(u.ranged){
    for(let k of [-1,1]){
     bar(prop,gold,[-1.5,0,1.41],[-1.79,k*1.66,1.08],.13)
     bar(prop,cream,[-1.79,k*1.66,1.08],[-1.79,0,.49],.044)
    }
    bar(prop,ink,[-1.77,0,.44],[-1.77,0,2.48],.07)
    shape(prop,gem,col,-1.77,0,2.38,.24,.22,.55)
    shape(prop,cone,col,0,2.49,0,1.34,1.6,1.34)
   }else{
    shape(prop,cube,gold,-1.31,0,.95,1.8,1.95,.29)
    shape(prop,cube,col,-1.31,0,1.16,1.52,1.64,.19)
    shape(prop,gem,cream,-1.31,0,1.31,.41,.71,.11)
   }
   finish(prop);prototypes.set(key,prop)
  }
  body.add(prototypes.get(key).clone())
  return a
 }
 if(!prototypes.has(u.name))prototypes.set(u.name,bestiary(u))
 const root=prototypes.get(u.name).clone(),b=root.getObjectByName('body'),h=root.getObjectByName('head'),l=root.getObjectByName('left'),r=root.getObjectByName('right'),boss=u.kind==='boss'
 return {root,dispose(){root.removeFromParent()},update(u,dt,t){
  let a=t*2.9+u.id,attack=u.anim==='attack'?sin(PI*Math.min(1,u.animT*3)):0
  b.position.y=(boss?3.9:1.88)+sin(a)*(boss?.39:.15)
  b.rotation.x=.11*sin(a)+attack*.45
  h.rotation.y=.14*sin(a*.48)
  l.rotation.z=.22*cos(a)+.43*attack;r.rotation.z=-l.rotation.z
  l.rotation.x=.23*sin(a*2.5);r.rotation.x=-l.rotation.x
 }}
}
