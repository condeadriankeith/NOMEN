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
