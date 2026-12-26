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
