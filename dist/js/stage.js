// Elsefall · Aster Central. Every rail, clock, plant and building is generated locally.
import * as T from 'three'
const {PI,sin,cos,hypot,max,min,floor,sqrt,abs,atan2}=Math, TURN=2*PI, Q=PI/2, D=1/sqrt(2);
const range=(a,b,t)=>a+(b-a)*t
function random(seed=799){return (a=0,b=1)=>range(a,b,((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296)}
const four = arr=>[arr,arr.map(p=>[600-p[0],600-p[1]]),arr.map(p=>[p[1],p[0]]),arr.map(p=>[600-p[1],600-p[0]])];
const sides = [[60,540],[540,60]], stations=[[300,300,25],[76,76,18],[524,524,18]], pits=[173,427]
const river=[[-15,-15],[86,86],[144,157],[187,193],[225,222],[275,274],[325,326],[375,378],[413,407],[456,443],[514,514],[620,620]]
const rooms = [
 // Center glass canopies flank the river. The open steps between them lead to both lairs.
 [275,275,-Q/2,31,5.8],[325,325,-Q/2,31,5.8],
 [21,100,Q,36,7],[100,21,0,36,7],[579,500,Q,36,7],[500,579,0,36,7],
 [95,559,0,29,6.4],[41,505,Q,29,6.4],[505,41,0,29,6.4],[559,95,Q,29,6.4]
]
for(let i=0;i<4;i++)for(let j=0;j<3;j++){
 let t=191+j*109;
 rooms.push(i===0?[21,t,Q,42,7]:i===1?[t,21,0,42,7]:i===2?[579,600-t,Q,42,7]:[600-t,579,0,42,7])
}
const edges=[]
for(let n=0;n<4;n++)for(let i=0;i<50;i++){
 const v=10+11.9*i;
 if(abs(v-76)<26||abs(v-524)<26)continue;
 edges.push(n===0?[6,v]:n===1?[594,v]:n===2?[v,6]:[v,594])
}
function nearest(x,z,w){
 let dx=w.x2-w.x,dz=w.z2-w.z,t=max(0,min(1,((x-w.x)*dx+(z-w.z)*dz)/(dx*dx+dz*dz||1)))
 return hypot(x-w.x-dx*t,z-w.z-dz*t)
}
// Shared landmarks are deterministic so ground art and their models always align.
export function landmarks(w){
 const rnd=random(42192),trees=[],lamps=[],hovels=[],gardens=[],piers=[]
 for(const p of edges){
   if(rnd()<.55)trees.push([p[0]+rnd(-2,2),p[1]+rnd(-2,2),rnd(6,10),floor(rnd(0,4))])
   else hovels.push([p[0],p[1],rnd(7,10),floor(rnd(0,4))])
 }
 for(const [x,z,a,len,r] of rooms){
   for(let sign of [-1,1]){
     let u=x+cos(a)*(len*.5+7)*sign,v=z+sin(a)*(len*.5+7)*sign;
     if(x===z)gardens.push([u,v,5])
     else trees.push([u,v,rnd(5,7.9),floor(rnd(0,4))])
   }
 }
 let taken=[]
 for(const a of w.walls){
  let x=(a.x+a.x2)*.5,z=(a.z+a.z2)*.5;
  if(!taken.some(t=>hypot(t[0]-x,t[1]-z)<16)){
   trees.push([x,z,rnd(6.2,9),floor(rnd(0,5))]);taken.push([x,z])
  }
 }
 for(const lane of w.lanes)for(let i=1;i<lane.length;i++){
  const p=lane[i-1],q=lane[i],a=atan2(q.z-p.z,q.x-p.x),len=hypot(q.x-p.x,q.z-p.z)
  if(len<60)continue;
  for(let s of [-1,1])for(let j=10;j<len-2;j+=24){
    let x=p.x+cos(a)*j-s*sin(a)*20.3,z=p.z+sin(a)*j+s*cos(a)*20.3;
    if(Math.min(...stations.map(([u,v])=>hypot(x-u,z-v)))<36||w.walls.some(g=>nearest(x,z,g)<10)||sides.some(([u,v])=>hypot(x-u,z-v)<34))continue;
    if(j%48===10)lamps.push([x,z,6.2])
    else if(!w.brush.some(g=>hypot(x-g.x,z-g.z)<12)){
      if((x<45||x>555||z<45||z>555)&&rnd()>.2)trees.push([x,z,rnd(5.5,8),floor(rnd(0,4))])
      else gardens.push([x,z,3.8])
    }
  }
 }
 for(let [x,z,r] of stations){
  const h=r>20?25:18;
  for(let s of [-1,1])for(let t of [-1,1]){
   let u=x+s*17*D+t*h*D,v=z-s*17*D+t*h*D;
   if(h<20&&hypot(u-300,v-300)>hypot(x-300,z-300))continue;
   lamps.push([u,v,8]);piers.push([u,v,h>20?4.4:3.6])
  }
 }
 return {trees,lamps,hovels,gardens,piers}
}
const palette=['#9dbd45','#cdba3e','#468965','#518d54','#76a54a']
export function makeGround(w,resolution=3072,flat=true){
 const c=document.createElement('canvas');c.width=c.height=resolution
 const g=c.getContext('2d',{alpha:false}),res=resolution/600,rnd=random(992),pick=a=>a[floor(rnd(0,a.length))]
 g.scale(res,res)
 const fill=s=>g.fillStyle=s
 function circle(x,z,r,c,stroke=0){
  g.beginPath();g.arc(x,z,r,0,TURN);if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else {fill(c);g.fill()}
 }
 function oval(x,z,a,b,c,rot=0){
  g.beginPath();g.ellipse(x,z,a,b,rot,0,TURN);fill(c);g.fill()
 }
 function path(p,c,size,closed=false){
  g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));if(closed)g.closePath()
  if(size){g.lineWidth=size;g.strokeStyle=c;g.stroke()}else {fill(c);g.fill()}
 }
 function blur(x,z,r,c){
  let grad=g.createRadialGradient(x,z,0,x,z,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
  fill(grad);g.fillRect(x-r,z-r,2*r,2*r)
 }
 function shadow(x,z,r){
  oval(x+r*.41,z-r*.36,r*1.06,r*.83,'#13243753',-.29);blur(x,z,r*1.38,'#0f2837cb')
 }
 function glint(x,z,r,col){
   path([[x-r,z],[x-.11*r,z-r*.14],[x,z-1.25*r],[x+.12*r,z-.13*r],[x+r,z],[x+.1*r,z+.15*r],[x,z+1.25*r],[x-.11*r,z+.14*r]],col)
 }
 g.lineCap='round';g.lineJoin='round'
 let sky=g.createLinearGradient(0,0,115,600)
 ;['#497659','#799451','#5f8b57','#4e844c','#668f4b','#3c6854'].forEach((s,i)=>sky.addColorStop(i/5,s))
 fill(sky);g.fillRect(0,0,600,600)
 // Broad opaque foliage and finer dappled light on the grassy ground.
 for(let i=0;i<1400;i++){
   let x=rnd(0,600),z=rnd(0,600),r=rnd(3,15)
   const c=pick(['#90bb6b29','#093a3d28','#8bbd6330','#c7b9472a'])
   for(let j=0;j<6;j++)oval(x+rnd(-r,r),z+rnd(-r,r),r*.52,r*.34,c,rnd(-.45,.14))
 }
 for(let i=0;i<36000;i++){
   let x=rnd(0,600),z=rnd(0,600),r=rnd(.34,1.75)
   fill(pick(['#33504765','#d2cf6c39','#faff932b','#1b514331','#92b34f9a']))
   g.fillRect(x,z,r,r*.37)
 }
 for(const source of [ [[60,390],[142,372],[184,324],[245,305],[279,277]], [[60,225],[126,253],[184,295],[201,346],[236,364]], [[116,417],[122,359],[124,292],[126,248],[159,192]], [[75,145],[135,180],[186,206],[220,182],[286,133]] ]){
  for(const p of four(source)){
    path(p,'#436f4e57',19);path(p,'#a7a06880',15);path(p,'#d5b47f48',11)
    for(let i=1;i<p.length;i++)for(let j=0;j<22;j++){
      let t=rnd(),x=range(p[i-1][0],p[i][0],t),z=range(p[i-1][1],p[i][1],t)
      oval(x+rnd(-6,6),z+rnd(-6,6),rnd(.7,2.6),rnd(.45,1.7),pick(['#e1d29f26','#f5d49824','#4f60403e']),-.42)
    }
  }
 }
 // Riverbed, shoals, reflected clouds, and river grasses.
 for(const [width,col] of [[67,'#25363964'],[62,'#ac9e7b'],[59,'#b9bb98'],[56,'#88c8a6'],[53,'#4fb3a4'],[48,'#208c95'],[42,'#1a7588'],[19,'#267c91']])path(river,col,width)
 for(let j=1;j<river.length;j++){
  const [x,z]=river[j-1],[u,v]=river[j],len=hypot(x-u,z-v)
  for(let i=0;i<len*2.6;i++){
    let t=rnd(),f=rnd(-27,27),xx=range(x,u,t)+f*D,zz=range(z,v,t)-f*D
    path([[xx-2.4,zz],[xx,zz+.12],[xx+rnd(1.2,5.6),zz-.2]],pick(['#94ebd152','#f3ffff30','#dbfbe32a','#9df4d841','#153e6a28']),rnd(.11,.79))
    if((i%46)===0)glint(xx,zz,rnd(.32,1.36),'#e1fffcdb')
  }
  for(let i=0;i<len*.22;i++){
    let t=rnd(),f=rnd(-21,21),xx=range(x,u,t)+f*D,zz=range(z,v,t)-f*D
    for(let j=0;j<9;j++)oval(xx+rnd(-4,4),zz+rnd(-2,2),rnd(1.8,5.2),rnd(.24,.91),'#c6edf426')
  }
  for(let s of [-1,1])for(let i=0;i<len*.46;i++){
    let t=rnd(),f=s*rnd(22.5,31.3),xx=range(x,u,t)+f*D,zz=range(z,v,t)-f*D,r=rnd(.5,1.65)
    if(abs(f)>26){
     oval(xx,zz,r*1.3,r,'#224a4e84');oval(xx-.13,zz-.2,r,r*.68,'#d3c89c',.47)
    }else {
     oval(xx,zz+.34,r,r*.75,'#23585e');oval(xx,zz,r,r*.79,pick(['#82af53','#91af50','#77aa6a']))
     if(i%5===0)glint(xx,zz,r,'#fdddb9')
    }
  }
 }
 function dial(x,z,r,primary,center){
  g.save();g.translate(x,z)
  let gold=primary,shade='#453c34'
  for(let [f,w] of [[1,.31],[.95,.13],[.78,.25],[.76,.12],[.21,.11]]){
   circle(0,.12,f*r,shade,w+.09);circle(0,0,f*r,gold,w)
  }
  for(let i=0;i<60;i++){
   g.rotate(TURN/60)
   path([[0,r*.94],[0,r*(i%5?.90:.80)]],gold,i%5?.12:.38)
   if(i%5===0){
    path([[-.63,r*1.025],[0,r*1.16],[.63,r*1.025]],gold)
    if(center){
      g.save();g.rotate(PI);g.font='bold '+(r*.087)+'px Georgia,serif';g.textAlign='center'
      fill(gold);g.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i/5],0,-r*.813);g.restore()
    }
   }
  }
  for(let i=0;i<8;i++){
   g.rotate(TURN/8)
   let t=i%2?.74:.52
   path([[-r*.075,-r*.12],[0,-r*t],[r*.075,-r*.12],[0,0]],gold)
   path([[0,-r*.10],[0,-r*t*.96],[r*.057,-r*.12]],'#8b663f')
  }
  circle(0,0,r*.092,gold);circle(0,0,r*.043,'#594331')
  g.restore()
 }
 for(const p of pits){
  let color=p===173?'#f2c87d':'#9be5e0'
  for(const [r,c] of [[40,'#1a3f494d'],[37,'#8fa38a'],[35,'#327685'],[32,'#185570']])circle(p,p,r,c)
  for(let j=0;j<230;j++){
   let a=rnd(0,TURN),r=rnd(0,30)
   oval(p+cos(a)*r,p+sin(a)*r,rnd(.2,3),rnd(.1,.42),'#bdfbff2a')
  }
  dial(p,p,24,color,false)
 }
 for(let {x,z,buff} of w.camps||[]){
   const size=buff?11:8
   circle(x,z,size+1,'#2c4e3a55');circle(x,z,size,'#a69a73')
   for(let r=0;r<9;r++){
    let a=r*TURN/9,x1=x+(size-.58)*cos(a),z1=z+(size-.58)*sin(a)
    oval(x1,z1,size*.3,.79,pick(['#e2d299','#bdba95','#9f9e8b']),a+Q)
   }
   circle(x,z,size-1.5,buff?(buff==='haste'?'#a37c46':'#478285'):'#8f895d')
   dial(x,z,size*.72,buff?'#ffeda1':'#efe1a3',false)
 }
 function tiles(x,z,r,a){
  g.save();g.translate(x,z);g.rotate(a)
  g.beginPath();g.arc(0,0,r,0,TURN);g.clip()
  fill('#454f5b');g.fillRect(-r,-r,2*r,2*r)
  for(let i=-r-2,j=0;i<=r;i+=3.3,j++)
    for(let k=-r-(j%2?3:6);k<=r;k+=6.2){
     fill(pick(['#717883','#717782','#6d727e','#797d83','#646e7b','#777b83','#798089']))
     g.fillRect(k,i,6.1,3.2);fill('#fec68c28');g.fillRect(k,i,.18,3.03)
    }
  g.restore()
 }
 // Slate viaducts. A narrow bright lip and an offset cool shadow establish the curb.
 for(let lane of w.lanes){
   const coords=lane.map(p=>[p.x,p.z])
   for(const [wd,col] of [[43,'#27364c62'],[40.7,'#475261'],[39.8,'#bdb8a5'],[38,'#e3d5b5'],[37,'#a7a7a1'],[33,'#d4b887'],[32,'#3c4959']])path(coords,col,wd)
   for(let i=1;i<lane.length;i++){
    let p=lane[i-1],q=lane[i],a=atan2(q.z-p.z,q.x-p.x),len=hypot(q.x-p.x,q.z-p.z)
    g.save();g.translate(p.x,p.z);g.rotate(a)
    for(let j=-5;j<5;j++){
      let y=3.2*j
      for(let l=-4+(j%2===0?0:3.2);l<len;l+=6.4){
       fill(pick(['#678191','#668395','#6f8995','#698795','#738e97','#788f98','#678699']))
       g.fillRect(l,y,min(6.32,len-l+2.4),3.09)
       fill('#c0d4dd40');g.fillRect(l,y,.17,3.06)
       fill('#1e344829');g.fillRect(l,y,6.33,.15)
       if(rnd()<.43){fill('#252b3a58');g.fillRect(l+1.2,y+1.3,.16,.15);g.fillRect(l+4.8,y+1.3,.16,.15)}
      }
    }
    const light=g.createLinearGradient(0,-16,0,16)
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
     for(let l=0;l<len;l+=4.6){
       fill(pick(['#c4bfae','#bab8ac','#b1b0a7','#9e9f9d']))
       g.fillRect(l,16.66*s+(s===1?0:-1.76),4.45,1.76)
       if(l%13.8<.2)glint(l,s*15,.56,'#ffe1a6')
     }
    }
    g.restore()
   }
 }
 for(let [x,z,r] of stations){
   circle(x,z,r+3,'#324257af');circle(x,z,r+2,'#d3cbb3');circle(x,z,r+1,'#a5916d')
   tiles(x,z,r,-PI*.25)
 }
 for(let lane of w.lanes){
  const coords=lane.map(p=>[p.x,p.z])
  for(let [width,col] of [[4.2,'#0c283847'],[2.55,'#494343'],[2.06,'#b18755'],[1.8,'#e6ba72'],[1.17,'#5e5451'],[.86,'#393f49']])path(coords,col,width)
 }
 for(let [x,z,r] of stations){
  circle(x,z,r*.89,'#19294299');circle(x,z,r*.845,'#aaccfa50',.16)
  for(let j=0;j<24;j++){
   const a=j*TURN/24
   let X=x+cos(a)*.91*r,Y=z+sin(a)*.91*r
   if(j%3)circle(X,Y,.23,'#ffcc75')
   else {circle(X,Y,.87,'#3e4451');circle(X,Y,.68,'#ffcd87');circle(X,Y,.53,'#518692');glint(X,Y,.43,'#fffebe')}
  }
  dial(x,z,r*.806,'#ffd487',r===25)
 }
 for(let i=0;i<sides.length;i++){
  const [x,z]=sides[i]
  circle(x,z,29.5,'#26344575');circle(x,z,28,'#e2d8ba');circle(x,z,27,'#bb8d4c');tiles(x,z,26,Q*.5)
  circle(x,z,23,i?'#842d4740':'#19408150');dial(x,z,21,i?'#ffab8a':'#96e6ff')
 }
 for(let u of w.structures||[]){
  if(u.kind==='anchor')continue;
  circle(u.x,u.z,7.2,'#3c4955');circle(u.x,u.z,6.86,'#c6b997');circle(u.x,u.z,6.34,'#596172')
  dial(u.x,u.z,6,u.team?'#f0ab86':'#97d2ff',false)
 }
 for(const m of w.walls){
  let pts=[[m.x,m.z],[m.x2,m.z2]]
  path(pts.map(([x,z])=>[x+2,z-1]),'#162f3679',m.r*2.35)
  path(pts,'#526454',m.r*2.02);path(pts,'#958a68',m.r*1.8);path(pts,'#517446',m.r*1.55)
  if(flat){
    path(pts,'#c1b590',m.r*1.7);path(pts,'#436b49',m.r*1.25)
  }
 }
 for(let b of w.brush){
  circle(b.x,b.z,b.r,'#2546335f')
  for(let j=0;j<110;j++){
    let a=rnd(0,TURN),r=sqrt(rnd())*b.r,x=b.x+cos(a)*r,z=b.z+sin(a)*r
    path([[x-.6,z],[x+.48,z-rnd(1,3.3)],[x+.45,z+.24]],pick(['#648d41','#c5cd64','#8ebe51','#abc86e','#7ea443']))
  }
 }
 // A continuous embankment marks the movement boundary.
 for(let i=0;i<4;i++){
   g.save();g.translate(300,300);g.rotate(i*Q);g.translate(-300,-300)
   const col=g.createLinearGradient(0,0,0,38)
   col.addColorStop(0,'#071c36cc');col.addColorStop(1,'#13395900')
   fill(col);g.fillRect(0,0,600,38)
   for(let k=0;k<600;k+=4.5){
    fill('#514139');g.fillRect(k,30,4.5,2.3)
    fill(k%3?'#b1a893':'#c6b694');g.fillRect(k,30,4.38,1.69)
    fill('#f5dda9');g.fillRect(k,31.27,4.34,.2)
   }
   g.restore()
 }
 const {trees,lamps,hovels,piers,gardens}=landmarks(w)
 for(let [x,z,r] of piers){circle(x,z,r+1.2,'#334a54a2');circle(x,z,r+.7,'#e2d5bc');circle(x,z,r,'#99896c')}
 for(let [x,z,a,l,r] of rooms){
   g.save();g.translate(x,z);g.rotate(a)
   for(let [k,d,col] of [[3.5,1.0,'#25304285'],[2.5,0,'#7e7563'],[2,0,'#dad0b4'],[.85,0,'#877f73'],[0,0,flat?'#4fa6a5':'#aca99b']]){
    fill(col);g.fillRect(-l/2-k+d,-r-k,l+2*k,2*(r+k))
   }
   if(flat)for(let t=-l/2;t<=l/2;t+=4.7){fill('#f7c670');g.fillRect(t,-r,.45,2*r)}
   g.restore()
 }
 for(let [x,z,h] of lamps){
  shadow(x,z,1.8)
  path([[x,z],[x+h*.51,z-h*.34]],'#0c1b3f65',.47)
  oval(x+h*.51,z-h*.34,1.34,.86,'#0c1b3f65',-.5)
  blur(x,z,4.9,'#ffaf3438')
 }
 for(let [x,z,r] of gardens){shadow(x,z,r);circle(x,z,r,'#c8ba96');circle(x,z,r-.45,'#256345')}
 for(let [x,z,r] of hovels){shadow(x,z,r*.84);if(flat)oval(x,z,r,r*.66,'#597889')}
 for(let [x,z,r,k] of trees){
   shadow(x,z,r*1.17)
   if(flat){
    for(let i=0;i<11;i++){
      let a=i*TURN/11;circle(x+cos(a)*r*.6,z+sin(a)*r*.56,r*rnd(.27,.54),palette[k])
    }
    circle(x-.7,z-.9,r*.81,palette[k]);oval(x-2,z-.72,r*.62,r*.36,'#f1df7e63')
   }
 }
 // Soft shafts of daylight and dappled shadows. Group the two districts by hue.
 for(let [x,z,r] of trees)blur(x+r*.4,z-r*.35,r*1.98,'#091c38bf')
 for(let [x,z,r] of gardens)blur(x+r*.4,z-r*.35,r*1.7,'#051731ac')
 for(let [x,z,r] of stations)blur(x,z,r*1.4,'#feca7130')
 for(let [x,z] of sides)blur(x,z,74,x<300?'#159dff44':'#f6506244')
 for(let i=0;i<150;i++){
  const x=rnd(0,600),z=rnd(0,600),r=rnd(10,53)
  blur(x,z,r,pick(['#081d4328','#fee58023','#071f3722','#ffef8d21']))
 }
 for(let i=0;i<1900;i++){
  let x=rnd(24,574),z=rnd(24,576)
  if(min(abs(x-60),abs(x-540),abs(z-60),abs(z-540),abs(x+z-600)*D)<14)continue
  if(abs(x-z)*D<30)continue
  let c=pick(['#edb056','#efffa8','#f5e8b8','#ffb58a','#afcf6c'])
  for(let i=0;i<5;i++){
    let u=x+rnd(-2,2),v=z+rnd(-2,2)
    oval(u,v,.69,.36,'#31473478',-.8);circle(u-.09,v-.24,rnd(.15,.47),c)
  }
 }
 for(const lane of w.lanes){
  for(let j=1;j<lane.length;j++){
   let p=lane[j-1],q=lane[j],d=hypot(p.x-q.x,p.z-q.z),a=atan2(q.z-p.z,q.x-p.x)
   for(let i=0;i<d*.34;i++){
     let t=rnd(),k=rnd(12.8,18)*(rnd()<.5?1:-1)
     let x=range(p.x,q.x,t)-sin(a)*k,z=range(p.z,q.z,t)+cos(a)*k
     for(let t=0;t<4;t++)oval(x+rnd(-1.5,1.5),z+rnd(-1,1),rnd(.18,.54),.14,pick(['#e9bd57','#f5cc6b','#a57d41','#dfd486']),rnd(-1,1))
   }
  }
 }
 return c
}


