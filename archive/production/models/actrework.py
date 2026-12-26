from pathlib import Path
t=Path('../tmp')
s=(t/'actors_before.js').read_text().replace('// Elsefall | articulated miniatures. Meshes are built once and shared by name.',"// NOMEN | Character assembly and performance.\nimport {embellish} from './costumes.js'")
s=s.replace('const k=max(w,h,d)>.95?16:max(w,h,d)>.43?10:7','const k=detail?max(w,h,d)>.95?24:max(w,h,d)>.32?14:10:max(w,h,d)>.95?16:max(w,h,d)>.43?10:7')
s=s.replace("function cyl(o,c,x,y,z,b,t,h,n=10,...r){part(","function cyl(o,c,x,y,z,b,t,h,n=10,...r){if(detail&&n>=8)n=max(n,max(t,b)>.81?25:14);part(")
s=s.replace("'r'+r+','+b,()=>new THREE.TorusGeometry(r,b,5,18)", "'r'+r+','+b+detail,()=>new THREE.TorusGeometry(r,b,detail?8:5,detail?r>1?36:24:18)")
s=s[:s.index('function hair(')]+(t/'portrait.js').read_text()+(t/'hair.js').read_text()+(t/'anatomy.js').read_text()+(t/'smudge.js').read_text()+s[s.index('function glasses('):]
s=s.replace("Smudge:[dark,0x15368c,ivory,blue,0x262957,copper,1.12]","Smudge:[0x965338,0x15368c,0xfff0d8,ivory,0x302638,copper,1.014]")
s=s.replace("Tess:[porcelain,0xff6425","Tess:[porcelain,0xd94719").replace("Jolt:[dark","Jolt:[0x894635").replace("Rivet:[dark","Rivet:[0x8d442d").replace("Fen:[porcelain,0x228da2","Fen:[porcelain,0x158695")
s=s.replace("cyl(b,sc,0,3.86,0,.49,.48,1.2)","if(name!=='Toll')cyl(b,sc,0,4.124,0,big?.585:.494,big?.511:.384,name==='Smudge'?2.18:1.83,16)")
s=s[:s.index('  const radius=big')] + """  limbs(name,{leg,arm,s,sc,hc,coat,sleeve,pants,shoe,w,left:s===-1,grip:s===1?hand:other})
 }
""" +s[s.index(' tailored(name,{b,'):]
s=s[:s.index(" case 'Smudge':{",s.index("function hero("))] +""" case 'Smudge':{
   smudge(name,{b,h,suit,tr,p,l,hand,other,sc})
   break
 }
""" +s[s.index(" case 'April':{",s.index("function hero(")):]
s=s.replace("}\nfunction otherHeroes(name,o)",''' const joints={b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w}
 embellish(name,joints,{THREE,sculpt,joint,part,ball,box,cyl,ring,bar,line,fold,gem,tassel,bow,spikes,skirt,cape,ink,blue,ivory,amber,gold,red,copper,sea,pink,silver,plum,skin,porcelain,tan,dark,white,navy,green})
 repose(name,joints)
}
function otherHeroes(name,o)''')
s=s[:s.index(" case 'Smudge':{",s.index('function tailored'))]+""" case 'Smudge':break
""" + s[s.index(" case 'Tess':{",s.index('function tailored')):]
s=s.replace("function createActor(unit){\n const key=unit.kind","function createActor(unit,lod=unit.id>=0?'medium':'studio'){\n detail=lod==='studio'\n const key=lod+'|'+unit.kind")
s=s.replace(" let stride=phase,move=0",""" const painter=unit.name==='Smudge'
 let stride=phase,move=0,brushState
 function correctPose(){
  if(painter&&brushState)solveBrush(b,...brushState)
 }
""")
s=s.replace('if(legR)legR.rotation.x=.67*walk+.28*slam+(legR.userData.lift||0)*(1-move)','''if(legR)legR.rotation.x=.67*walk+.28*slam+(legR.userData.lift||0)*(1-move)
  if(j.eyelids){
    const mark=(time+phase)%4.56
    const blink=max(0,1-abs(mark-2.27)*11.36)
    j.eyelids.scale.y=1-.927*blink
  }''')
s=s.replace('if(legL)legL.rotation.x=-.67*walk-.29*slam','if(legL)legL.rotation.x=-.67*walk-.29*slam+(legL.userData.lift||0)*(1-move)')
s=s.replace("  if(pawR){","""  if(painter){
   brushState=[sway,breath,wind,slam,walk]
   correctPose()
   b.rotation.z-=.053;h.rotation.z+=.199;h.rotation.y+=.25
   j.earDrop.rotation.z=-.184+.181*breath-.21*slam
   j.knot.rotation.z=-(j.prop.rotation.z*.47)+.124*sway-.34*wind
  }
  if(pawR){""")
s=s.replace("return {root,height,update,dispose()","return {root,height,update,correctPose,dispose()")
Path("dist/js/actors.js").write_text(s)
with Path("dist/js/actors.js").open('a') as f:f.write("\nexport function kit(){detail=true;return {joint,bake,ball,cyl,ring,bar,box,gem,stroke,fold,line,part,patch,textile,stitch,sculpt,face,hair,limbs,style,tassel,bow,digitGrip,wrapped}}\n")
p=Path("dist/js/actors.js")
s=p.read_text()
s=s.replace(" const big=broad.includes(name),slim=exquisite.includes(name)"," if(name==='Toll')return bellLimbs(arm,leg,grip,s)\n const big=broad.includes(name),slim=exquisite.includes(name)")
s=s.replace(" repose(name,joints)"," repose(name,joints)\n poise(name,joints)")
s=s.replace("if(legR)legR.rotation.x=",'''if(h.userData.settle){
   const [a,x,z]=h.userData.settle
   h.rotation.x+=a;h.rotation.y+=x;h.rotation.z+=z
   b.rotation.z+=b.userData.settle||0
  }
  if(legR)legR.rotation.x=''')
s=s.replace("  if(prop)prop.rotation.set","  if(p)p.rotation.y+=p.userData.turn||0\n  if(l)l.rotation.y+=l.userData.turn||0\n  if(j.off)j.off.rotation.z=j.off.userData.tilt||0\n  if(prop)prop.rotation.set")
s=s.replace("if(name==='Smudge'){h.position.y=5.58","if(name==='Smudge'){h.position.y=5.383")
s=s.replace("const f=1/range","const f=1/range")
s=s.replace("0x965338","0x97523a")
p.write_text(s)
