p='stage.js'
s=open(p).read().replace('function landmarks(w)','export function landmarks(w)').replace('export function createStage(scene,world){','export function createStage(scene,world,options={}){').replace('makeGround(world,mobile?2048:3072,false)','makeGround(world,options.resolution||(mobile?2048:3072),false)')
s=s.replace("  let isHome=u.kind==='anchor',rank=u.rank??0","  let isHome=u.kind==='anchor',rank=u.rank??0")
s=s.replace("   let y=3.2*j","   let y=3.2*j").replace("['#767c84','#6f7784','#78828a','#777d85','#777d86','#79818c','#6e757e']","['#678191','#668395','#6f8995','#698795','#738e97','#788f98','#678699']")
s=s.replace("    for(let s of [-1,1]){\n     for(let l=0;l<len;l+=4.6){","""    const light=g.createLinearGradient(0,-16,0,16)
    ;['#091f3f90','#2e476600','#d5e8da2c','#4762810d','#0f2d507e'].forEach((v,i)=>light.addColorStop(i/4,v))
    fill(light);g.fillRect(0,-16,len,32)
    if(len>40)for(let s of [-1,1]){
     for(let k=0;k<2;k++)path([[0,s*(13.3+k*.46)],[len,s*(13.3+k*.46)]],k?'#1c364e':'#e4c47b',.23)
     for(let l=7;l<len-6;l+=11.5){
      let y=s*12.98
      path([[l-2,y],[l,y-s*1.82],[l+2,y]],'#dec893b0',.15)
      path([[l-1,y],[l,y-s*1.08],[l+1,y]],'#eed08e')
      circle(l,y-s*2.29,.16,'#ffe497')
     }
    }
    for(let s of [-1,1]){
     for(let l=0;l<len;l+=4.6){""")
s=s.replace("  for(let [width,col] of [[2.55,'#494343']", """  for(let [width,col] of [[4.2,'#0c283847'],[2.55,'#494343']""")
s=s.replace(" for(let [x,z,r] of stations)dial(x,z,r*.806,'#ffd487',r===25)",""" for(let [x,z,r] of stations){
  circle(x,z,r*.89,'#19294299');circle(x,z,r*.845,'#aaccfa50',.16)
  for(let j=0;j<24;j++){
   const a=j*TURN/24
   let X=x+cos(a)*.91*r,Y=z+sin(a)*.91*r
   if(j%3)circle(X,Y,.23,'#ffcc75')
   else {circle(X,Y,.87,'#3e4451');circle(X,Y,.68,'#ffcd87');circle(X,Y,.53,'#518692');glint(X,Y,.43,'#fffebe')}
  }
  dial(x,z,r*.806,'#ffd487',r===25)
 }""")
s=s.replace(" for(let [x,z] of lamps)shadow(x,z,1.8)",""" for(let [x,z,h] of lamps){
  shadow(x,z,1.8)
  path([[x,z],[x+h*.51,z-h*.34]],'#0c1b3f65',.47)
  oval(x+h*.51,z-h*.34,1.34,.86,'#0c1b3f65',-.5)
  blur(x,z,4.9,'#ffaf3438')
 }""")
s=s.replace("  let pts=[[m.x,m.z],[m.x2,m.z2]]","  let pts=[[m.x,m.z],[m.x2,m.z2]]")
s=s.replace(" for(let i=0;i<1900;i++){",""" // Soft shafts of daylight and dappled shadows. Group the two districts by hue.
 for(let [x,z,r] of trees)blur(x+r*.4,z-r*.35,r*1.98,'#091c38bf')
 for(let [x,z,r] of gardens)blur(x+r*.4,z-r*.35,r*1.7,'#051731ac')
 for(let [x,z,r] of stations)blur(x,z,r*1.4,'#feca7130')
 for(let [x,z] of sides)blur(x,z,74,x<300?'#159dff44':'#f6506244')
 for(let i=0;i<150;i++){
  const x=rnd(0,600),z=rnd(0,600),r=rnd(10,53)
  blur(x,z,r,pick(['#081d4328','#fee58023','#071f3722','#ffef8d21']))
 }
 for(let i=0;i<1900;i++){""")
