import {projectInk} from './pigment.js'
// Low-power path. The static scenery is an offline render of createStage.
// Characters are projected in real time from the shared 3D animation rig.
import {Group} from 'three'
import {makeGround, structures, landmarks} from './stage.js'
import {raster} from './raster.js'
import {battleActor} from './battleActor.js'
const tilt=55*Math.PI/180,slope=Math.sin(tilt),rise=Math.cos(tilt)
const {sin,cos,PI,abs,min,max}=Math
const tau=PI*2
const wrap=(x,m)=>x-m*Math.floor(x/m)
export async function createFlat(canvas,w){
 let g=new Image()
 g.src='art/district.webp'
 try{await g.decode()}catch{g=makeGround(w,2700,true)}
 const c=canvas.getContext('2d',{alpha:false}),cache=new Map(),buildings=structures(w,new Group()),towers=new Map()
 for(const {u,hull,jewel,oy} of buildings){
  const k=u.team+'-'+u.kind+'-'+u.rank
  if(!towers.has(k)){
   const base=raster(hull,{size:360,scale:10,focus:10,tilt,x:u.x,z:u.z})
   const gem=raster(jewel,{size:192,scale:10,focus:0,tilt,x:u.x,z:u.z})
   towers.set(k,{base,gem,oy})
  }
  towers.set(u.id,towers.get(k))
 }
 for(const a of buildings){a.hull.geometry.dispose();a.jewel.geometry.dispose()}
 buildings[0]?.hull.material.dispose()
 const lamps=landmarks(w).lamps
 const ellipse=(x,y,r,h,col)=>{
  c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=col;c.fill()
 }
 function halo(X,Y,r,col){
  const grad=c.createRadialGradient(X,Y,0,X,Y,r)
  grad.addColorStop(0,col+'98');grad.addColorStop(.3,col+'35');grad.addColorStop(1,col+'00')
  c.fillStyle=grad;c.fillRect(X-r,Y-r,r*2,r*2)
 }
 let frame=0,sky,vignette,cw=0,ch=0
 function background(x,z,s,t,a,b,W,H){
  if(cw!==W||ch!==H){
   cw=W;ch=H
   sky=c.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,'#246987');sky.addColorStop(.55,'#4fa0ae');sky.addColorStop(1,'#6db3ab')
   vignette=c.createRadialGradient(W/2,H/2,H*.29,W/2,H/2,Math.hypot(W,H)*.5)
   vignette.addColorStop(0,'#29344c00');vignette.addColorStop(.69,'#15345215');vignette.addColorStop(1,'#09244372')
  }
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  // Reflections and low mist beyond the palisade.
  if(a>0||b>0||a+600*s<W||b+600*s*slope<H){
   for(let i=0;i<850;i++){
    const u=wrap(i*129.51,1024)-212,v=wrap(i*47.17,840)-120
    if(u>0&&u<600&&v>0&&v<600)continue
    let X=a+u*s,Y=b+v*s*slope
    if(X<-80||Y<-7||X>W+80||Y>H+7)continue
    ellipse(X+3*s*sin(t*.49+i),Y,s*(1.2+.63*(i%9)),s*.19,'#c2f5fd58')
   }
   c.globalAlpha=.13
   for(const [u,v,k,l] of [[0,0,1,-1],[0,0,-1,1],[1200,0,-1,1],[0,1200,1,-1]]){
    if(u===1200&&a+600*s>=W||v===1200&&b+600*s*slope>=H||!u&&k<0&&a<=0||!v&&l<0&&b<=0)continue
    c.save();c.translate(a+u*s,b+v*s*slope);c.scale(k,l)
    c.drawImage(g,0,0,600*s,600*s*slope)
    c.restore()
   }
   c.globalAlpha=1
  }
  c.drawImage(g,a,b,600*s,600*s*slope)
  if(abs(x-z)<W/s+55){
   for(let i=0;i<380;i++){
    let m=wrap(i*13.315,740)-70,f=sin(178.781*i)*21,u=m+f*.7+.69*sin(t+i*.263),v=m-f*.7
    if(min(abs(u-60),abs(u-540),abs(v-60),abs(v-540))<23||abs(u+v-600)<34)continue
    let X=a+u*s,Y=b+v*s*slope,r=sin(t*1.3+i*81.35)
    if(X<0||Y<0||X>W||Y>H||r<.4)continue
    c.globalAlpha=(r-.4)*1.26
    ellipse(X,Y,r*s*.74,s*.09,'#beffff')
    if(i%4===0)ellipse(X,Y,.08*s,.63*r*s,'#d8ffff')
   }
   c.globalAlpha=1
  }
  for(const [u,v,h] of lamps){
   let X=a+u*s,Y=b+(v*slope-(h+.8)*rise)*s
   if(X<0||Y<0||X>W||Y>H)continue
   halo(X,Y,(3.3+.7*sin(u+t))*s,'#ffda72')
  }
 }
 function draw(w,dt,x,z,s){
  const W=canvas.width,H=canvas.height,a=W/2-x*s,b=H/2-z*s*slope,t=w.time
  frame++
  background(x,z,s,t,a,b,W,H)
  projectInk(c,w,a,b,s,slope,rise)
  const near=w.units.filter(u=>!u.hidden&&!u.dead&&abs(u.x-x)<W/(2*s)+19&&abs(u.z-z)<H/(2*s*slope)+30).sort((a,b)=>a.z-b.z)
  for(const u of near){
   const X=a+u.x*s,Y=b+u.z*s*slope,r=u.r*s,hero=u.kind==='hero'
   ellipse(X+r*.54,Y-r*.24,r*1.29,r*.77,'#081b3855')
   ellipse(X,Y,r*1.1,r*.78,'#05132e68')
   if(hero){c.beginPath();c.ellipse(X,Y,r*1.31,r*.98,0,0,tau);c.strokeStyle=u===w.player?'#78ffdb':u.team?'#ff6558':'#62ddff';c.lineWidth=max(1.5,.27*s);c.stroke()}
  }
  for(const u of near){
   let X=a+u.x*s,Y=b+u.z*s*slope
   const place=towers.get(u.id)
   if(place){
    const {base,gem,oy}=place
    const y=Y-(oy+.54*sin(t*2+u.x))*s*rise
    const overlaps=abs(u.x-w.player.x)<(u.kind==='anchor'?13:8)&&u.z>w.player.z&&u.z-w.player.z<19
    if(overlaps)c.globalAlpha=.32
    c.drawImage(base,X-18*s,Y-(18+10*rise)*s,36*s,36*s)
    halo(X,y,u.kind==='anchor'?9*s:4.6*s,u.team?'#ff715e':'#5adcff')
    c.drawImage(gem,X-9.6*s,y-9.6*s,19.2*s,19.2*s)
    c.globalAlpha=1
    continue
   }
   let actor=cache.get(u.id)
   const hero=u.kind==='hero',boss=u.kind==='boss',minor=u.kind==='minion',side=hero?25:boss?32:minor?11:16,focus=hero?6:boss?5:minor?2.1:3.8
   if(!actor){
    actor=battleActor(u);actor.root.rotation.y=Math.atan2(u.dx,u.dz);cache.set(u.id,actor)
   }
   actor.frame=frame
   const delta=Math.atan2(u.dx,u.dz)-actor.root.rotation.y
   actor.root.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*19))
   actor.update(u,dt,t)
   if(!actor.image||u===w.player||(frame+u.id)%(hero?2:4)===0){
    const size=hero?min(240,max(112,Math.ceil(s*28))):boss?224:minor?72:112
    actor.image=raster(actor.root,{canvas:actor.image,size,scale:size/side,tilt,focus})
   }
   c.drawImage(actor.image,X-s*side/2,Y-s*(side/2+focus*rise),s*side,s*side)
  }
  for(let i=0;i<54;i++){
   const u=wrap(i*81.123+t*1.83-x,W/s),v=wrap(i*3.91-t*.78-z+sin(t*.93+i*.95),H/s/slope)
   c.globalAlpha=.27+.24*sin(t+i*4)
   ellipse(u*s,v*s*slope,.13*s,.17*s,'#fff5a4')
  }
  c.globalAlpha=1;c.fillStyle=vignette;c.fillRect(0,0,W,H)
  if(frame%45===0)for(const [id,actor] of cache)if(frame-actor.frame>35){actor.dispose();cache.delete(id)}
 }
 return {draw,dispose(){for(const actor of cache.values())actor.dispose();cache.clear();towers.clear();g=null}}
}