// Tessellated vertex colors keep the stained glass and distant foliage reading
// at very small scales. Merge nearby scenery into independent culling cells.
const gold=0xd89c4e,light=0xf9db87,dark=0x533a2d,slate=0x525771,stump=0x623f26,trim=0xe2cc9e,stone=0xb3a58c,stoneHi=0xddd1b5,bronze=0x896039,blue=0x277dcd,red=0xc5384a
const colors=new Map(),decode=c=>{
 let k=colors.get(c)
 if(!k){let a=new T.Color(c);k=[a.r,a.g,a.b];colors.set(c,k)}
 return k
}
function bin(){return {p:[],c:[],i:[],w:[]}}
function cast(b,mat,name){
 if(!b.p.length)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true))
 geo.setAttribute('sway',new T.Uint8BufferAttribute(b.w,1,true))
 geo.setIndex(b.i);geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,mat);mesh.name=name;return mesh
}
function kit(){
 const tiles=new Map()
 let b,ox=0,oz=0,X=1,Z=0,h=0
 function enter(x,z,a=0,local){
  ox=x;oz=z;X=cos(a);Z=sin(a);h=0
  if(local){b=local;return}
  const k=floor(x/62)+floor(z/62)*12
  b=tiles.get(k)
  if(!b){b=bin();tiles.set(k,b)}
 }
 function vtx(x,y,z,c,l=1,w=0){
  let rgb=decode(c),i=b.w.length
  b.p.push(ox+x*X-z*Z,y+h,oz+x*Z+z*X)
  b.c.push(min(255,rgb[0]*l*255+1.8)|0,min(255,rgb[1]*l*255+2.3)|0,min(255,rgb[2]*l*255+4.9)|0)
  b.w.push(w*255|0)
  return i
 }
 const Q4=(a,c,d,e)=>b.i.push(a,c,d,a,d,e)
 function quad(a,c,d,e,col,l=1,w=0){let i=vtx(...a,col,l,w);vtx(...c,col,l,w);vtx(...d,col,l,w);vtx(...e,col,l,w);Q4(i,i+1,i+2,i+3)}
 function tri(a,c,d,col,l=1,w=0){let i=vtx(...a,col,l);vtx(...c,col,l);vtx(...d,col,l,w);b.i.push(i,i+1,i+2)}
 const sun=a=>.73-.24*cos(a)*X+.24*sin(a)*Z+.21*cos(a)*Z+.21*sin(a)*X
 function drum(x,y,z,r,t,len,col,n=8,a=PI/8,cap=true,stretch=1,w=0){
  let i=b.w.length
  for(let j=0;j<n;j++){
   let angle=a+j*TURN/n,cs=cos(angle),sn=sin(angle),bright=sun(angle)
   vtx(x+cs*r,y,z+sn*r*stretch,col,bright*.72,w)
   vtx(x+cs*t,y+len,z+sn*t*stretch,col,bright*1.42,w)
  }
  for(let j=0;j<n;j++){
   let l=i+2*j,k=i+2*((j+1)%n)
   Q4(l,k,k+1,l+1)
   if(cap&&t>0&&j>0&&j<n-1)b.i.push(i+1,l+1,k+1)
  }
 }
 function stack(x,y,z,steps,n=8,a=PI/8){
  for(let j=1;j<steps.length;j++){
   let u=steps[j-1],v=steps[j]
   drum(x,y+u[0],z,u[1],v[1],v[0]-u[0],v[2],n,a,j===steps.length-1||v[1]>steps[j+1][1])
  }
 }
 function box(x,y,z,l,k,d,c,angle=0){
  let ca=cos(angle)/2,sa=sin(angle)/2
  let a=Number(k+y),f=(u,v,w)=>vtx(x+u*ca*l-v*sa*d,w?a:y,z+u*sa*l+v*ca*d,c,w?1.06+.09*(v-u):.48+.08*(v-u))
  let i=f(-1,-1,0)
  f(1,-1,0);f(1,1,0);f(-1,1,0);f(-1,-1,1);f(1,-1,1);f(1,1,1);f(-1,1,1)
  for(let j=0;j<4;j++){let u=i+j,v=i+((j+1)%4);Q4(u,v,v+4,u+4)}
  Q4(i+4,i+5,i+6,i+7)
 }
 function branch(x,y,z,t,u,v,r,c,n=5,small=r){
  let dx=t-x,dy=u-y,dz=v-z,L=hypot(dx,dz)||1,el=hypot(dx,dy,dz)||1
  if(dx===0&&dz===0){drum(x,y,z,r,small,u-y,c,n);return}
  let i=b.w.length
  for(let j=0;j<n;j++){
   let a=j*TURN/n,p=cos(a),q=sin(a),ex=(p*dz+q*dx*dy/el)/L,ey=-q*L/el,ez=(-p*dx+q*dz*dy/el)/L
   vtx(x+ex*r,y+ey*r,z+ez*r,c,.7-.28*q)
   vtx(t+ex*small,u+ey*small,v+ez*small,c,1-.29*q)
  }
  for(let j=0;j<n;j++){let p=i+j*2,q=i+(j+1)%n*2;Q4(p,q,q+1,p+1)}
 }
 function bush(x,y,z,r,k,c,w=.36,n=6,seed=1.7){
  const i=b.w.length
  vtx(x-.09*r,y+k,z-.12*r,c,1.47,w);vtx(x,y-k,z,c,.3,w*.52)
  for(let j=0;j<n;j++){
   let a=j*TURN/n+seed,rad=r*(.97+.09*cos(seed*13+11*j)),bright=sun(a)
   vtx(x+rad*.81*cos(a),y+k*.53,z+rad*.81*sin(a),c,bright*1.12+.39,w)
   vtx(x+rad*cos(a+.08),y-k*.28,z+rad*sin(a+.08),c,bright*.78,w*.82)
  }
  for(let j=0;j<n;j++){
   let p=i+2+j*2,q=i+2+((j+1)%n)*2
   b.i.push(i,p,q,i+1,p+1,q+1);Q4(p,p+1,q+1,q)
  }
 }
 function blade(x,y,z,d,k,c,s=0){
  let i=vtx(x-d,y,z,c,.48);vtx(x+d,y,z,c,.56);vtx(x+s,y+k,z-d,c,1.47,.92);b.i.push(i,i+1,i+2)
 }
 const raise=v=>h=v
 return {tiles,enter,tri,quad,blade,drum,box,stack,branch,bush,raise,vtx}
}
export function createStage(scene,world,options={}){
 const root=new T.Group();root.name='Aster Central';scene.add(root)
 const mobile=typeof window!=='undefined'&&Math.min(window.innerHeight,window.innerWidth)<700
 const canvas=makeGround(world,options.resolution||(mobile?2048:3072),false)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const land=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshBasicMaterial({map,toneMapped:false}))
 land.position.set(300,-.125,300);land.rotation.x=-Q;root.add(land)
 const sea=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.MeshBasicMaterial({color:0x37778e,toneMapped:false}))
 sea.position.set(300,-1,300);sea.rotation.x=-Q;root.add(sea)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const clk={value:0},eye={value:new T.Vector3(-1000,0,-1000)}
 // Traveling caustics and cloud shadows. The water mask excludes all three bridges.
 function water(material,outside){
  material.onBeforeCompile=shader=>{
   shader.uniforms.uTime=clk
   shader.vertexShader='varying vec2 vGround;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vGround=(modelMatrix*vec4(position,1.)).xz;`)
   shader.fragmentShader='uniform float uTime; varying vec2 vGround;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=vGround;
    float t=uTime;
    float cloud=sin(q.x*.078+t*.17+sin(q.y*.063))*.52+cos(q.y*.083-q.x*.045+t*.24)*.48;
    float field=1.-smoothstep(25.,36.,abs(q.x-q.y));
    vec2 lanes=min(abs(q-vec2(60.)),abs(q-vec2(540.)));
    field*=smoothstep(21.,26.,min(lanes.x,lanes.y))*smoothstep(30.,41.,abs(q.x+q.y-600.));
    float amount=${outside?'1.':'field'};
    float swell=sin(q.y*.68+sin(q.x*.19+t*.65)*1.27+t*.78);
    float fleck=sin(q.y*2.7+sin(q.x*.53-t*.5)+t*.58);
    float glitter=smoothstep(1.55,1.98,swell+fleck);
    diffuseColor.rgb*=1.+.128*cloud+.065*amount*swell;
    diffuseColor.rgb+=amount*vec3(.13,.25,.24)*glitter;
    ${outside?'diffuseColor.rgb+=vec3(.02,.098,.076)*(1.+cloud);':''}
    `)
  }
  material.customProgramCacheKey=()=>outside?'open-water':'clock-district'
 }
 water(land.material,false);water(sea.material,true)
 mat.onBeforeCompile=sh=>{
   sh.uniforms.uClock=clk;sh.uniforms.uEye=eye
   sh.vertexShader='attribute float sway; uniform float uClock; varying vec3 wPos;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    float phase=position.x*.21+position.z*.13+uClock*1.92;
    transformed.x+=.44*sway*sin(phase);
    transformed.z+=.21*sway*cos(phase*.81);
    wPos=(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   sh.fragmentShader='uniform vec3 uEye; varying vec3 wPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 rel=wPos-uEye;
    if (rel.z>-1.2 && rel.y> -4.0 && length(vec2(rel.x,rel.z-rel.y*.7))<8.) {
      float dotmask=mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),3.);
      if(dotmask<2.)discard;
    }
   `)
 }
 const {tiles,enter,tri,quad,blade,drum,box,stack,branch,bush,raise}=kit()
 const rnd=random(3534),pick=a=>a[floor(rnd(0,a.length))]
 const scenery=landmarks(world),lightGreen=[0xbcd054,0xf4c74c,0x71bb68,0x8ac353,0xc2cf4d],leaf=[0x7b9e3b,0xc8aa3e,0x377c53,0x41753d,0x79a342]
 const blossoms=[0xffe87d,0xfff5cc,0xf79075,0xffce43,0xfe9d9f]
 // Gilded arbors soar over the lanes at the two side junctions.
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
 // Brass railing on the district rim and layered sea walls.
 for(let j=0;j<4;j++)for(let i=0;i<15;i++){
  const t=i*40+20
  enter(...[[t,0],[600,t],[600-t,600],[0,600-t]][j],j*Q)
  box(0,-1,0,40,1.7,3.7,0x887c70)
  box(0,.65,0,40,.46,4,trim)
  box(0,0,30.8,40,1.17,1.46,stone)
  box(0,1.17,30.8,40,.26,1.66,trim)
  box(0,2.12,30.8,40,.25,.35,bronze)
  for(let k=0;k<8;k++){
   const x=k*5-20
   box(x,1.17,30.8,.36,1.11,.47,bronze)
   if(k%2===0){
    drum(x,1.41,30.8,.8,.69,1.33,0x375365,6)
    drum(x,2.71,30.8,.91,.91,.25,light,6)
    drum(x,2.94,30.8,.57,.14,.94,gold,6)
   }
  }
 }
 for(let [x,z,r,k] of scenery.trees){
  enter(x,z)
  let a=rnd(0,TURN)
  drum(0,0,0,r*.16,r*.063,r*1.38,0x473534,6)
  const giant=r>7,n=giant?5:4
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
  }
  for(let j=0;j<n;j++){
   let t=a+j*TURN/n,X=r*.57*cos(t),Z=r*.57*sin(t),h=r*rnd(1.13,1.65)
   branch(0,r*.53,0,X,h,Z,r*.085,stump,4,r*.051)
   if(k===1||k===4)for(let i=0;i<7;i++){
    const q=i*TURN/7
    bush(X+cos(q)*r*.36,h+.38*r,Z+sin(q)*r*.37,r*.13,r*.12,i%3?0xf78b71:0xffd895,.95,4,q)
   }
   bush(X,h,Z,r*.57,r*.45,leaf[k],.68,6,t)
   bush(X-r*.08,h+r*.3,Z+.06*r,r*.44,r*.25,lightGreen[k],.84,5,t*2)
   if(giant)bush(X*1.42,h+.05*r,Z*1.44,r*.29,r*.23,lightGreen[k],.8,5,t)
  }
  bush(0,r*1.73,0,r*.79,r*.5,leaf[k],.8,7,a)
  bush(-.14*r,r*2.02,.06*r,r*.62,.28*r,lightGreen[k],.8,6,a*.84)
  for(let j=0;j<8;j++){
   let t=rnd(0,TURN),a=rnd(.12,.57)*r
   bush(a*cos(t),r*2.25-a*.19,a*sin(t),r*rnd(.103,.21),r*.097,pick([lightGreen[k],lightGreen[k],0xe1d96b]),.96,4,t)
  }
 }
 for(const [x,z,r] of scenery.hovels){
  enter(x,z,rnd(-.12,.14))
  let c=pick([0x576482,0x436570,0x388277,0x85555c]),h=rnd(6,18)
  box(0,0,0,r,h,r*.93,stone)
  drum(0,h-.8,0,r*.8,r*.83,.65,bronze,4,Q/2)
  drum(0,h-.27,0,r*.86,r*.06,6,c,4,Q/2)
  drum(0,h+5,0,.52,.01,3.1,light,6)
  for(let i=0;i<3;i++)box((i-1)*r*.28,h-4.6,r*.47,r*.17,2.94,.27,pick([0xe7b468,0x336469,0xf4c574]))
 }
 function flowerPatch(x,y,z,r,col=0xf4e989,n=6){
  bush(x,y,z,r,r*.63,pick([0x689139,0x5d882d,0x285f3c]),.45,6)
  for(let j=0;j<n;j++){
    let u=rnd(0,TURN),w=rnd(.29,.82)*r
    bush(x+w*cos(u),y+r*.49,z+w*sin(u),r*rnd(.13,.225),r*.15,col,.71,4,u)
  }
 }
 for(let [x,z,r] of scenery.gardens){
  enter(x,z)
  stack(0,0,0,[[0,r*.84],[1.36,r*.96,stone],[1.45,r,trim],[1.93,r,stoneHi],[2,r*.84,bronze]],9)
  flowerPatch(0,r*.76,0,r*.92,pick(blossoms),12)
 }
 for(let [x,z,r] of scenery.piers){
  enter(x,z)
  drum(0,-.05,0,r,r,.7,stoneHi,9)
 }
 for(let [x,z,h] of scenery.lamps){
  enter(x,z)
  stack(0,0,0,[[0,1.23],[.7,1.14,stone],[1.59,.86,bronze],[1.94,.89,light],[2.11,.38,dark],[h-.53,.21,bronze],[h,.93,gold],[h+1.7,.72,0xffdf81],[h+1.83,.99,dark],[h+2.8,.21,gold],[h+3.57,.02,light]],6)
 }
 for(let {x,z,r} of world.brush){
  enter(x,z)
  for(let j=0;j<172;j++){
   const a=rnd(0,TURN),k=sqrt(rnd())*r,d=rnd(.3,.88),h=rnd(1.5,5.8)*(1-.24*k/r)
   let u=cos(a)*k,v=sin(a)*k
   blade(u,0,v,d,h,pick([0x7fc744,0x90ac38,0x99ab32,0xcac637,0xe0be46,0x789a34]),rnd(.12,1.9))
  }
 }
 // Short, broken stone walls. Their collision footprint is the same capsule as navigation.
 for(let m of world.walls){
  let n=hypot(m.x2-m.x,m.z2-m.z),a=atan2(m.z2-m.z,m.x2-m.x),steps=Math.ceil(n/5.3)
  enter(m.x,m.z,a)
  box(n/2,0,0,n,2.26,14,0x756b60)
  for(let s of [-1,1])for(let j=0;j<steps;j++){
   let p=n*(j+.5)/steps,l=n/steps,y=rnd(2.66,4.15)
   box(p,0,5.83*s,l-.06,y,3.25,pick([0xa7a38f,0x989789,0xafa890]))
   box(p,y,5.84*s,l+.01,.74,3.67,stoneHi)
   if(rnd()<.74)bush(p,y+.45,s*4.4,2.16,1.71,pick(leaf),.5)
   if(rnd()<.32)flowerPatch(p,y+1,s*6,1.53,pick(blossoms),4)
  }
  for(let u of [0,n]){
   drum(u,.03,0,7.4,7.09,2.94,stone,10)
   drum(u,2.94,0,7.26,7.57,.68,stoneHi,10)
   for(let i=0;i<3;i++)bush(u+rnd(-4,4),4,rnd(-3,3),rnd(2.64,4.5),rnd(1.6,2.87),pick(leaf),.36)
   flowerPatch(u+1.65,5.63,0,2.13,pick(blossoms))
  }
 }
 for(const [x,z,a,L,r] of rooms){
  enter(x,z,a)
  // Porcelain step, carved supports, steel ribs and tinted barrel glazing.
  box(0,0,0,L+2,.69,r*2+2,stoneHi)
  box(0,.67,0,L+.61,.43,r*2+.89,stone)
  const k=9,n=Math.ceil(L/5.65),H=6.95
  for(let t=0;t<=n;t++){
    let x1=-L/2+L*t/n,x2=x1+L/n,c=t===0||t===n?light:bronze
    for(let s of [-1,1]){
     box(x1,1,s*r,1.32,1.76,1.32,trim)
     drum(x1,2.1,s*r,.48,.33,H-1.64,dark,6)
     box(x1,H-.36,s*r,1.14,.73,1.14,gold)
    }
    for(let j=0;j<k;j++){
     let ang=PI*j/k,y=H+r*sin(ang),z=r*cos(ang),p=H+r*sin(ang+PI/k),q=r*cos(ang+PI/k)
     branch(x1,y,z,x1,p,q,t===0||t===n?.38:.207,c,5)
     if(t<n){
      let tint=[0x325766,0x427887,0x5ea1aa,0x8ec9c2,0xb6d9c8,0x98c1bd,0x649ba0,0x427587,0x294b5e][j]
      quad([x1,y,z],[x1,p,q],[x2,p,q],[x2,y,z],tint,rnd(.9,1.1))
      if(j===2||j===4)tri([x1,y+.06,z+.05],[x2-.7,p+.06,q+.05],[x1+.67,y+.06,z+.05],0xe6fcdd)
     }
    }
  }
  for(let s of [-1,1])box(0,H-.4,s*r,L+.77,.67,.74,gold)
  box(0,H+r-.15,0,L+.94,.47,.47,light)
  if(x===z||L===42){
    stack(0,H+r-1,0,[[0,5],[.61,5.3,gold],[1.23,4.76,bronze],[2.82,4.2,0x4c9292],[4.49,2.58,0x6fa9a8],[5.56,.69,0xa0cabe],[5.97,1.1,gold],[8.3,.01,light]],12)
    for(let j=0;j<8;j++){
     let t=TURN*j/8,cs=cos(t),sn=sin(t)
     branch(cs*5,H+r-.23,sn*5,cs*2.64,H+r+3.63,sn*2.64,.233,gold,5)
     branch(cs*2.64,H+r+3.63,sn*2.64,0,H+r+5,0,.18,light,5)
    }
  }
  for(let s of [-1,1]){
   for(let t of [-1,1])flowerPatch(t*(L*.5-1),H+1.4,s*r,2.25,0xfffac9,5)
   box(s*L*.35,1.41,1,5,1.21,1.4,0x8c542f)
  }
 }

 // Pits carry low stone rims and isolated, open stone arches.
 for(const p of pits){
  for(let j=0;j<28;j++){
   const a=j*TURN/28,cs=cos(a),sn=sin(a)
   if(abs(cs-sn)<.58||abs(cs+sn)<.33)continue
   enter(p+cs*36,p+sn*36,a)
   let h=rnd(1.23,3.37)
   box(0,0,0,4,h,8.03,stone)
   box(0,h,0,4.73,.74,8.04,stoneHi)
   if(j%2===0)flowerPatch(.61,h+1.59,0,2.79,pick(blossoms))
   if(j%4===0){
    drum(0,h,0,1.8,1.4,4,0x8c8b7f,8)
    drum(0,h+4,0,1.9,2,1,trim,8)
    drum(0,h+5,0,1.5,.16,2.53,p===173?gold:0x5cd7da)
   }
  }
 }
 // Lantern towers and anchor palaces are shared by all placements of their rank.
 const objs=structures(world,root,mat)
 for(const [k,b] of tiles){
  let m=cast(b,mat,'District '+k);if(m)root.add(m)
 }
 tiles.clear()
 // Slowly swirling motes follow the active player.
 const seeds=[]
 for(let i=0;i<142;i++)seeds.push(rnd(-126,126),rnd(1,15),rnd(-80,80))
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const dustShader=new T.ShaderMaterial({uniforms:{uClock:clk,uEye:eye},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`uniform float uClock;uniform vec3 uEye;varying float weight;
 void main(){
   vec3 p=position;
   float a=position.x+uClock;
   p.xz=mod(p.xz-uEye.xz+vec2(uClock*1.1,cos(a)*.7),vec2(252.,160.))-vec2(126.,80.)+uEye.xz;
   p.y+=sin(a*1.1);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   weight=(.53+.46*sin(a*1.2))*.69;
   gl_PointSize=2.+5.*weight;
 }`,
 fragmentShader:`varying float weight;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.91,.54,weight*(1.-smoothstep(.09,.49,d)));}`})
 const pollen=new T.Points(motes,dustShader)
 pollen.frustumCulled=false;root.add(pollen)
 // Tiny sun glints pulse within the river, away from the two walkable spans.
 const ripples=new T.BufferGeometry(), shimmer=[]
 for(let j=1;j<river.length;j++){
  let [x,z]=river[j-1],[q,u]=river[j]
  for(let i=0;i<hypot(q-x,u-z)*.9;i++){
   let t=rnd(),f=rnd(-21,21)*D,X=range(x,q,t)+f,Z=range(z,u,t)-f
   if(min(...stations.map(([x,z,r])=>hypot(x-X,z-Z)-r))<7||abs(X-Z)>33)continue
   if(min(abs(X-60),abs(X-540),abs(Z-60),abs(Z-540))<22)continue
   shimmer.push(X,0,Z)
  }
 }
 ripples.setAttribute('position',new T.Float32BufferAttribute(shimmer,3))
 const sparkle=new T.ShaderMaterial({
  uniforms:{uClock:clk},vertexShader:`
    uniform float uClock;
    varying float shine;
    void main(){
      float p=position.x*.83+position.z*.18;
      float t=uClock*1.41+p;
      shine=pow(max(sin(t),0.),5.);
      vec3 pop=position+vec3(.77*cos(t*.81),0.,.36*cos(t*.81));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pop,1.);
      gl_PointSize=2.+shine*8.;
    }`,fragmentShader:`
     varying float shine;
     void main(){
      vec2 q=abs(gl_PointCoord-.5);
      gl_FragColor=vec4(.86,.98,1.,shine*(1.-smoothstep(.1,.51,q.x+q.y*4.)));
     }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const lightDots=new T.Points(ripples,sparkle);root.add(lightDots)
 function update(dt,time,state=world){
  clk.value=time
  if(state.player&&!state.player.dead)eye.value.set(state.player.x,5.68,state.player.z)
  else eye.value.set(-1000,0,-1000)
  for(const unit of objs){
    let {hull,jewel,oy,u}=unit;
    if(state!==world)u=state.structures?.find(v=>v.id===u.id)||u
    let down=u.dead||u.hp<=0
    if(down){
     hull.scale.y=max(.075,hull.scale.y-dt*1.8)
     hull.rotation.y=.5*(1-hull.scale.y)
     jewel.visible=false
    }else{
     hull.scale.y=1;hull.rotation.y=0;jewel.visible=true
     let y=oy+sin(time*1.95+u.x*.14)*.43
     jewel.position.y=y;jewel.rotation.y=time*.72
    }
  }
 }
 function dispose(){
  root.removeFromParent()
  const geo=new Set()
  root.traverse(o=>{if(o.geometry)geo.add(o.geometry)})
  geo.forEach(g=>g.dispose())
  mat.dispose();land.material.dispose();sea.material.dispose();map.dispose();sparkle.dispose();dustShader.dispose()
  canvas.width=canvas.height=1
 }
 update(0,0,world)
 return {root,update,dispose}
}

export function structures(world,root,mat=new T.MeshBasicMaterial({vertexColors:true})){
 const {enter,stack,branch,drum,quad,tri,box}=kit()
 const bases=new Map(),objs=[]
 function tower(team,rank,anchor){
  let key=team*10+(anchor?9:rank)
  if(bases.has(key))return bases.get(key)
  const b=bin(),float=bin()
  enter(0,0,0,b)
  const coat=team?0xd82e42:0x175bc5,banner=team?0xad1933:0x214284,gem=team?0xff4838:0x44d2ff
  if(anchor){
   stack(0,0,0,[[0,12],[1.35,11.4,stone],[1.64,11.75,light],[2.8,10.6,stoneHi],[3.2,10.74,gold],[4.3,9.5,banner],[5.2,9.65,bronze],[5.6,9.76,light],[5.91,7.88,slate],[6.63,7.21,coat],[7.02,6.9,light],[7.42,6.09,bronze],[8.6,5.6,0x38374d]],12)
   for(let j=0;j<8;j++){
    let a=j*TURN/8,cs=cos(a),sn=sin(a),x=cs*9.3,z=sn*9.3,h=j%2?4.67:6.58
    stack(x,1,z,[[0,2.67],[1.75,2.52,stone],[h,1.96,stoneHi],[h+.43,2.2,gold],[h+2.38,1.92,0xffdb7b],[h+2.76,2.47,light],[h+6,.4,coat],[h+7.7,0,gold]],8)
   }
   enter(0,0,0,float)
   stack(0,0,0,[[-7,0],[-1.2,4.1,gem],[1.61,4.16,gem],[6.58,.02,gem]],8)
   drum(0,-.27,0,4.31,4.31,.59,light,8)
   for(let j=0;j<4;j++){
     let a=Q*j,x=cos(a)*5,z=sin(a)*5
     branch(x,-1,z,0,-7.5,0,.35,gold,5,.23)
     branch(x,1,z,0,7.5,0,.35,light,5,.23)
     drum(x,-1,z,.64,.67,2,light,6)
   }
  }else{
   let h=rank===2?1.3:rank===1?2.1:3.1,n=rank===1?10:8
   stack(0,0,0,[[0,6.42],[.93,6.19,stone],[1.13,6.28,trim],[1.94,5.35,stoneHi],[2.2,5.5,bronze],[2.6,5.37,gold],[3,4.68,banner],[8+h,3.53,coat],[8.36+h,4.38,bronze],[8.81+h,4.49,light],[9.16+h,4.13,dark],[13.16+h,3.95,0xffdb81],[13.5+h,4.94,bronze],[13.81+h,5.27,light],[14.11+h,5.02,banner],[15.16+h,3.37,coat],[17.6+h,1.32,coat],[18.2+h,.86,bronze],[18.61+h,.94,light],[19.2+h,.4,gold]],n)
   for(let j=0;j<n;j++){
    const a=j*TURN/n+PI/8,cs=cos(a),sn=sin(a)
    branch(cs*4.77,3,sn*4.77,cs*3.66,8+h,sn*3.66,.23,gold)
    branch(cs*4.12,8.83+h,sn*4.12,cs*4.13,13.34+h,sn*4.13,.28,dark)
    branch(cs*5.24,13.89+h,sn*5.24,cs*3.49,15.22+h,sn*3.49,.16,gold,4)
    branch(cs*3.49,15.22+h,sn*3.49,cs*1.4,17.73+h,sn*1.4,.15,gold,4)
    if(j%2===0){
     box(cs*4.15,1.6,sn*4.15,1.55,5+h,1.6,stoneHi,a)
     box(cs*4.15,6.24+h,sn*4.15,1.88,.63,1.87,light,a)
     drum(cs*4.15,6.94+h,sn*4.15,.83,.07,1.64,gold,5)
    }
   }
   drum(0,10.77+h,0,4.16,4.16,.16,dark,10)
   // Gilt star on a silk pennant facing the camera.
   quad([-1.45,8+h,4.02],[1.45,8+h,4.02],[1.39,3,4.94],[-1.39,3,4.94],banner)
   tri([-1.39,3,4.94],[1.39,3,4.94],[0,1.92,5.32],banner)
   quad([0,7.5+h,4.26],[.8,5.5+h*.52,4.77],[0,3.41,5.22],[-.8,5.5+h*.52,4.77],light)
   enter(0,0,0,float)
   drum(0,-1.34,0,.18,1.09,1.25,light,6)
   drum(0,-.09,0,1.09,.05,1.88,gem,6)
  }
  let pair=[cast(b,mat,'Lantern palace'),cast(float,mat,'Compass')]
  bases.set(key,pair);return pair
 }
 for(const u of world.structures||world.units.filter(v=>v.kind==='tower'||v.kind==='anchor')){
  let isHome=u.kind==='anchor',rank=u.rank??0
  let [a,b]=tower(u.team,rank,isHome),hull=a.clone(),jewel=b.clone()
  hull.position.set(u.x,0,u.z);jewel.position.set(u.x,0,u.z)
  root.add(hull,jewel)
  objs.push({u,hull,jewel,oy:isHome?16:rank===2?22:rank===1?22.56:23.4})
 }

 return objs
}
