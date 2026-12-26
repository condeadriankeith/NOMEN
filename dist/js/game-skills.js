import {ensemble} from './game-ensemble.js'
import {pt,d,d2,clamp,copy,plus,closest,ld,norm,dir,left} from './game-nav.js'
const active=z=>z&&z.age<z.duration,remove=z=>{if(z)z.duration=0}
function turn(v,a){return pt(v.x*Math.cos(a)-v.z*Math.sin(a),v.z*Math.cos(a)+v.x*Math.sin(a))}
function setEnd(z,p){z.x2=p.x;z.z2=p.z;z.tip=copy(p)}
export function kit(w,H){
 const {targets,lineTargets,enemy,hero,structures,zone,shot,face,act,best,choose,nav,heal,shield,hit,push,dash,event,notice,after}=H
 const friends=(u,p,r)=>w.heroes.filter(t=>!t.dead&&t.team===u.team&&d2(t,p)<=r*r)
 const ally=(u,p,r)=>best(friends(u,u,r),()=>true,t=>p?d(t,p):t.hp/t.maxHp*20+(t===u?9:0))||u
 const list=(u,k,z,n)=>{u[k]=u[k].filter(active);u[k].push(z);if(u[k].length>n)remove(u[k].shift());return z}
 const shard=(u,t)=>list(u,'shards',zone(u,'pin','p',plus(t,dir(u,t),6),null,2,9),6)
 const extra=ensemble(w,{...H,list,shard,ally,friends})
 const {markFeather,bubble,conductor}=extra
 function parry(u,t){if(u.name==='Mara'){shard(u,t);shard(u,plus(t,left(dir(u,t)),6));zone(u,'guard','e',u,null,10,.3)}}
 function attack(u,t,p){
   const a=copy(u),b=copy(p),near=u.range<18
   let n=u.damage
   if(u.name==='Smudge'&&d(a,b)>10)n*=1.32
   if(u.name==='Slice'&&w.time-u.lastFight>4)n*=1.85
   if(u.name==='Tess'&&t?.button>w.time)n*=1.5
   if(u.name==='April'&&u.heavy){if(t)t.slow=.9;n*=1.22;u.heavy=false}
   if(u.name==='Skip'){
     if(u.recording&&w.time<u.recording.expires&&!u.recording.shot)u.recording.shot=dir(a,b)
     if(u.boost){n*=1.75;u.boost=false}
   }
   if(t&&u.name==='Ducky'&&friends(u,t,18).some(s=>s.shield))t.slow=.88
   const impact=()=>{
     if(!t||t.dead)return
     if(u.name==='Vitra'&&u.panes.some(z=>active(z)&&ld(z,a,t)<6)){
       n*=1.16;const s=best(targets(u,t,22),v=>v!==t,v=>d2(v,t))
       if(s){zone(u,'prism','attack',t,s,1.7,.28);hit(u,s,n*.64)}
     }
     if(u.name==='Paige'&&active(u.blot)&&d(t,u.blot)<u.blot.r)for(const s of targets(u,t,10))if(s!==t)hit(u,s,n*.66)
     if(u.name==='Sizzle')u.heat=Math.min(3,u.heat+1)
     if(u.name==='Mara')shard(u,t)
     if(u.name==='Nell'&&u.marks.some(z=>active(z)&&z.t===t))n*=1.4
     if(u.name==='Hocus'&&u.trick>w.time&&t.dx*(u.x-t.x)+t.dz*(u.z-t.z)<0){u.trick=0;n*=1.75}
     if(u.name==='Iris'&&t.reveal)n*=1.4
     if(u.name==='Orris'&&t.misted>w.time)heal(u,u,55)
     if(u.name==='Oriel'&&u.pollen>w.time){for(const s of targets(u,t,11))if(s!==t)hit(u,s,n*.7);u.pollen=0}
     if(u.name==='Rally'&&u.caught){n*=1.6;u.caught=false}
     if(u.name==='Corvin'&&(u.concealed||u.lastFight<w.time-3.9))markFeather(u,t)
     if(u.name==='Sola'&&u.heat){u.heat=0;for(const s of lineTargets(u,t,plus(t,dir(a,t),20),3))if(s!==t)hit(u,s,n)}
     if(u.name==='Jolt'&&u.charge>=100){u.charge=0;conductor(u,t,t)}
     if(u.name==='Gill'&&active(u.orbit)&&Math.abs(d(t,u.orbit)-u.orbit.r)<5)bubble(u,t,0)
     if(u.name==='Panna'&&t.slow)for(const s of targets(u,t,9))if(t!==s)hit(u,s,n*.65)
     if(u.name==='Nana Nix'&&t.root)n*=1.5
     if(u.name==='Penny')shot(u,'wheel',t,u,88,1,()=>{},u)
     hit(u,t,n)
     if(near&&!structures(t))for(const s of lineTargets(u,a,b,4.5))if(s!==t)hit(u,s,n*.4)
   }
   if(near){zone(u,'slash','attack',a,b,5.5,.27,0,'cone');after(.10,impact)}
   else shot(u,'bolt',a,b,90,.9,impact,t)
 }
 function cast(u,key,aimed,preferred){
   if(u.stun||u.silence||u.dead)return false
   if(u.dash){if(u.dash.key===key&&key==='e'){u.dash=null;return true}return false}
   if(key==='r'&&u.choices&&aimed){u.chosen=best(u.choices,active,p=>d2(p,aimed));return true}
   if(key==='r'&&active(u.tree)){u.root=0;remove(u.tree);return true}
   if(u.cd[key]>.001||u.lock>0)return false
   const spec=u.spec[key],range=spec.range
   let t=preferred&&enemy(u,preferred)?preferred:choose(u,aimed,Math.max(45,range+6),true)
   if(t&&structures(t))t=best(w.units,v=>enemy(u,v)&&!v.hidden&&d2(u,v)<(range+8)**2,v=>d2(v,aimed||u))
   const a=copy(u),tar=aimed||t||plus(a,pt(u.dx,u.dz),range||25)
   let v=dir(a,tar);if(!(v.x||v.z))v=pt(u.dx,u.dz)
   let end=plus(a,v,range),q=plus(a,v,Math.min(d(a,tar),range)),side=left(v),cd=spec.cd
   const Q=key==='q',E=key==='e',R=key==='r'
   const fail=text=>{if(!u.bot&&(!u.failAt||w.time>u.failAt)){notice(text);u.failAt=w.time+1}return false}
   function blast(p,r,n,fx,except){
     for(const s of targets(u,p,r))if(!except?.has(s)){hit(u,s,n,key);fx?.(s);except?.add(s)}
   }
   function line(p,b,r,n,fx,except){
     for(const s of lineTargets(u,p,b,r))if(!except?.has(s)){hit(u,s,n,key);fx?.(s);except?.add(s)}
   }
   function ray(kind,x,y,r,n,delay=.12,fx=null,keep=.38){
     const z=zone(u,kind,key,x,y,r,delay+keep,delay)
     after(delay,()=>line(z,z.tip,r,n,fx));return z
   }
   function circle(kind,p,r,n,delay=.25,fx=null,keep=.37){
     const z=zone(u,kind,key,p,null,r,delay+keep,delay)
     after(delay,()=>blast(z,r,n,fx));return z
   }
   function cone(kind,b,r,n,fx,delay=.14){
     const z=zone(u,kind,key,a,b,r,delay+.4,delay,'cone')
     after(delay,()=>{for(const s of lineTargets(u,a,b,r))if(ld(s,a,b)<s.r+r*Math.min(1,d(a,s)/(d(a,b)||1))){hit(u,s,n,key);fx?.(s)}})
     return z
   }
   const slow=s=>s.slow=1,stun=s=>s.stun=.59,root=s=>s.root=1
   const rush=(kind,b,n,sec=.29,blink=false)=>{ray(kind,a,b,4.2,n,.08);dash(u,b,key,sec,blink)}
   switch(u.name){
     case 'Smudge':{
       if(Q){
         remove(u.paint);const paint=u.paint=zone(u,'paint',key,a,end,6.4,4,.12)
         after(.12,()=>{for(const s of lineTargets(u,a,paint.tip,6.4))hit(u,s,d(s,a)>28?231:165,key)})
       }else{
         const z=u.paint
         if(!active(z))return fail('Paint a stroke with Q first')
         if(E){q=d2(a,z)<d2(a,z.tip)?z.tip:z;rush('skate',q,112,.33)}
         else{
           q=copy(z);zone(u,'roll',key,z.tip,z,7.7,1.18,.50);remove(z)
           after(.55,()=>line(z,z.tip,7.7,322,s=>{push(s,z.tip,4);if(s.kind!=='boss')dash(s,z,'r',.32);s.slow=.85}))
         }
       }break
     }
     case 'Slice':{
       if(Q){
         let b=a;for(let i=1;i<=range;i++){const p=plus(a,v,i);if(nav.blocked(p))break;b=p}
         remove(u.wheel)
         const seen=new Set()
         shot(u,'wheel',a,b,85,3.3,()=>{u.wheel=zone(u,'wheel','q',b,null,3.2,4)},null,p=>{blast(p,3.6,178,null,seen)})
       }else if(E){
         if(!active(u.wheel))return fail('Roll the cutter with Q first')
         q=copy(u.wheel);remove(u.wheel);rush('skate',q,160,.25)
       }else{
         q=!aimed&&t&&d(t,a)<range?copy(t):end
         zone(u,'delivery',key,a,q,4.5,1.45,.6);u.root=.6
         after(.6,()=>{if(u.dead||u.stun)return
           const first=best(lineTargets(u,a,q,4.5),hero,s=>d2(s,a))
           if(first){q=copy(first);hit(u,first,414,key);stun(first)}
           else line(a,q,4.5,325)
           dash(u,q,key,.32)
         })
       }break
     }
     case 'Paige':{
       if(R&&!u.story)return fail('Choose wolves with Q or a keep with E')
       const pack=Q||R&&u.story==='pack'
       u.story=pack?'pack':'keep'
       if(++u.meter===3){
         u.meter=0;remove(u.blot);u.blot=zone(u,'ink','p',q,null,11,3.2,.12)
         u.blot.update=()=>targets(u,u.blot,11).forEach(s=>s.slow=.3)
       }
       if(pack){
         for(const angle of R?[-.37,0,.37]:[0]){
           const b=plus(a,turn(v,angle),range)
           if(R)zone(u,'wolf',key,a,b,4.6,.72,.55)
           after(R?.55:.01,()=>{
             const seen=new Set()
             shot(u,'wolf',a,b,89,4,()=>{},null,p=>{
               let stop=false
               blast(p,4,R?309:188,s=>{if(hero(s))stop=true},seen)
               return stop
             })
           })
         }
       }else{
         const wall=(p,b)=>{zone(u,'wall',key,p,b,2.5,R?3.5:2.35,.28);after(.28,()=>line(p,b,4,R?208:155,slow))}
         if(E)wall(plus(q,side,-13),plus(q,side,13))
         else{
           for(let i=0;i<5;i++)wall(plus(q,turn(v,Math.PI*i/3),14),plus(q,turn(v,Math.PI*(i+1)/3),14))
           circle('pulse',q,13,280,.61,slow)
         }
       }break
     }
     case 'April':{
       if(Q){
         const n=u.heavy?194:146,fx=u.heavy?slow:null;u.heavy=false
         if(u.open)cone('fan',plus(a,v,26),15,n+22,fx)
         else ray('jet',a,end,3.35,n,.13,fx)
       }else if(E){
         u.open=!u.open;u.heavy=true;u.cd.attack=u.cd.q=0;zone(u,'guard',key,u,null,6,.42)
       }else for(let i=-1;i<=1;i++)ray('rain',plus(a,side,i*14),plus(end,side,i*14),3.6,356,.65+.30*(i+1),slow,.68)
       break
     }
     case 'Ducky':{
       if(Q){
         const p=ally(u,aimed,range)
         q=p===u&&aimed?q:copy(p)
         shot(u,'ring',a,q,72,3.7,b=>{
           const z=zone(u,'buoy',key,b,null,6,2)
           z.update=()=>{const member=!p.dead&&d2(p,z)<=64?p:friends(u,z,8)[0];if(member){shield(u,member,239,3);remove(z)}}
         },p===u?null:p)
       }else if(E){
         const first=best(lineTargets(u,a,end,5),()=>true,t=>d2(a,t))
         q=first?copy(first):end;rush('shove',q,143);if(first)after(.18,()=>push(first,a,16))
       }else{
         const accepted=new Set()
         for(const f of friends(u,a,28).filter(t=>t!==u).slice(0,2)){
           if(f.bot)accepted.add(f);else f.offer={until:w.time+1,accepted}
         }
         u.root=1;zone(u,'tow',key,a,end,5,1.9,1)
         after(1,()=>{if(u.dead||u.stun)return;for(const f of [...accepted,u])if(!f.dead){shield(u,f,320,4);dash(f,end,key,.42)}line(a,end,6,206,stun)})
       }break
     }
     case 'Fen':{
       if((Q||E)&&u.paw&&u.paw!==key&&w.time-u.pawTime<3)shield(u,u,185,2)
       if(!R){u.pawTime=w.time;u.paw=key}
       if(Q){
         zone(u,'sleeve',key,a,end,4.8,.6,.17)
         after(.17,()=>{const first=best(lineTargets(u,a,end,4.8),()=>true,t=>d2(t,a));if(first){hit(u,first,183,key);push(first,a,-Math.min(13,d(a,first)*.68));slow(first)}})
       }else if(E){u.guard=1.6;zone(u,'guard',key,a,null,10,1.6);blast(a,15,115)}
       else circle('hug',q,14,326,.7,s=>{if(s.kind!=='boss')dash(s,plus(a,v,-9),'r',.25);slow(s)})
       break
     }
     case 'Skip':{
       if(Q){
         remove(u.patch);u.patch=zone(u,'static',key,a,null,5,4)
         u.recording={v,expires:w.time+4};rush('skate',end,167,.23)
       }else if(E){
         if(!active(u.patch))return fail('Leave static with Q first')
         q=copy(u.patch);remove(u.patch);u.boost=true;zone(u,'static',key,a,null,6,.52);dash(u,q,key,.01,true)
       }else{
         if(!u.recording||u.recording.expires<w.time)return fail('Record a dash with Q first')
         const b=plus(a,u.recording.v,32),f=u.recording.shot||v
         ray('echo',a,b,5.8,241,.45,slow,.7);after(.65,()=>ray('jet',b,plus(b,f,28),4,174,.18))
       }break
     }
     case 'Tess':{
       if(Q){
         const z=list(u,'pins',zone(u,'pin',key,q,null,3.7,6.6),2)
         circle('pulse',z,7,128,.07)
         if(u.pins.length===1)cd=.26
         else{
           remove(u.thread)
           const [f,g]=u.pins,z=u.thread=zone(u,'thread',key,f,g,2.25,6)
           z.update=()=>{for(const s of lineTargets(u,z,z.tip,z.r)){
             if((s.threadAt||0)<w.time){hit(u,s,127,key);s.threadAt=w.time+1.2}
             s.button=w.time+3;s.slow=.28
           }}
         }
       }else{
         if(!active(u.thread)||u.pins.length<2)return fail('Connect two needles with Q')
         const [f,g]=u.pins
         if(E){
           line(g,q,4,131,s=>{s.button=w.time+3;slow(s)})
           Object.assign(g,q);setEnd(u.thread,q)
         }else{
           ray('stitch',f,g,7,328,.65,s=>{if(s.button>w.time){nav.move(s,closest(s,f,g));s.stun=.75}},.56)
           u.pins.forEach(remove);remove(u.thread);u.pins=[]
         }
       }break
     }
     case 'Vitra':{
       if(Q){
         const pane=list(u,'panes',zone(u,'glass',key,q,null,4,10),2);pane.facing=v
         circle('pulse',q,7,137,.08);if(u.panes.length===1)cd=.31
       }else{
         const pane=best(u.panes,active,z=>d2(z,q))
         if(!pane)return fail('Set a pane with Q')
         if(E){pane.facing=left(pane.facing);ray('prism',pane,plus(pane,pane.facing,30),4,194,.11)}
         else{
           const path=[a,...u.panes,plus(u.panes.at(-1),u.panes.at(-1).facing,43)]
           for(let i=1;i<path.length;i++)ray('prism',path[i-1],path[i],4.7,324,.58+.11*i,null,.61)
         }
       }
       u.guide?.forEach(remove);u.guide=[]
       const paths=u.panes
       for(let i=0;i<paths.length;i++)u.guide.push(zone(u,'preview','p',paths[i],paths[i+1]||plus(paths[i],paths[i].facing,43),.48,paths[i].duration-paths[i].age))
       break
     }
     case 'Toll':{
       const p=ally(u,aimed,range)
       if(Q){shield(u,p,216,3);p.glassBell=w.time+3;zone(u,'guard',key,p,null,6,.72)}
       else if(E){
         const z=best(u.chimes,active,v=>d2(v,p));if(!z)return fail('Walk to leave a chime')
         const seen=new Set();remove(z)
         const pour=b=>{for(const t of friends(u,b,7))if(!seen.has(t)){seen.add(t);heal(u,t,165);if(t.glassBell>w.time)t.shieldTime++}}
         shot(u,'chime',z,p,82,2.1,pour,p,b=>{pour(b)})
       }else{
         const z=zone(u,'bell',key,a,null,range,1.95,.4),seen=new Set(),back=new Set()
         z.update=()=>{
           const progress=(z.age-.4)/1.55;if(progress<0)return
           const radius=range*(1-Math.abs(progress*2-1))
           for(const t of friends(u,a,range+5))if(Math.abs(d(t,a)-radius)<5){
             if(progress<.5&&!seen.has(t)){shield(u,t,316,4);seen.add(t)}
             if(progress>=.5&&!back.has(t)){t.stun=t.slow=t.root=0;back.add(t)}
           }
         }
         after(.6,()=>blast(a,range,145))
       }break
     }
     default:{
       const g={a,v,end,q,side,range,aimed,t,Q,E,R,fail,blast,line,ray,circle,cone,slow,stun,root,rush,cd}
       if(!extra.cast(u,key,g))return false
       cd=g.cd
     }
   }
   u.cd[key]=cd/(1+u.items[2]*.16+(u.haste?.21:0));u.lock=.13
   face(u,v);act(u,key,R?.68:.42);event('cast',u,null,{key,tx:q.x,tz:q.z});return true
 }
 function tick(u,dt){
   for(const k of ['pins','panes','shards','chimes','lilies','coins','marks','photos'])if(u[k].length)u[k]=u[k].filter(active)
   const travel=u.prev?d(u,u.prev):0;u.prev=copy(u)
   switch(u.name){
     case 'Penny':u.status='Coins · '+u.coins.length;break
     case 'Hocus':u.status=active(u.hats?.[0])?'Hats · '+(2-u.hops):'';break
     case 'Snooze':u.status=w.time-u.lastHit>4?'Pillow ready':'';break
     case 'Oriel':u.status='Lilies · '+u.lilies.length;break
     case 'Gill':u.status=active(u.orbit)?'Orbit live':'';break
     case 'Sola':u.status=u.heat?'Heated disc':'';break
     case 'Orris':u.status='Heat · '+Math.round(u.heat);break
     case 'Sizzle':u.status='Heat · '+u.heat+'/3';break
     case 'Panna':u.status='Puddles · '+u.coins.length;break
     case 'Moss':
       u.meter=travel>.11?0:u.meter+dt
       if(u.meter>1&&!u.shield)shield(u,u,160,2)
       if(u.meter>1)u.shieldTime=2
       u.status=u.shield?'Bark ready':'Grow bark';break
     case 'Nana Nix':u.status='Pins · '+u.pins.length;break
     case 'Skim':u.status=active(u.wake)&&u.refresh?'Bank ready':'';break
     case 'Jolt':u.charge=Math.min(100,u.charge+travel*2.2);u.status='Static · '+Math.round(u.charge)+'%';break
     case 'Rivet':u.momentum=clamp(u.momentum+(travel>.07?travel*1.65:-dt*15),0,100);u.status='Momentum · '+Math.round(u.momentum);break
     case 'Pip & Gulp':if(u.plates)u.armor=.08;u.status='Plates · '+u.plates;break
     case 'Iris':u.status='Photos · '+u.photos.length;break
     case 'Check':u.status=u.armor?'Escort active':'';break
     case 'Rally':u.status=u.caught?'Serve ready':'';break
     case 'Mara':u.status='Shards · '+u.shards.length;break
     case 'Corvin':u.status=u.mark&&u.expires>w.time?'Target marked':'';break
     case 'Nell':u.status=u.marks.length?'Countdown ready':'Bells · '+u.meter+'/3';break
     case 'Smudge':if(active(u.paint)&&ld(u,u.paint,u.paint.tip)<7)u.boostTime=.18;u.status=active(u.paint)?'Wet paint · '+Math.ceil(4-u.paint.age)+'s':'';break
     case 'Slice':if(w.time-u.lastFight>=4)u.boostTime=.13;u.status=active(u.wheel)?'Wheel ready':u.boostTime?'On time':'';break
     case 'Ducky':if(friends(u,u,55).some(t=>t!==u&&t.hp<t.maxHp/2&&(t.x-u.x)*u.dx+(t.z-u.z)*u.dz>0))u.boostTime=.15;break
     case 'Toll':u.meter+=travel;if(u.meter>24){u.meter=0;list(u,'chimes',zone(u,'chime','p',u,null,2.9,6),3)}u.status='Chimes · '+u.chimes.length;break
     case 'Tess':u.status='Needles · '+u.pins.length;break
     case 'Skip':u.status=u.boost?'Powered shot':active(u.patch)?'Signal ready':'';break
     case 'Paige':u.status=u.story==='keep'?'Keep ending':u.story==='pack'?'Wolf ending':'';break
     case 'Vitra':u.status='Panes · '+u.panes.length;break
     case 'April':u.status=(u.open?'Fan':'Jet')+(u.heavy?' · heavy drop':'');break
   }
 }
 return {cast,attack,tick,parry}
}