s=s.replace(' for(let [x,z,r,k] of scenery.trees){',''' // Gilded arbors soar over the lanes at the two side junctions.
 for(const [X,Z] of [[60,120],[120,60],[540,480],[480,540]]){
  const north=X===60||X===540
  for(let dir of [-1,1]){
   let x=X+(north?dir*19:0),z=Z+(north?0:dir*19)
   enter(x,z,north?0:Q)
   stack(0,0,0,[[0,2.5],[.7,2.35,stoneHi],[1,1.9,gold],[1.6,1.7,slate],[6.6,1.13,0x24576b],[7.2,1.68,light],[8.1,1.38,bronze],[9,1.04,0x29677c],[14.8,.52,0x317e82],[15.3,1.15,gold],[16,.87,light],[18,0,light]])
   for(let i=0;i<4;i++){
    const a=TURN*i/4+PI/4
    branch(cos(a)*1.63,1.3,sin(a)*1.63,cos(a)*1.13,6.7,sin(a)*1.13,.15,light)
   }
   branch(0,14,0,-dir*5.4,14,0,.15,light)
   branch(0,11,0,-dir*3,14,0,.14,gold)
   for(let i=0;i<5;i++){
    let a=-dir*(1+i*.74),b=a-dir*.74
    quad([a,14,.18],[b,14,.18],[b,8+.26*i,.31],[a,8+.26*i,.31],i%2?0x35768e:0x234d68,1,.7)
    tri([a,8+.26*i,.31],[b,8+.26*i,.31],[(a+b)/2,7+.26*i,.36],light,1,.7)
   }
   const e=-dir*2.86
   quad([e,13.3,.73],[e-.87,11.7,.73],[e,10,.73],[e+.87,11.7,.73],light,1.17,.7)
   drum(-dir*5.3,13.4,0,.32,.31,.87,gold)
  }
 }
 // Small ceramic shrines mark the haste and frost sanctuaries.
 for(const c of world.camps)if(c.buff){
  for(let j=0;j<3;j++){
   const a=-Q+(j-1)*.56,x=c.x+cos(a)*11,z=c.z+sin(a)*11
   enter(x,z)
   const f=j===1?3.5:1.8
   stack(0,0,0,[[0,1.9],[.75,1.54,stone],[1.17,1.62,trim],[f,1.12,slate],[f+.43,1.32,gold],[f+.57,1.11,light],[f+1.95,1.48,c.buff==='haste'?0xf79833:0x74e7ec],[f+4.2,0,c.buff==='haste'?0xffe850:0xa5f9ff]])
  }
 }
 for(let [x,z,r,k] of scenery.trees){''')
s=s.replace("  const giant=r>7,n=giant?5:4","""  const giant=r>7,n=giant?5:4
  if(k===3){
   for(let tier=0;tier<5;tier++){
    const y=r*(.31+tier*.43),radius=r*(1-tier*.15)
    drum(0,y,0,radius,.08,r*1.14,[0x1d5e58,0x157367,0x258577,0x4b9b68,0x87b454][tier],10,tier*.7,true,1,.42)
    for(let i=0;i<8;i++){
     const t=i*TURN/8+tier*.75
     bush(cos(t)*radius*.69,y+.13*r,sin(t)*radius*.69,radius*.36,.21*r,0x427e50,.6,5,t)
    }
   }
   continue
  }""")
s=s.replace("  let a=rnd(0,TURN)\n  drum(0,0,0,r*.16", "  let a=rnd(0,TURN)\n  drum(0,0,0,r*.16")
s=s.replace("   branch(0,r*.53,0,X,h,Z,r*.085,stump,4,r*.051)","""   branch(0,r*.53,0,X,h,Z,r*.085,stump,4,r*.051)
   if(k===1||k===4)for(let i=0;i<7;i++){
    const q=i*TURN/7
    bush(X+cos(q)*r*.36,h+.38*r,Z+sin(q)*r*.37,r*.13,r*.12,i%3?0xf78b71:0xffd895,.95,4,q)
   }""")
s=s.replace("  let c=pick([0x576482", "  let c=pick([0x576482")
open(p,'w').write(s)
