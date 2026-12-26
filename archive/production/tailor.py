from pathlib import Path
p=Path('dist/js/actors.js');s=Path('../actororig.js').read_text()
s=s.replace("import * as THREE from 'three'","""import * as THREE from 'three'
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
}""")
s=s.replace('max(w,h,d)>.95?10:max(w,h,d)>.43?8:6','max(w,h,d)>.95?16:max(w,h,d)>.43?10:7')
s=s[:s.index('function hair(')]+"""function hair(o,c,round=false,bob=false){
 const blunt=['Paige','Oriel','Iris','April'].includes(o.castName)
 if(blunt){
   cyl(o,c,0,.93,-.08,1.42,.79,.9,16)
   for(let i=0;i<=12;i++){
    const a=.89+i*(TAU-1.78)/12
    const pt=(u,r,y)=>[sin(u)*r,y,cos(u)*r-.11]
    fold(o,c,pt(a,1.39,.58),pt(a+.38,1.39,.58),pt(a+.38,1.94,-1.27),pt(a,1.94,-1.27))
    bar(o,c,pt(a,1.94,-1.27),pt(a+.38,1.94,-1.27),.046)
   }
   for(let j=0;j<6;j++){let a=(j-2.5)*.33;ball(o,c,sin(a)*1.18,.92,cos(a)*1.15,.35,.62,.27,0,a,.02)}
 }else{
  ball(o,c,0,.48,-.35,1.48,1.41,1.33)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,s=sin(a),k=cos(a),front=k>.6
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
   ball(o,eye,s*.457,-.06,1.071,.138,.177,.068,0,.39*s)
   ball(o,0x241531,s*.456,-.05,1.119,.092,.127,.039,0,.39*s)
   ball(o,white,s*.444-.046,.016,1.154,.049)
   line(o,ink,.037,[.216*s,.013,1.09],[.453*s,.117,1.084],[.687*s,.116,.975],[s*.831,.183,.889])
   if(!proud)bar(o,ink,[s*.61,.09,1.018],[s*.801,.099,.921],.031,.009)
  }else line(o,ink,.047,[s*.24,-.067,1.074],[s*.48,-.13,1.032],[s*.79,-.014,.924])
  bar(o,ink,[s*.237,proud?.229:.343,1.09],[s*.644,.39,1],.066,.037)
  bar(o,ink,[s*.644,.39,1],[s*.841,.325,.849],.037,.012)
  ball(o,c===dark?0x9d4133:c===tan?0xcd5945:0xff9583,s*.733,-.336,.91,.175,.066,.055,0,.55*s)
 }
 const lip=c===dark?0x481f33:0x94343e
 if(beam){ball(o,lip,0,-.63,1.026,.37,.161,.062,0,0,.076);ball(o,white,0,-.576,1.073,.293,.074,.034,0,0,.076)}
 else {line(o,lip,.035,[-.203,-.593,1.022],[0,-.622,1.034],[.242,-.581+(proud?.032:0),1.012]);ball(o,0xe78277,.011,-.682,1.008,.106,.035,.026)}
}
""" +s[s.index('function glasses('):]
s=s.replace('0,.78,0,1.25*w,.87*w,1.86,10)','0,.78,0,1.25*w,.87*w,1.86,10)')
s=s[:s.index(' cyl(b,coat,0,.78')]+""" h.castName=name
 h.scale.setScalar(floater?.92:slim?.83:.887)
 h.position.y=floater?5.25:5.02
 sculpt(b,'coat',coat,0,0,0,w,1,w)
""" +s[s.index(' cyl(b,ink,0,1.38'):]
s=s.replace('face(h,sc)','face(h,sc,name,hc)')
s=s[:s.index('  bar(leg,pants')]+"""  const k=big?1.3:slim?.786:.946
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
""" +s[s.index(' }\n switch(name)'):]
s=s.replace("joint(root,'body',0,4.44)","joint(root,'body',0,5.3)")
s=s.replace(" switch(name){\n case 'Smudge'",''' tailored(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w})
 switch(name){
 case 'Smudge' ''').replace("case 'Smudge' :", "case 'Smudge':")
s=s.replace('const y=b.position.y,isHero','const y=b.position.y,isHero')
s=s.replace("if(legR)legR.rotation.x=.67*walk+.28*slam","if(legR)legR.rotation.x=.67*walk+.28*slam")
s=s.replace("p.rotation.set(-walk","p.rotation.set((p.userData.raise||0)-walk").replace(".09+.11*sway+punch*.32)","(p.userData.spread||.09)+.065*sway+punch*.32)").replace("l.rotation.set(walk","l.rotation.set((l.userData.raise||0)+walk").replace(",-.07-.045*breath-.34*punch)",",(l.userData.spread||-.07)-.045*breath-.34*punch)")
s=s.replace('-.13-.16*sway-.2*wind','(prop.userData.tilt||0)-.137*sway-.2*wind')
s=s.replace('if(legR)legR.rotation.x=.67*walk+.28*slam','''if(legR)legR.rotation.x=.67*walk+.28*slam+(legR.userData.lift||0)*(1-move)
  if(j.board)j.board.rotation.y=.14*sway
  if(j.lamp)j.lamp.rotation.z=.32+.055*breath
  if(j.spool)j.spool.rotation.y=.25*sway
  if(j.bellhat)j.bellhat.rotation.y=time*.57
  if(j.ribbon)j.ribbon.rotation.z=.11*sway+.14*walk
  if(j.wisp)j.wisp.rotation.y=.3*time''')
p.write_text(s+Path('../tailored.js').read_text())
