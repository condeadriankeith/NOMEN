// Hero-specific commands outside of the first two featured teams.
import {pt,d,d2,clamp,copy,plus,closest,ld,norm,dir,left} from './game-nav.js'
const active=z=>z&&z.age<z.duration,remove=z=>{if(z)z.duration=0}
const turn=(v,a)=>pt(v.x*Math.cos(a)-v.z*Math.sin(a),v.z*Math.cos(a)+v.x*Math.sin(a))
export function ensemble(w,H){
 const {targets,lineTargets,enemy,hero,structures,zone,shot,face,act,best,choose,nav,heal,shield,hit,push,dash,event,notice,after,list,shard,ally,friends}=H
 function markFeather(u,t){
   u.mark=t;u.expires=w.time+4;remove(u.black);u.black=zone(u,'chime','p',plus(t,left(dir(u,t)),7),null,3,5)
 }
 function conductor(u,p,t){
   const z=list(u,'pins',zone(u,'pin','p',p,null,3,5),3);if(t){z.t=t;z.update=()=>Object.assign(z,copy(t))}
 }
 function bubble(u,t,n){
   if(t.bubble>w.time&&active(u.orbit)){t.bubble=0;nav.move(t,plus(u.orbit,dir(u.orbit,t),u.orbit.r))}
   else t.bubble=w.time+3
   if(n)hit(u,t,n,'q')
 }
 function cast(u,key,g){
   const {a,v,end,q,side,range,aimed,t,Q,E,R,fail,blast,line,ray,circle,cone,slow,stun,root,rush}=g
   const point=(kind,p,r,dur)=>zone(u,kind,key,p,null,r,dur)
   const allyAt=()=>ally(u,aimed,range)
   const buff=(s,n=210,sec=3)=>{shield(u,s,n,sec);point('guard',s,6,.48)}
   const homing=(kind,x,b,n,r=3,k=83,target=null,back=null)=>{
     const seen=new Set()
     return shot(u,kind,x,b,k,r,p=>back?.(p),target,p=>{blast(p,r,n,null,seen)})
   }
   const select=(arr,p=q)=>best(arr,active,z=>d2(z,p))
   switch(u.name){
     case 'Penny':{
       if(Q){
         const park=p=>list(u,'coins',point('wheel',p,2.9,4),4)
         if(active(u.mirror)&&ld(u.mirror,a,end)<6){
           const m=u.mirror;homing('wheel',a,m,126,3,90,null,b=>homing('wheel',b,plus(b,m.face,27),162,3,90,null,park))
         }else homing('wheel',a,end,111,3,90,null,park)
       }else if(E){
         remove(u.mirror);remove(u.bank);u.mirror=point('glass',q,4,7);u.mirror.face=v
         u.bank=zone(u,'preview',key,q,plus(q,v,29),.52,7);blast(q,9,126)
       }else{
         if(!u.coins.length)return fail('Flick a coin first')
         for(const z of u.coins){ray('prism',z,a,4.3,158,.4);remove(z)}
         u.coins=[];after(.42,()=>{if(d(a,u)<7){u.cd.attack=0;u.boostTime=1}})
       }break
     }
     case 'Hocus':{
       if(Q){
         u.hats?.forEach(remove)
         u.hats=[a,q].map(p=>point('static',p,6,5));u.hops=0;u.cd.e=0;blast(q,9,121)
       }else if(E){
         const [x,y]=u.hats||[]
         if(!active(x)||u.hops>=2)return fail('Place a pair of hats with Q')
         if(Math.min(d(u,x),d(u,y))>13)return fail('Move to a brim first')
         const b=d2(u,x)<d2(u,y)?y:x
         dash(u,b,key,.1,true);u.trick=w.time+1.5;blast(b,10,158)
         if(++u.hops===2){remove(x);remove(y)}
       }else{
         const hats=[-.56,0,.56].map(ang=>point('static',plus(a,turn(v,ang),Math.max(16,d(a,q))),6,1))
         u.choices=hats;u.chosen=hats[1];after(.45,()=>point('pulse',u.chosen,10,.42))
         after(.85,()=>{if(!u.dead){dash(u,u.chosen,key,.01,true);blast(u,14,313,stun);u.trick=w.time+1.5}u.choices=null})
       }break
     }
     case 'Snooze':{
       if(Q)cone('fan',end,10,161,s=>push(s,a,14))
       else if(E){
         const full=w.time-u.lastHit>=4;buff(allyAt(),full?319:193)
         if(full)u.lastHit=w.time
       }else{
         const z=zone(u,'ink',key,q,null,19,2.89,1)
         z.update=dt=>friends(u,z,19).forEach(s=>heal(u,s,dt*81,true))
         after(1,()=>blast(z,19,148,s=>{s.sleep=true;s.stun=1.6}))
       }break
     }
     case 'Oriel':{
       if(Q){list(u,'lilies',point('chime',q,4,12),3);blast(q,8,112)}
       else{
         if(u.lilies.length<2)return fail('Plant two lilies with Q')
         const x=select(u.lilies,u),y=select(u.lilies.filter(p=>p!==x))
         if(d(u,x)>16)return fail('Approach the first lily')
         const b=copy(y);remove(x);u.pollen=w.time+2
         if(E)rush('skate',b,190,.33,true)
         else{
           zone(u,'hug',key,b,null,14,1.28,.71)
           after(.7,()=>{if(!u.dead&&!targets(u,b,2).some(hero)){dash(u,b,key,.01,true);blast(b,15,405,root)}})
         }
       }break
     }
     case 'Gill':{
       if(Q){
         remove(u.orbit);const z=u.orbit=point('pulse',q,13,4),b=point('chime',q,3,4);let lap=-1
         z.update=()=>{
           let i=Math.floor(z.age/2);if(i!==lap){lap=i;z.seen=new Set()}
           Object.assign(b,plus(z,turn(v,Math.PI*z.age),z.r))
           for(const s of targets(u,b,4.5))if(!z.seen.has(s)){z.seen.add(s);bubble(u,s,156)}
         }
       }else if(E){
         if(!active(u.orbit))return fail('Launch a bubble with Q')
         ray('skate',u.orbit,q,5,111,.12,slow);Object.assign(u.orbit,q)
       }else{
         const b=active(u.orbit)?copy(u.orbit):q,z=zone(u,'bell',key,b,null,19,1.5,.46)
         z.update=dt=>{for(const s of targets(u,b,20)){if(s.kind==='boss')continue;const r=d(s,b);nav.move(s,plus(b,dir(b,s),r+(15-r)*dt*2.8))}}
         after(1.3,()=>{for(const s of targets(u,b,20))if(d(s,b)>9)hit(u,s,364,key)})
       }break
     }
     case 'Sola':{
       if(Q){
         u.disc=homing('wheel',a,end,138,3.7,67,null,b=>{if(u.disc)homing('wheel',b,u,149,3.7,68,u);u.disc=null})
         u.disc.tick=p=>{for(const s of targets(u,p,4)){if(!p.once)p.once=new Set();if(!p.once.has(s)){p.once.add(s);if(d(p,a)>range*.65)u.heat=1;hit(u,s,146,key)}}}
       }else if(E){
         if(!u.disc)return fail('Throw the disc first')
         const p=u.disc;p.end=plus(p.end,side,(p.dx*v.z-p.dz*v.x>0?1:-1)*17)
         ray('jet',p,p.end,4,134,.08)
       }else{
         zone(u,'bell',key,q,null,21,1.34,.76);zone(u,'guard',key,q,null,9,.98)
         after(.76,()=>{for(const s of targets(u,q,21))if(d(s,q)>8.5){hit(u,s,392,key);slow(s)}})
       }break
     }
     case 'Orris':{
       if(Q){const s=allyAt();buff(s,215);s.sponsor=u}
       else if(E){const heat=Math.min(u.heat,50);u.heat-=heat;cone('fan',end,14,175+heat,s=>{s.slow=1+heat/40;s.misted=w.time+4})}
       else{
         u.linked=w.time+4
         const near=friends(u,a,range).filter(t=>t!==u).sort((x,y)=>d2(x,a)-d2(y,a))
         for(const t of near.slice(0,2)){
           t.link=u;const z=zone(u,'thread',key,u,t,1.75,4)
           z.update=()=>{Object.assign(z,copy(u));z.x2=t.x;z.z2=t.z;if(u.heat>=100||t.dead||d2(t,u)>45**2){t.link=null;remove(z)}}
           buff(t,165)
         }
         buff(u,280)
       }break
     }
     case 'Sizzle':{
       if(Q){
         cone('slash',end,12,192)
         if(u.heat>=3){
           const z=u.coals=point('ink',q,10,2.3);u.heat=0;z.next=0;z.update=()=>{if(z.age>=z.next){blast(z,10,43);z.next+=.45}}
         }
       }else if(E){
         const first=best(targets(u,a,15),s=>s.kind!=='boss',s=>d2(s,q));if(!first)return fail('Move into flip range')
         hit(u,first,146,key);dash(first,plus(a,dir(a,first),-11),key,.28);first.stun=.18
       }else{
         ray('roll',a,end,9,342,.4)
         if(active(u.coals)&&ld(u.coals,a,end)<15)circle('pulse',u.coals,14,149,.52)
       }break
     }
     case 'Panna':{
       if(Q){
         const z=list(u,'coins',zone(u,'ink',key,q,null,11,5,.3),2)
         z.update=()=>targets(u,z,11).forEach(s=>s.slow=.35)
         after(.3,()=>blast(z,11,169))
       }else if(E){
         const z=select(u.coins);if(!z)return fail('Melt a scoop first')
         remove(z);const r=zone(u,'skate',key,z,plus(z,v,28),5,4)
         r.update=()=>{const f=friends(u,r,7)[0];if(f){dash(f,r.tip,key,.31);remove(r)}}
       }else{
         for(const f of [0,1,2])circle('pulse',q,21-f*6,139,.39+f*.32,root)
       }break
     }
     case 'Moss':{
       if(Q){
         const z=zone(u,'wall',key,plus(q,side,-10),plus(q,side,10),2.7,2.6,.15)
         after(.15,()=>line(z,z.tip,4,143,slow))
         z.update=()=>{for(const s of lineTargets(u,z,z.tip,4))if(s.dash){s.dash=null;remove(z)}}
       }else if(E){
         if(!u.shield)return fail('Stand still to grow bark')
         const t=allyAt(),n=u.shield;u.shield=0;u.meter=0;buff(t,n+40)
       }else{
         u.root=3;const b=plus(a,v,9)
         u.tree=zone(u,'wall',key,plus(b,side,-16),plus(b,side,16),3,3);u.tree.block=true;buff(u,250)
         line(u.tree,u.tree.tip,7,202,slow)
       }break
     }
     case 'Nana Nix':{
       const frost=(s,k)=>{if(s.frostKind!==k&&s.frostAt>w.time){root(s);s.frostAt=0}else{s.frostKind=k;s.frostAt=w.time+3}}
       if(Q){
         list(u,'pins',point('pin',end,3,6),2);ray('jet',a,end,3,146,.12,s=>frost(s,1));if(u.pins.length===1)g.cd=.25
       }else if(E){
         const x=select(u.pins);if(!x)return fail('Throw a needle first')
         remove(u.wool);const z=u.wool=zone(u,'thread',key,x,q,3.2,4)
         z.update=()=>{for(const s of lineTargets(u,x,q,z.r)){s.slow=.31;if(!(s.threadAt>w.time)){hit(u,s,101,key);frost(s,2);s.threadAt=w.time+1}}}
       }else{
         if(u.pins.length<2)return fail('Plant two needles first')
         const [x,y]=u.pins;zone(u,'wall',key,x,y,3.6,3,.47);after(.47,()=>line(x,y,8,346,root))
       }break
     }
     case 'Skim':{
       if(Q){u.wake=ray('paint',a,end,4.2,164,.1,null,3);u.refresh=true}
       else if(E){
         const b=plus(plus(a,v,range*.85),side,9);rush('skate',b,138,.35)
         if(active(u.wake)&&u.refresh&&ld(u.wake,a,b)+ld(u.wake.tip,a,b)<52){g.cd=.42;u.refresh=false}
       }else{
         rush('skate',end,120,.75)
         for(const s of [-1,1])ray('roll',plus(a,side,10*s),plus(end,side,10*s),5,324,.41,t=>push(t,a,15))
       }break
     }
     case 'Jolt':{
       if(Q){conductor(u,q,t&&d(t,q)<9?t:null);blast(q,7,134)}
       else if(E){ray('jet',a,end,3.5,189,.13);for(const z of u.pins)if(ld(z,a,end)<5)z.duration+=2}
       else{
         if(!u.pins.length)return fail('Pin a conductor first')
         let b=a,rest=u.pins.slice(),seen=new Set()
         while(rest.length){
           const z=select(rest,b);if(!z||d(z,b)>61)break
           zone(u,'prism',key,b,z,2,.67,.28);zone(u,'pulse',key,z,null,13,1,.38)
           after(.38,()=>blast(z,13,366,stun,seen));b=z;rest.splice(rest.indexOf(z),1)
         }
       }break
     }
     case 'Rivet':{
       if(Q)circle('pulse',a,13+u.momentum*.075,182,.2)
       else if(E){
         const c=best(w.walls,w=>ld(q,w,w.tip)<27,w=>ld(q,w,w.tip))
         const b=c?closest(q,c,c.tip):q;rush('skate',plus(b,side,10),142,.39);u.momentum=Math.min(100,u.momentum+30)
       }else{
         const r=17+u.momentum*.14;u.momentum=0;zone(u,'bell',key,a,null,r,1,.44)
         after(.44,()=>blast(a,r,302,s=>{if(d(a,s)>r*.5){push(s,a,14);s.stun=.7}}))
       }break
     }
     case 'Pip & Gulp':{
       if(Q){
         cone('fan',end,14,127,s=>push(s,a,-9))
         const grit=w.walls.some(c=>ld(c,a,end)<17||ld(c.tip,a,end)<17)||active(u.dust)&&ld(u.dust,a,end)<16
         if(grit)u.plates=Math.min(3,u.plates+1)
       }else if(E){
         const r=u.plates?15:9;if(u.plates)u.plates--
         u.dust=circle('ink',q,r,169,.25,slow,3)
       }else{
         u.root=2
         for(let i=0;i<6;i++)after(i*.30,()=>{if(!u.dead&&!u.stun)cone('fan',end,17,63,s=>push(s,a,-5))})
       }break
     }
     case 'Iris':{
       const expose=s=>{
         remove(u.photos.find(z=>z.t===s))
         const z=list(u,'photos',point('static',s,6,4),15);z.t=s;s.reveal=4
       }
       if(Q)cone('fan',end,15,148,s=>{if((u.x-s.x)*s.dx+(u.z-s.z)*s.dz>=0)expose(s)})
       else if(E)circle('pulse',q,13,174,.8,expose)
       else{
         if(!u.photos.length)return fail('Capture a subject first')
         const seen=new Set()
         for(const z of u.photos){remove(z);zone(u,'pulse',key,z,null,12,.89,.42);after(.42,()=>blast(z,12,405,stun,seen))}
         u.photos=[]
       }break
     }
     case 'Check':{
       if(Q){
         let b=best([pt(21,10.5),pt(21,-10.5),pt(-21,10.5),pt(-21,-10.5),pt(10.5,21),pt(-10.5,21),pt(10.5,-21),pt(-10.5,-21)],()=>true,p=>d2(plus(a,p,1),q))
         const land=plus(a,b,1);dash(u,land,key,.18,true);circle('pulse',u,10,157,.11)
         for(const f of friends(u,u,15))if(f!==u)f.armor=u.armor=2
         u.leap=w.time+2
       }else if(E)ray('jet',a,plus(a,v,u.leap>w.time?42:range),5,191)
       else{
         for(let i=0;i<4;i++){
           const f=turn(v,i*Math.PI/2),b=plus(q,f,15),s=left(f)
           zone(u,'wall',key,plus(b,s,-9),plus(b,s,9),2.3,3,.52)
         }
         circle('pulse',q,16,285,.52,slow)
       }break
     }
     case 'Rally':{
       const serve=(b,n)=>{
         const c=active(u.net)&&ld(u.net,a,b)<9?plus(u.net,u.net.face,23):b
         homing('wheel',u,c,n,4,91,null,x=>{
           const dest=plus(a,side,4)
           shot(u,'wheel',x,dest,75,3,p=>{const catchSpot=point('buoy',p,8,.85);catchSpot.update=()=>{if(d(u,p)<8){u.caught=true;u.cd.q*=.55;remove(catchSpot)}}})
         })
       }
       if(Q){serve(end,u.caught?233:145);u.caught=false}
       else if(E){
         remove(u.net);u.net=zone(u,'preview',key,plus(q,side,-10),plus(q,side,10),1.5,6);u.net.face=side;blast(q,10,112)
       }else{
         for(let i=0;i<3;i++)after(.91*i,()=>{if(!u.dead){serve(u.caught&&t?copy(t):end,163);u.caught=false}})
       }break
     }
     case 'Mara':{
       if(Q)cone('slash',end,14,176,s=>shard(u,s))
       else if(E){u.parry=.43;point('guard',a,8,.43)}
       else{
         if(!u.shards.length)return fail('Strike a rival to leave a shard')
         for(const z of u.shards){ray('prism',z,q,2.9,154,.54);remove(z)}
         u.shards=[]
       }break
     }
     case 'Corvin':{
       if(Q){remove(u.white);u.white=point('chime',end,4,5);ray('jet',a,end,5,168,.18,s=>markFeather(u,s))}
       else if(E){
         const z=select([u.black,u.white].filter(active))
         if(!z)return fail('Leave a feather with Q')
         rush('skate',z,129,.25,true);remove(z)
       }else{
         if(!u.mark||u.expires<w.time)return fail('Mark a rival first')
         const p=copy(u.mark);circle('hug',p,12,357,.53,stun);after(.53,()=>{if(!u.dead)dash(u,p,key,.15,true)});u.mark=null
       }break
     }
     case 'Nell':{
       if(!R){
         const third=++u.meter===3;if(third)u.meter=0
         const fx=s=>{slow(s);if(third){const z=list(u,'marks',point('static',s,7,4),15);z.t=s}}
         if(Q)ray('jet',a,end,4,153,.14,fx)
         else circle('pulse',q,12,186,.8,fx)
       }else{
         if(!u.marks.length)return fail('Land every third cast to mark a rival')
         for(const m of u.marks){
           const z=zone(u,'bell',key,m.t,null,21,2.42,2);remove(m)
           after(2,()=>{if(!m.t.dead&&d(z,m.t)<21){nav.move(m.t,m);hit(u,m.t,401,key);stun(m.t)}})
         }
         u.marks=[]
       }break
     }
   }
   return true
 }
 return {cast,markFeather,bubble,conductor}
}
