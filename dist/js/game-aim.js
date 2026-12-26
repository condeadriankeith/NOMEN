// One table feeds both the simulation and targeting overlay. Delay is in
// seconds, speed in map units per second. Omitted speed means instant travel.
import {pt,copy,d,d2,plus,clamp,dir,left,ld} from './game-nav.js'
const line=(radius,delay=.12,speed=0)=>({type:'line',radius,delay,speed})
const cone=(radius,delay=.14)=>({type:'cone',radius,delay})
const area=(radius,delay=0)=>({type:'area',radius,delay})
const self=radius=>({type:'self',radius}),bound={type:'bound',radius:4},ally={type:'ally',radius:5}
const profiles={
 Smudge:[line(6.4),bound,bound],Slice:[line(3.6,0,85),bound,line(4.5,.6)],
 Paige:[line(4,.01,89),{type:'wall',radius:13,delay:.28},line(4,.55,89)],
 April:[line(3.35,.13),self(6),line(3.6,.95)],Ducky:[ally,line(5,.08),line(6,1)],
 Fen:[line(4.8,.17),self(15),area(14,.7)],Skip:[line(4.2,.08),bound,bound],
 Tess:[area(7,.07),area(4),bound],Vitra:[area(7,.08),bound,bound],Toll:[ally,ally,self(39)],
 Penny:[line(3,0,90),area(9),bound],Hocus:[area(9),bound,area(14,.85)],
 Snooze:[cone(10),ally,area(19,1)],Oriel:[area(8),bound,bound],Gill:[area(13),area(5,.12),area(19,.46)],
 Sola:[line(4,0,67),line(4,.08),area(21,.76)],Orris:[ally,cone(14),self(36)],
 Sizzle:[cone(12),area(3),line(9,.4)],Panna:[area(11,.3),line(5),area(21,.39)],
 Moss:[{type:'wall',radius:10,delay:.15},ally,{type:'wall',radius:16,range:9}],
 'Nana Nix':[line(3),area(4),bound],Skim:[line(4.2,.1),line(4.2,.08),line(5,.41)],
 Jolt:[area(7),line(3.5,.13),bound],Rivet:[self(13),line(4.2,.08),self(17)],
 'Pip & Gulp':[cone(14),area(9,.25),cone(17)],Iris:[cone(15),area(13,.8),bound],
 Check:[area(10,.11),line(5),area(16,.52)],Rally:[line(4,0,91),area(10),line(4,0,91)],
 Mara:[cone(14),self(8),area(3,.54)],Corvin:[line(5,.18),bound,bound],
 Nell:[line(4,.14),area(12,.8),bound]
}
const alive=z=>z&&z.age<z.duration
const building=t=>t.kind==='tower'||t.kind==='anchor'
export function profile(p,k,w){
 let v=profiles[p.name]['qer'.indexOf(k)]
 if(p.name==='April'&&k==='q'&&p.open)v={...cone(15),range:26}
 if(p.name==='Paige'&&k==='r'&&p.story==='keep')v=area(13,.61)
 if(p.name==='Check'&&k==='e'&&p.leap>w.time)v={...v,range:42}
 if(p.name==='Rivet'&&k!=='e')v=self(k==='q'?13+p.momentum*.075:17+p.momentum*.14)
 if(p.name==='Pip & Gulp'&&k==='e'&&p.plates)v=area(15,.25)
 if(p.name==='Gill'&&k==='r'&&alive(p.orbit))v={...bound,radius:19}
 return {range:p.spec[k].range,...v}
}
function boundPoint(p,k){
 switch(p.name){
 case 'Smudge':if(alive(p.paint))return k==='r'?p.paint:d2(p,p.paint)<d2(p,p.paint.tip)?p.paint.tip:p.paint;break
 case 'Slice':if(alive(p.wheel))return p.wheel;break
 case 'Skip':if(k==='e'&&alive(p.patch))return p.patch;if(k==='r'&&p.recording)return plus(p,p.recording.v,32);break
 case 'Hocus':if(alive(p.hats?.[0]))return d2(p,p.hats[0])<d2(p,p.hats[1])?p.hats[1]:p.hats[0];break
 case 'Corvin':return k==='r'&&!p.mark?.hidden?p.mark:null
 case 'Gill':return p.orbit
 case 'Nana Nix':case 'Tess':case 'Jolt':return p.pins.at(-1)
 case 'Nell':return p.marks[0]
 case 'Penny':return p.coins[0]
 case 'Iris':return p.photos[0]
 }
}
// Ignore teleports. A significant turn invalidates velocity from earlier frames.
export function track(t,dt){
 if(t.dead||t.hidden||!t.speed){t.vx=t.vz=0;t.trackX=null;return}
 if(t.trackX!=null){
   const x=(t.x-t.trackX)/dt,z=(t.z-t.trackZ)/dt,b=x*x+z*z
   if(!b||b>(t.speed*2)**2)t.vx=t.vz=0
   else{
     const f=x*t.vx+z*t.vz>0?1-Math.exp(-dt*22):1
     t.vx+=(x-t.vx)*f;t.vz+=(z-t.vz)*f
   }
 }else t.vx=t.vz=0
 t.trackX=t.x;t.trackZ=t.z
}
export function predict(p,t,skill){
 let delay=skill.delay||0
 if(t.dash)return plus(t,dir(t,t.dash.p),d(t,t.dash.p)*Math.min(1,(delay+(skill.speed?d(p,t)/skill.speed:0))/Math.max(.01,t.dash.left)))
 let vx=t.vx||0,vz=t.vz||0
 if(t.root||t.stun||!(vx||vz))return copy(t)
 // Solve |delta + v*time| = projectileSpeed*time from the release point.
 if(skill.speed){
   const x=t.x+vx*delay-p.x,z=t.z+vz*delay-p.z
   const a=skill.speed**2-vx*vx-vz*vz,b=x*vx+z*vz
   if(a>0)delay+=(b+Math.sqrt(b*b+a*(x*x+z*z)))/a
 }
 const time=Math.min(.9,delay)
 return pt(clamp(t.x+vx*time,34,566),clamp(t.z+vz*time,34,566))
}
export const selectable=(p,t)=>t&&t.team!==p.team&&!t.dead&&!t.hidden&&!t.invuln&&!t.locked
const effective=t=>(t.hp+t.shield)/((t.armor||t.guard) ? .62 : 1)
function priority(p,t,dist){
 let hp=effective(t),ratio=hp/t.maxHp
 let n=dist*.45+ratio*14+(t===p.focus?-400:0)+(t===p.lastTarget?-3:0)
 if(t.kind==='hero')return n-40-(hp<=p.damage*1.5?12:0)
 if(t.kind==='boss')return n-(t.aggro||p.role==='Jungle'?17:0)
 if(t.kind==='monster')return n+(t.aggro||p.role==='Jungle'?-8:20)
 if(building(t))return n+(ratio<.12?-12:8)
 return n-(hp<=p.damage*(1+.18*p.items[0])?14:0)
}
export function autoAttack(w,p){
 let best=null,min=Infinity
 for(const t of w.units){
   if(!selectable(p,t))continue
   const dist=d(p,t)-t.r,inRange=dist<=p.range+.3
   if(t===p.focus&&dist<84)return t
   if(!inRange&&dist>p.range+20)continue
   if(p.mode==='Heroes'&&t.kind!=='hero'||p.mode==='Farm'&&(building(t)||t.kind==='hero')||p.mode==='Siege'&&!building(t))continue
   // Don't pull an idle camp or walk into an undefended tower to chase.
   if(!inRange){
     if(t.team===2&&!t.aggro&&p.role!=='Jungle'&&p.mode!=='Farm')continue
     if(p.mode!=='Siege'&&w.structures.some(s=>s.team!==p.team&&!s.dead&&d2(s,t)<(s.range+p.r)**2&&!w.units.some(m=>m.kind==='minion'&&m.team===p.team&&!m.dead&&d2(s,m)<s.range**2)))continue
   }
   const cost=priority(p,t,dist)+(inRange?0:100)
   if(cost<min){min=cost;best=t}
 }
 return best
}
function support(w,p,k,s){
 let target=p,best=Infinity
 for(const t of w.heroes){
   if(t.dead||t.team!==p.team||d2(p,t)>s.range**2)continue
   const healing=p.name==='Toll'&&k==='e'
   const risk=w.time-t.lastHit<1.5?.18:0
   const cost=(t.hp+(healing?0:t.shield))/t.maxHp-risk+(t===p?.08:0)
   if(cost<best){best=cost;target=t}
 }
 return {t:copy(target),target}
}
export function smartAim(w,p,k,move){
 const s=profile(p,k,w),range=s.range
 const v=move&&(move.x||move.z)?move:pt(p.dx,p.dz)
 const ahead=plus(p,v,range)
 if(s.type==='self')return {t:copy(p),target:p}
 if(s.type==='ally')return support(w,p,k,s)
 if(s.type==='bound'){
   const anchor=boundPoint(p,k)
   if(anchor)return {t:copy(anchor)}
 }
 let candidates=[],score=Infinity,target=null,t=null
 const margin=s.type==='area'?Math.max(1,s.radius-2):s.type==='wall'?2:Math.min(4,s.radius)
 for(const u of w.units){
   if(!selectable(p,u)||building(u)||d2(p,u)>(range+u.r+margin+14)**2)continue
   if(p.name==='Sizzle'&&k==='e'&&u.kind==='boss')continue
   const point=predict(p,u,s),dist=d(p,point)-u.r
   if(dist>range+margin)continue
   let cost=priority(p,u,dist)
   if(p.name==='Fen'&&k==='q'&&w.units.some(b=>b!==u&&selectable(p,b)&&!building(b)&&ld(b,p,point)<4.8+b.r&&d2(p,b)<d2(p,u)))cost+=30
   candidates.push({u,point})
   if(cost<score){score=cost;target=u;t=point}
 }
 if(!target)return {t:ahead}
 if(p.name==='Vitra'&&k==='e'&&p.panes.length){
   // Quarter Turn rotates the chosen pane before firing its ray.
   const error=z=>ld(t,z,plus(z,left(z.facing),30))
   const pane=p.panes.reduce((a,b)=>error(a)<error(b)?a:b)
   return {t:copy(pane),target}
 }
 if(p.name==='Oriel'&&k==='q'&&!p.lilies.length&&d(p,t)>16){
   // Leave a launch lily within reach before planting a destination.
   return {t:plus(p,dir(p,t),12)}
 }
 // Try nearby midpoints for splash spells. Always keep the primary in the blast.
 if(s.type==='area'&&s.radius>=7&&candidates.length>1){
   const primary=t
   let best=-1
   candidates.sort((a,b)=>d2(primary,a.point)-d2(primary,b.point))
   for(const c of candidates){
     const q=pt((primary.x+c.point.x)/2,(primary.z+c.point.z)/2)
     if(d(q,primary)>s.radius*.82||d(q,p)>range)continue
     let sum=0
     for(const b of candidates)if(d(q,b.point)<=s.radius*.94+b.u.r)sum+=b.u.kind==='hero'?4:1
     if(sum>best){best=sum;t=q}
   }
 }
 if(p.name==='Sola'&&k==='r'||p.name==='Gill'&&(k==='q'||k==='r'))t=plus(t,dir(t,p),13)
 if(p.name==='Tess'&&k==='q'){
   const side=left(dir(p,target))
   t=p.pins.length?plus(t,dir(p.pins[0],t),5):plus(t,side,-5)
 }
 if(p.name==='Vitra'&&k==='q')t=plus(t,dir(t,p),Math.min(4,d(t,p)/2))
 if(p.name==='Skim'&&k==='e')t=plus(t,left(dir(p,t)),-Math.min(9,d(p,t)*.36))
 if(p.name==='Skim'&&k==='r')t=plus(t,left(dir(p,t)),-Math.min(10,d(p,t)*.67))
 return {t,target}
}
