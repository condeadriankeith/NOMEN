import {isInk} from './pigment.js'
import {combat,decorate,glyph,signature,flare,wake} from './signatures.js'
import {profile} from './game-aim.js'
import {prefs} from './sound.js'
import {sin,cos} from './render.js'
export function effects(canvas,w,cam){
 const c=canvas.getContext('2d'),p=w.player,bursts=[],colors=['#6feaff','#ff6d60','#ffc771'],pi=Math.PI,T=pi*2
 let W,H,s,dpr
 const X=x=>W/2+(x-cam.x)*s,Y=(z,y=0)=>H/2+((z-cam.z)*sin-y*cos)*s
 function resize(){W=cam.width;H=cam.height;s=cam.scale;dpr=Math.min(devicePixelRatio,1.75);canvas.width=W*dpr;canvas.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}
 function path(a,col,width=0){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);ink(col,width)}
 function ink(col,width){if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}}
 function ring(x,y,r,col,width=0,f=1){if(!(r>0))return;c.beginPath();c.ellipse(x,y,r,r*f,0,0,T);ink(col,width)}
 function star(x,y,r,col){path([x,y-r,x+r*.2,y-r*.17,x+r,y,x+r*.14,y+r*.14,x,y+r,x-r*.13,y+r*.15,x-r,y,x-r*.16,y-r*.12],col)}
 function label(t,x,y,col,sz){c.font='bold '+sz+'px DM, sans-serif';c.textAlign='center';c.strokeStyle='#051120';c.lineWidth=3;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 function event(e){
 if(!['hit','heal','shield','death','dash','cast','level'].includes(e.type)||Math.abs(e.x-cam.x)*s>W*.6||Math.abs(e.z-cam.z)*s>H*.8)return
 if(e.type==='cast'&&e.source.kind!=='hero')return
 bursts.push({...e,age:0,seed:Math.random()*T})
 }
 function zone(a){
 let dx=a.x2-a.x,dz=a.z2-a.z,L=Math.hypot(dx,dz)*s,r=a.r*s,k=a.kind,col=a.source.spec?.color||colors[a.team],warn=a.age<a.delay,t=Math.max(0,(a.age-a.delay)/Math.max(.01,a.duration-a.delay)),edge=a.team===1?'#ff6956':col
 if(!r||!Number.isFinite(L))return
 c.save();c.translate(X(a.x),Y(a.z));c.scale(1,sin);c.rotate(Math.atan2(dz,dx))
 c.globalAlpha=Math.min(1,(1-t)*6)
 if(warn||a.team===1)c.setLineDash([7,4])
 if(isInk(a)){
 // Keep the exact range legible over the world-space paint.
 c.beginPath();c.moveTo(0,-r);c.lineTo(L,-r)
 c.arc(L,0,r,-pi/2,pi/2);c.lineTo(0,r);c.arc(0,0,r,pi/2,pi*1.5)
 ink(edge+(warn?'26':'0d'),0);ink(edge,1.4)
 c.restore();return
 }
 if(a.shape==='circle'){
 ring(0,0,r,edge+'38');ring(0,0,r,edge,1.7);c.setLineDash([])
 if(warn)ring(0,0,r*a.age/a.delay,edge,2)
 else{
 if(k==='bell'||k==='pulse'||k==='guard'||k==='recall'){
 let R=r*(k==='bell'?Math.sin(pi*t):t)
 ring(0,0,R,col,5);ring(0,0,R,'white',1.2)
 for(let i=0;i<10;i++){let m=i*T/10+t;star(Math.cos(m)*R,Math.sin(m)*R,4,'#fff8d9')}
 }else if(k==='pin'){path([0,0,r*.32,-r*2.4],'#fffbe8',3);ring(r*.32,-r*2.4,r*.38,col)}
 else if(k==='glass'){path([0,0,-r,-r*1.5,0,-r*3,r,-r*1.5,0,0],'#f8c664');path([0,0,-r,-r*1.5,0,-r*3],'#fe7099');star(0,-r*1.5,r*.7,'white')}
 else if(k==='wheel'||k==='buoy'){ring(0,0,r*.86,'#ffde84',5);c.rotate(t*20);path([-r,0,r,0],'white',2)}
 else if(k==='static'){for(let i=0;i<6;i++)path([-r*Math.random(),r*(i/3-1),r,r*(i/3-1)],col,2)}
 else star(0,0,r*.75,col)
 }
 }else if(k==='slash'){
 c.rotate((t-.5)*1.5)
 c.beginPath();c.moveTo(0,-r*1.8);c.quadraticCurveTo(L*2.3,-r,L*.25,r*2.3);c.quadraticCurveTo(L*1.5,0,0,-r*1.8);ink(col+'cf',0);ink('#fff5d2',1.3)
 }else{
 let y=a.shape==='cone'?1:r,poly=[0,-y,L,-r,L,r,0,y,0,-y]
 path(poly,edge+(warn?'27':'47'));path(poly,edge,1.5);c.setLineDash([])
 if(!warn){
 if(k==='wall'){for(let x=0;x<L;x+=10)path([x,-r,x+6,-r*1.8,x+10,-r,x+10,r,x,r],x%20?'#e3bb80':'#fff6df')}
 else if(k==='rain'){for(let j=0;j<12;j++){let x=j*L/12,b=r*Math.sin(j);path([x-14,b-46,x,b,x-1,b-20],'#95ffff',2);star(x,b,6,'white')}}
 else if(k==='thread'||k==='preview'){c.setLineDash([7,3]);path([0,0,L,0],col,2)}
 else{let B=Math.max(2,r*(1-t));path([0,0,L*.7,-B,L,0,L*.4,B],col+'c4');path([0,0,L,0],'#fffae0',2);star(L,0,B*.9,'white')}
 }
 }
 c.setLineDash([]);decorate(c,a,t,r,L)
 c.restore()
 }
 function frame(dt,aim,focus){
 c.clearRect(0,0,W,H);c.lineJoin='round'
 const px=X(p.x),py=Y(p.z)
 if(!p.dead){ring(px,py,4.8*s,'#bffff9',2,sin)
 if(p.click){ring(X(p.click.x),Y(p.click.z),9+Math.sin(w.time*9)*3,'#baffef',2,sin)}
 for(let u of w.structures)if(u.team&&!u.dead&&Math.hypot(u.x-p.x,u.z-p.z)<u.range+19)ring(X(u.x),Y(u.z),s*u.range,'#ff886baf',2,sin)
 }
 for(let z of w.zones)zone(z)
 for(let u of w.projectiles){
 if(u.source?.name==='Smudge')continue
 const x=X(u.x),y=Y(u.z,4),col=u.source.spec?.color||colors[u.team]
 c.save();c.translate(x,y);c.rotate(Math.atan2(u.dz*sin,u.dx));let r=Math.max(3,u.r*s*.7)
 if(u.source.kind==='hero'){
  const sig=signature(u.source.name)
  flare(c,0,0,r*2.3,col,.59)
  for(let j=1;j<=3;j++)glyph(c,sig,-j*r*1.61,Math.sin(w.time*17+j)*r*.53,r*(.8-j*.13),w.time*4+j,j%2?sig.accent:col)
 }
 path([-5*r,0,0,-r,0,r],col+'cc')
 if(u.kind==='wolf'){path([r*1.4,0,0,-r*.4,-r,-r,-r*.7,-r*.35,-2*r,-r*.6,-r,r*.55,r*.4,r*.55],'#fff4d2');path([0,0,-r,r*.55,-r*.65,-r*.4],'#e2955f')}
 else{ring(0,0,r,col);ring(0,0,r*.52,'#fffdec')}
 c.restore()
 }
 for(let i=bursts.length-1;i>=0;i--){
 const a=bursts[i],t=a.age+=dt;if(t>.8){bursts.splice(i,1);continue}
 let x=X(a.x),y=Y(a.z,5),col=a.type==='heal'?'#91ffc5':a.source.spec?.color||colors[a.team],r=(a.type==='death'?9:a.key==='r'?7:3)*s
 if(a.type==='dash')wake(c,signature(a.name),x,y,X(a.tx),Y(a.tz,5),t,s)
 combat(c,a,t,x,y,s,p)
 c.globalAlpha=Math.max(0,1-t*2.7)
 if(t<.25)star(x,y,r*(1-t*4),'#fff3c7')
 for(let j=0;j<7;j++){let m=a.seed+j*T/7,x0=Math.cos(m)*r,y0=Math.sin(m)*r;path([x+x0*t*3,y+y0*t*3,x+x0*t*6,y+y0*t*6],j%2?col:'#fff2bf',2)}
 if(a.amount&&prefs.numbers&&(a.source===p||a.target===p)){c.globalAlpha=Math.min(1,(.8-t)*4);label((a.type==='heal'?'+':'')+Math.round(a.amount),x+Math.cos(a.seed)*15,y-12-35*t,a.type==='heal'?col:a.target===p?'#ffafa0':'#ffeb9b',15)}
 c.globalAlpha=1
 }
 for(let u of w.units){
 if(u.hidden||u.dead)continue
 let hero=u.kind==='hero',tower=u.kind==='tower'||u.kind==='anchor',small=u.kind==='minion',x=X(u.x),y=Y(u.z,hero?15:tower?25:small?6:11)-5
 if(x<0||y<0||x>W||y>H)continue
 let width=small?20:hero?Math.max(48,Math.min(78,s*10)):tower?80:44,height=small?3:6,col=u===p?'#5bf3ac':colors[u.team]
 if(u.shield>0)ring(x,Y(u.z,5),s*5.7,'#97ffffbe',2)
 if(hero||tower||u.kind==='boss')label((u.stun?'Stunned':u.locked?'Locked':u.name)+(hero?' · '+u.level:''),x,y-5,u===p?'#aaffcc':'white',W<700?11:13)
 c.fillStyle='#071729';c.fillRect(x-width/2-1,y-1,width+2,height+2);c.fillStyle=col;c.fillRect(x-width/2,y,width*u.hp/u.maxHp,height)
 if(u.shield){c.fillStyle='#fff';c.fillRect(x-width/2,y,width*Math.min(1,u.shield/u.maxHp),2)}
 }
 if(p.dead)return
 if(!aim&&focus){
   ring(px,py,p.range*s,'#e4ffed73',1,sin)
 }
 const target=aim?aim.target:focus
 if(target&&!target.hidden&&!target.dead&&target!==p){
   const x=X(target.x),y=Y(target.z),r=Math.max(12,(target.r+3)*s)
   const color=target.team===p.team?'#89ffcf':target===p.focus?'#ffce62':'#ff9582'
   c.save();c.translate(x,y);c.scale(1,sin)
   ring(0,0,r,color+'21');ring(0,0,r,color,2)
   for(let i=0;i<4;i++){
     c.rotate(pi/2)
     path([r+8,-5,r-2,0,r+8,5],color)
   }
   c.restore()
 }
 if(!aim)return
 let col=aim.stop?'#ff655d':aim.auto?'#ffde87':'#94ffed'
 let spec=profile(p,aim.k,w),r=spec.range,rad=spec.radius*s
 const dx=aim.t.x-p.x,dz=aim.t.z-p.z,a=Math.atan2(dz,dx)
 let len=Math.min(r,Math.hypot(dx,dz))*s
 c.save();c.translate(px,py);c.scale(1,sin)
 if(spec.type!=='self'){
   ring(0,0,r*s,col+'12');c.setLineDash([5,5]);ring(0,0,r*s,col,1.3);c.setLineDash([])
 }
 c.rotate(a)
 if(spec.type==='line'||spec.type==='cone'){
   let f=spec.type==='cone'?0:rad,L=r*s
   const shape=[0,-f,L,-rad,L,rad,0,f,0,-f]
   path(shape,col+'3c');path(shape,col,1.5)
   path([L-9,-6,L,0,L-9,6],col,3)
   for(let i=0;i<3;i++){
     const offset=L*(w.time*.9+i/3)%L
     path([offset-5,-5,offset,0,offset-5,5],col,2)
   }
 }else{
   if(spec.type==='self')len=0
   path([0,0,len,0],col,1.5)
   if(spec.type==='wall')path([len,-rad,len,rad],col,6)
   else{
     ring(len,0,rad,col+'26');ring(len,0,rad,col,2)
     if(p.name==='Sola'&&aim.k==='r')ring(len,0,8.5*s,col,1.5)
   }
   star(len,0,8,col)
 }
 c.restore()
 const title=aim.stop?'Cancel':aim.auto?'Auto':'Manual'
 label(title+' · '+p.spec[aim.k].name,px,Math.max(44,py-12*s-22),col,W<700?11:13)
 }
 return {frame,event,resize}
}
