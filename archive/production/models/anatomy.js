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
 if(name==='Smudge'){h.position.y=5.58;h.scale.set(.778,.741,.786);p.scale.y=l.scale.y=hand.scale.y=other.scale.y=1}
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
