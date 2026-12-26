import {autoAttack,smartAim,selectable,track} from './game-aim.js'
import {HEROES,ITEMS} from './game-data.js'
import {terrain,navigation,pt,d,d2,clamp,copy,plus,closest,ld,norm,dir,left,flip,atLane,project} from './game-nav.js'
import {kit} from './game-skills.js'
export {HEROES,ITEMS}
const home=[pt(60,540),pt(540,60)],mid=pt(300,300)
const structures=u=>u.kind==='tower'||u.kind==='anchor',hero=u=>u.kind==='hero',foe=(u,t)=>!t.dead&&!t.locked&&!t.invuln&&u.team!==t.team,enemy=(u,t)=>foe(u,t)&&!structures(t)
const list=['Top','Jungle','Mid','Carry','Support']
const timers=['stun','root','slow','shieldTime','armor','haste','frost','reveal','lock','invuln','parry','guard','boostTime','silence']
function best(arr,pred,cost){
 let min=Infinity,opt=null
 for(const v of arr)if(pred(v)){let n=cost(v);if(n<min){min=n;opt=v}}
 return opt
}
export function createGame(name='Smudge',options={}){
 if(!HEROES[name])name='Smudge'
 let serial=0,seed=options.seed||3927
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const w={...terrain(),time:0,units:[],heroes:[],structures:[],projectiles:[],zones:[],events:[],kills:[0,0],nextWave:13,wave:0,winner:null,
   junction:{active:false,riding:false,progress:0,team:null,stop:pt(76,76)},step,buy:i=>buy(w.player,i)}
 const nav=navigation(w),lanes=[w.lanes,w.lanes.map(l=>l.slice().reverse())],lengths=w.lanes.map(l=>project(l,mid).total),pending=[],siege=[-1,-1]
 const event=(type,u,t=null,extras={})=>{
   if(w.events.length>1100)w.events.splice(0,550)
   w.events.push({type,source:u,target:t,name:u.name,team:u.team,x:(t||u).x,z:(t||u).z,...extras})
 }
 const notice=(text,u=w.player)=>event('notice',u,null,{text})
 const after=(time,f)=>pending.push({when:w.time+time,f})
 function zone(u,kind,key,a,b,r,duration,delay=0,shape=b?'line':'circle'){
   b=b||a;const z={id:++serial,source:u,team:u.team,key,kind,...copy(a),x2:b.x,z2:b.z,tip:copy(b),r,duration,delay,shape,age:0}
   w.zones.push(z);return z
 }
 function shot(u,kind,a,b,speed,r,impact,target=null,tick=null){
   const v=dir(a,b),p={id:++serial,source:u,kind,team:u.team,...copy(a),dx:v.x,dz:v.z,r,age:0,duration:Math.max(.012,d(a,b)/speed),speed,end:copy(b),target,impact,tick}
   w.projectiles.push(p);return p
 }
 function add(kind,name,team,p,hp,r,speed,range,damage,period,extra={}){
   const u={kind,name,id:++serial,team,...copy(p),dx:team?-.707:.707,dz:team?.707:-.707,hp,maxHp:hp,r,range,speed,period,damage,
     moving:false,anim:'idle',animT:0,animLen:0,dead:false,respawn:0,level:1,shield:0,items:ITEMS.map(()=>0),kills:0,deaths:0,assists:0,gold:0,cd:{q:0,e:0,r:0,attack:0},lastHit:-12,lastFight:-12,
     locked:false,hidden:false,age:0,prompt:'',status:'',recall:0,...extra}
   for(const k of timers)u[k]=0
   w.units.push(u);return u
 }
 const posts=[[60,446],[60,308],[60,162],[130,470],[182,418],[236,364],[154,540],[292,540],[438,540]]
 function locks(){
   for(const t of w.structures)t.locked=t.kind==='anchor'?!w.structures.some(s=>s.team===t.team&&s.rank===0&&s.dead):w.structures.some(s=>s.team===t.team&&s.lane===t.lane&&s.rank>t.rank&&!s.dead)
 }
 for(let side=0;side<2;side++){
   w.structures.push(add('anchor',side?'East Anchor':'West Anchor',side,home[side],4100,9,0,36,160,.9))
   posts.forEach(([x,z],i)=>{
     let lane=Math.floor(i/3),rank=i%3
     w.structures.push(add('tower',['Top','Mid','Bottom'][lane]+' '+['gate','inner tower','outer tower'][rank],side,side?pt(600-x,600-z):pt(x,z),[3170,2770,2440][rank],5.4,0,43,153,.94,{lane,rank}))
   })
 }
 locks()
 const sides=[['Smudge','Slice','Paige','April','Ducky'],['Fen','Skip','Tess','Vitra','Toll']]
 const slot=list.indexOf(HEROES[name].role)
 if(sides[1][slot]===name)sides[1][slot]=sides[0][slot]
 sides[0][Math.max(0,slot)]=name
 for(const [team,s] of sides.entries())s.forEach((n,i)=>{
   const spec=HEROES[n],lane=spec.lane,off=i===4?6:i===3?-5:0,path=lanes[team][lane]
   const p=i===1?(team?pt(469,252):pt(131,348)):atLane(path,lengths[lane]/2-(i===4?43:32),off)
   const u=add('hero',n,team,p,spec.hp,2.65,spec.speed,spec.attack.range,spec.damage,spec.attack.cd,{
     spec,index:i,role:spec.role,off,lane,bot:team===1||n!==name||!!options.autoplay,assistMap:new Map(),totalGold:160,gold:160,xp:0,xpNext:128,think:.25+random()*.35,
     pins:[],panes:[],shards:[],chimes:[],lilies:[],coins:[],marks:[],photos:[],heat:0,meter:0,charge:0,momentum:0,plates:0,aiBias:random()
   })
   w.heroes.push(u)
   if(team===0&&n===name)w.player=u
   face(u,dir(p,i===1?team?pt(465,231):pt(135,369):atLane(path,lengths[lane]/2+33)))
 })
 for(const c of w.camps)add('monster',c.buff==='haste'?'Timekeeper':c.buff==='frost'?'Rimefox':'Clockling',2,c,c.buff?865:495,3.4,14,11,49,1.05,{home:c,buff:c.buff})
 for(const [n,p,hp,delay] of [['Glass Heron',pt(427,427),3120,60],['Rail Leviathan',pt(173,173),4780,135]])add('boss',n,2,p,hp,7,9,23,133,1.3,{home:p,dead:true,hp:0,hidden:true,respawn:delay,special:0})
 function wave(first=false){
   w.wave++
   if(w.wave===12)notice("Siege engines now reinforce every lane")
   for(const team of [0,1])for(const lane of [0,1,2]){
     const supercharged=w.structures.some(t=>t.team!==team&&t.lane===lane&&t.rank===0&&t.dead)
     const strong=siege[team]===lane||supercharged||w.wave%4===0||w.time>=150
     if(siege[team]===lane)siege[team]=-1
     for(let i=0;i<(strong?5:4);i++){
       const ranged=i>=2,engine=i===4,off=i%2?3.6:-3.6
       const p=atLane(lanes[team][lane],first?lengths[lane]/2-11-i*3.8:21-i*4.5,off)
       const ramp=1+w.time/360+Math.max(0,w.time-180)/95
       add('minion',engine?'Siege engine':ranged?'Clock archer':'Rail guard',team,p,
         (engine?950:ranged?265:385)*ramp,engine?3:1.85,w.time>205?20:17,ranged?23:6,(engine?62:ranged?26:21)*ramp,1.02+random()*.25,
         {ranged,engine,siege:engine,lane,off,turn:0,cd:{attack:random()*.67,q:0,e:0,r:0}})
     }
   }
 }
 wave(true)
 function face(u,v){if(v.x||v.z){u.dx=v.x;u.dz=v.z}}
 function act(u,a,len=.36){u.anim=a;u.animT=0;u.animLen=len}
 const targets=(u,p,r)=>w.units.filter(t=>enemy(u,t)&&d2(t,p)<(t.r+r)**2)
 const lineTargets=(u,a,b,r)=>w.units.filter(t=>enemy(u,t)&&ld(t,a,b)<r+t.r)
 const see=(u,t)=>!t.concealed||t.reveal||d2(u,t)<225
 function choose(u,a,range,neutral=true){
   return best(w.units,t=>foe(u,t)&&see(u,t)&&(neutral||t.team<2)&&d2(u,t)<(t.r+range)**2,
     t=>d(t,a||u)+(hero(t)?-5:0)+(t.team===2&&u.role!=='Jungle'&&!a?8:0))
 }
 function shield(u,t,n,len=3){
   if(!t||t.dead)return
   t.shield=Math.min(t.maxHp*.65,Math.max(t.shield,n)+Math.min(t.shield,n)*.42);t.shieldTime=len
   event('shield',u,t,{amount:Math.round(n)})
 }
 function heal(u,t,n,silent=false){
   if(!t||t.dead)return
   let amount=Math.max(0,Math.min(t.maxHp-t.hp,n));t.hp+=amount
   if(amount>1&&!silent)event('heal',u,t,{amount:Math.round(amount)})
 }
 function gain(u,xp,gold){
   u.gold+=gold;u.totalGold+=gold;u.xp+=xp
   while(u.level<12&&u.xp>=u.xpNext){
     u.xp-=u.xpNext;u.xpNext+=26;u.level++;u.maxHp+=85;heal(u,u,85,true);u.damage+=6;event('level',u,null,{level:u.level})
   }
 }
 function buy(u,i){
   const item=ITEMS[i]
   if(!item||w.winner!==null||u.items[i]>=3||u.gold<item.cost)return false
   u.gold-=item.cost;u.items[i]++
   if(i===3){u.maxHp+=240;heal(u,u,240,true)}
   event('buy',u,null,{item:i});return true
 }
 function restore(u){
   u.dead=u.hidden=false;u.respawn=0;u.hp=u.maxHp;u.shield=0;u.recall=0;u.dash=u.follow=u.goal=u.click=u.aiTarget=null
   for(const k of timers)u[k]=0
   for(const k in u.cd)u.cd[k]=0
   if(hero(u)){
     const p=atLane(lanes[u.team][u.lane],15,u.off);nav.move(u,p);u.invuln=2.1;u.assistMap.clear();u.retreat=false
   }else{Object.assign(u,copy(u.home));u.aggro=null}
   act(u,'idle',0);event('respawn',u)
 }
 function die(u,t){
   t.focus=t.buffered=t.lastTarget=t.attackUntil=null;t.hp=0;t.dead=true;t.dash=null;t.stun=t.shield=t.recall=0;t.prompt='';t.moving=false;act(t,'dead',99);event('death',u,t)
   if(hero(t)){
     t.deaths++;t.respawn=6+t.level*.72
     let killer=u
     if(!hero(u))for(const [v,when] of t.assistMap)if(w.time-when<6)killer=v
     if(killer.team!==2)w.kills[killer.team]++
     if(hero(killer)){killer.kills++;gain(killer,155,187)}
     for(const [v,when] of t.assistMap)if(w.time-when<8&&v!==killer){v.assists++;gain(v,80,85)}
     event('kill',killer,t)
   }else if(structures(t)){
     event('kill',u,t);locks()
     for(const v of w.heroes)if(v.team!==t.team)gain(v,75,95)
     if(t.kind==='anchor'){w.winner=1-t.team;event('win',u,t)}
   }else if(t.kind==='minion'){
     t.removeAt=w.time+.62
     for(const v of w.heroes)if(!v.dead&&v.team!==t.team&&d2(v,t)<56**2)gain(v,t.engine?59:34,(t.engine?56:29)+(v===u?13:0))
   }else if(t.kind==='boss'){
     t.respawn=t.x>300?100:146
     const bird=t.home.x>300
     if(!bird)siege[u.team]=u.lane??1
     for(const v of w.heroes)if(v.team===u.team){gain(v,140,150);if(bird)shield(u,v,420,30)}
     event('kill',u,t);notice((u.team?'Enemies':'Allies')+' secured '+t.name+(bird?' · team shield':' · siege engine'),u)
   }else{
     t.respawn=t.buff?45:33
     if(hero(u)){
       gain(u,135,124)
       if(t.buff){u[t.buff]=42;if(!u.bot)notice(t.buff==='haste'?'Faster cooldowns':'Frost attacks')}
     }
   }
 }
 function hit(u,t,n,key='attack'){
   if(!foe(u,t)||w.winner!==null)return
   if(hero(u))n*=key==='attack'?1+u.items[0]*.18:(1+.2*u.items[1])*(1+(u.level-1)*.05)
   if(t.armor||t.guard)n*=.62
   if(u.frost)t.slow=Math.max(t.slow,.75)
   if(structures(t)){
     const wave=w.units.some(k=>k.kind==='minion'&&k.team===u.team&&!k.dead&&d2(t,k)<47**2)
     n*=(wave?1:.16)*(1+Math.max(0,w.time-150)/86)
   }
   if(t.parry){t.parry=0;skills.parry(t,u);return}
   if(t.link&&!t.link.dead&&t.link.linked>w.time&&t.link.heat<100&&d2(t,t.link)<45**2){
     const v=t.link;v.heat+=n*.13;v.hp=Math.max(1,v.hp-n*.25);n*=.75
   }
   if(t.shield>0){
     const k=Math.min(t.shield,n);t.shield-=k;n-=k
     if(t.sponsor)t.sponsor.heat=Math.min(100,t.sponsor.heat+k*.18)
   }
   if(t.team===2)t.aggro=u
   if(t.recall){t.recall=0;if(!t.bot)notice('Recall interrupted')}
   if(hero(u)&&hero(t))t.assistMap.set(u,w.time)
   if(hero(u)&&key==='attack'&&u.items[5]&&!structures(t))heal(u,u,n*u.items[5]*.08,true)
   if(t.sleep){t.stun=0;t.sleep=false}
   if(t.guard&&t.name==='Fen'&&!structures(u)){t.guard=0;push(u,t,10)}
   t.hp=Math.max(0,t.hp-n);t.lastHit=u.lastFight=t.lastFight=w.time
   event('hit',u,t,{amount:Math.round(n),key})
   if(t.hp<=0)die(u,t)
 }
 function dash(u,to,key='e',duration=.25,blink=false){
   const p=copy(to)
   u.dash={p,key,left:duration};u.goal=u.click=u.follow=null
   event('dash',u,null,{key,tx:p.x,tz:p.z})
   if(blink){nav.move(u,p,true);u.dash=null}
 }
 function push(t,a,n){
   if(t.dead||structures(t)||t.kind==='boss')return
   t.stun=.25;t.dash=null
   const v=dir(a,t);nav.move(t,plus(t,v,n))
 }
 const skills=kit(w,{targets,lineTargets,enemy,hero,structures,zone,shot,face,act,best,choose,nav,heal,shield,hit,push,dash,event,notice,after})
 function attack(u,t){
   if(u.cd.attack>0||u.lock||u.stun||u.dead)return
   const tar=t||plus(u,pt(u.dx,u.dz),u.range)
   face(u,dir(u,tar));act(u,'attack');u.cd.attack=u.period/(1+.16*u.items[2])
   event('cast',u,t,{key:'attack',tx:tar.x,tz:tar.z})
   if(hero(u))skills.attack(u,t,tar)
   else if(t){
     if(u.range>14)shot(u,structures(u)?'tower':'bolt',u,t,structures(u)?98:75,1,()=>hit(u,t,u.damage),t)
     else after(.1,()=>hit(u,t,u.damage))
   }
 }
 const speed=u=>u.speed*(1+.09*u.items[4])*(u.slow?.6:1)*(u.boostTime?1.29:1)*(u.invuln?1.35:1)
 const go=(u,q,dt)=>{if(!u.root&&!u.dash)nav.go(u,q,dt,speed(u),u.animLen>u.animT)}
 function recall(u){
   if(u.dead||u.recall||u.stun||u.dash)return
   u.focus=u.buffered=u.attackUntil=null;u.recall=3;u.goal=u.click=u.follow=null;act(u,'recall',3);u.circle=zone(u,'recall','b',u,null,8,3);event('recall',u)
 }
 function ride(u){
   const p=d2(u,mid)<400?w.junction.stop:mid
   zone(u,'train','f',u,p,3,.65,.1);nav.move(u,p);u.goal=u.click=u.follow=null;u.prompt=''
 }
 function player(u,dt,input){
   const {mx=0,mz=0,tx,tz,atk,click,q,e,r,b,f}=input
   const moving=mx*mx+mz*mz>.005,move=moving?norm(mx,mz):null
   if(moving||atk||q||e||r||click)u.recall=0
   if(b)recall(u)
   if(u.recall)return
   if(f&&u.offer){u.offer.accepted.add(u);u.offer=null}
   else if(f&&u.prompt&&w.junction.riding)ride(u)
   if(moving)u.goal=u.follow=u.click=null
   if(click&&Number.isFinite(click.x+click.z)){
     const target=click.ground?null:click.target||best(w.units,t=>selectable(u,t)&&d2(click,t)<(t.r+4)**2,t=>d2(click,t))
     u.focus=u.follow=selectable(u,target)?target:null
     u.click=u.follow?null:copy(click);u.goal=u.attackUntil=null
   }
   if(u.focus&&(!selectable(u,u.focus)||d2(u,u.focus)>84**2))u.focus=u.follow=null
   if(q||e||r){
     const key=q?'q':e?'e':'r'
     const aimed=Number.isFinite(tx)&&Number.isFinite(tz)?pt(tx,tz):null
     u.buffered={key,aimed,until:w.time+Math.max(.24,(u.dash?.left||0)+.1)}
   }
   if(u.buffered){
     const {key,aimed,until}=u.buffered
     const recast=(key==='r'&&(u.choices||u.tree&&u.tree.age<u.tree.duration))||(key==='e'&&u.dash?.key===key)
     if(w.time>until||!recast&&u.cd[key]>until-w.time+.001)u.buffered=null
     else if(recast||!u.lock&&!u.silence&&!u.dash&&u.cd[key]<=.001){
       const auto=aimed?null:smartAim(w,u,key,move)
       skills.cast(u,key,aimed||auto.t,auto?.target)
       u.buffered=null
     }
   }
   if(atk)u.attackUntil=w.time+.19
   if(u.dash)return
   const swing=atk||u.attackUntil>w.time
   if(swing||u.follow){
     const t=u.follow||autoAttack(w,u)
     if(t){
       if(d(u,t)<=u.range+t.r+.3){
         if(!u.lock&&!u.cd.attack){attack(u,t);u.lastTarget=t;u.attackUntil=null}
       }else if(!moving&&(atk||u.follow))go(u,t,dt)
     }
   }
   if(moving&&!u.root){
     if(u.animT>=u.animLen)face(u,move)
     nav.move(u,plus(u,move,speed(u)*dt*clamp(input.throttle??1,0,1)));u.moving=true
   }else if(u.click&&!u.follow&&!atk){if(d2(u,u.click)<4)u.click=null;else go(u,u.click,dt)}
 }
 function laneAhead(u,back=false){
   const line=lanes[u.team][u.lane],{along,total}=project(line,u)
   if(along>total-20&&!back)return home[1-u.team]
   return atLane(line,along+(back?-21:20),u.off)
 }
 const under=(u,t)=>w.structures.some(s=>s.team!==u.team&&!s.dead&&d2(s,t)<(s.range+2)**2&&!w.units.some(m=>!m.dead&&m.team===u.team&&m.kind==='minion'&&d2(m,s)<s.range**2))
 function bot(u,dt){
   if(u.recall)return
   u.think-=dt
   if(u.think<=0){
     u.think=.20+random()*.12
     if(u.gold>=250){
       const set=u.range<20?[0,3,2,5,1,4]:[1,2,0,3,5,4]
       for(const i of set)if(u.items[i]<=Math.min(...u.items)+1&&buy(u,i))break
     }
     const ratio=u.hp/u.maxHp
     if(ratio<.19)u.retreat=true
     if(ratio>.76)u.retreat=false
     const jungle=u.index===1,carry=u.index===3
     let t=best(w.units,t=>foe(u,t)&&see(u,t)&&t.team<2&&d2(t,u)<(54+t.r)**2&&(!hero(t)||!under(u,t)),t=>d(u,t)+(hero(t)?-12+t.hp/t.maxHp*7:structures(t)?4:0))
     if(jungle&&!u.retreat&&(!t||!hero(t))){
       const camp=best(w.units,t=>!t.dead&&t.team===2&&d2(t,u)<(t.kind==='boss'?95:72)**2,t=>d(t,u)+(t.kind==='boss'?-25:0))
       if(camp&&(!t||d2(u,camp)<d2(u,t)))t=camp
     }
     if(!t&&jungle&&!u.retreat){
       t=best(w.units,t=>!t.dead&&t.team===2&&(t.kind==='boss'||d2(u,t)<115**2),t=>d2(u,t))
     }
     if(u.retreat){
       if(w.time-u.lastHit>1.8&&d2(u,home[u.team])>32**2&&!w.heroes.some(v=>v.team!==u.team&&!v.dead&&d2(u,v)<48**2))recall(u)
       u.aiTarget=null;u.way=laneAhead(u,true)
     }else{
       const risk=under(u,u)||t&&under(u,t)
       if(risk&&(!t||t.kind!=='minion')&&w.time<230){u.aiTarget=null;u.way=laneAhead(u,true)}
       else{
         u.aiTarget=t;u.way=laneAhead(u)
         if(t&&!structures(t)){
           const delta=d(u,t)
           const attempt=(key,target=t)=>{if(!u.cd[key]&&delta<=Math.max(u.spec[key].range,14)+t.r)return skills.cast(u,key,target)}
           if(hero(t)&&!u.cd.r&&delta<=u.spec.r.range+2&&(u.cd.q>0||u.hp<.66*u.maxHp))attempt('r')
           if(!u.lock&&!u.cd.q&&delta<=u.spec.q.range+4){
             let target=t
             if(u.name==='Tess'||u.name==='Vitra')target=plus(t,left(dir(u,t)),u.pins.length||u.panes.length?7:-7)
             attempt('q',target)
           }
           if(!u.lock&&!u.cd.e&&(delta<=u.spec.e.range+2||carry||u.role==='Support'))attempt('e')
         }
       }
     }
   }
   if(u.recall||u.dash)return
   const t=u.aiTarget
   if(t&&foe(u,t)){
     const delta=d(t,u)
     if(delta<u.range+t.r){
       attack(u,t)
       if(u.range>25&&hero(t)&&delta<15&&u.cd.attack>.22)go(u,plus(u,dir(t,u),9),dt)
     }else go(u,t,dt)
   }else if(u.way)go(u,u.way,dt)
 }
 function minion(u,dt){
   u.turn-=dt
   if(u.turn<0){
     u.turn=.14+random()*.14
     u.target=best(w.units,t=>foe(u,t)&&t.team<2&&see(u,t)&&d2(u,t)<(t.r+Math.max(u.range,29))**2,t=>d(u,t)+(hero(t)?6:0))
     u.way=laneAhead(u)
   }
   const t=u.target
   if(t&&foe(u,t)){if(d(u,t)<=u.range+t.r)attack(u,t);else go(u,t,dt)}
   else if(u.way)go(u,u.way,dt)
 }
 function monster(u,dt){
   let t=u.aggro
   if(!t||t.dead||d2(t,u.home)>55**2||d2(u,u.home)>43**2){
     u.aggro=null
     if(d2(u.home,u)>5)go(u,u.home,dt)
     if(w.time-u.lastHit>4)heal(u,u,dt*u.maxHp*.12,true)
     return
   }
   if(u.kind==='boss'&&w.time>=u.special){
     u.special=w.time+5;const a=copy(u),v=dir(a,t),b=plus(a,v,35),bird=u.home.x>300
     zone(u,'boss','r',a,b,bird?15:7,1.3,.77,bird?'cone':'line');act(u,'r',.85);u.lock=.85
     after(.77,()=>{
       if(u.dead)return
       if(!bird)nav.move(u,b)
       for(const s of lineTargets(u,a,b,bird?15:7))if(!bird||ld(s,a,b)<s.r+d(a,s)*.43)hit(u,s,275,'r')
     })
   }
   if(u.lock)return
   if(d(u,t)<=u.range+t.r)attack(u,t);else go(u,t,dt)
 }
 function tower(u){
   if(u.cd.attack>0)return
   const t=best(w.units,t=>foe(u,t)&&t.team<2&&!structures(t)&&d2(t,u)<(u.range+t.r)**2,t=>d2(u,t)+(hero(t)?3000:0))
   if(t)attack(u,t)
 }
 function junction(dt){
   let j=w.junction,phase=w.time%90
   if(phase>50){j.used=false;j.progress=0;j.team=null}
   j.active=w.time>=90&&phase<20&&!j.riding&&!j.used
   if(j.active){
     let near=w.heroes.filter(t=>!t.dead&&d2(t,mid)<400),team=near[0]?.team
     if(near.length&&near.every(t=>t.team===team)){
       if(j.team!==team)j.progress=0
       j.team=team;j.progress=clamp(j.progress+dt/4,0,1)
       if(j.progress===1){
         j.riding=j.used=true;j.active=false;j.until=w.time+20
         let u=near.includes(w.player)?w.player:near[0];j.stop=u.dx+u.dz>0?pt(524,524):pt(76,76)
         notice('Junction open · '+(j.stop.x>300?'bottom':'top')+' line',u)
       }
     }else j.progress=0
   }
   if(j.riding&&w.time>j.until)j.riding=false
   for(const u of w.heroes){
     if(u.offer&&w.time>=u.offer.until)u.offer=null
     u.prompt=u.dead?'':u.offer?'Accept tow':j.riding&&(d2(u,mid)<400||d2(u,j.stop)<225)?'Ride train':''
   }
 }
 function unit(u,dt,input){
   u.animT+=dt;u.age+=dt;u.moving=false
   if(u.dead){if(u.respawn>0&&(u.respawn=Math.max(0,u.respawn-dt))===0)restore(u);return}
   for(const key in u.cd)if(u.cd[key])u.cd[key]=Math.max(0,u.cd[key]-dt)
   if(structures(u)){tower(u);return}
   for(const k of timers)if(u[k])u[k]=Math.max(0,u[k]-dt)
   if(!u.shieldTime)u.shield=0
   if(hero(u)){
     u.concealed=w.brush.some(c=>d2(u,c)<c.r**2)&&w.time-u.lastFight>1.5
     u.hidden=u.team===1&&u.concealed&&!u.reveal&&!w.heroes.some(v=>!v.dead&&v.team===0&&d2(v,u)<225)
     if(d2(u,home[u.team])<31**2)heal(u,u,dt*u.maxHp*.4,true)
     else if(w.time-u.lastHit>5)heal(u,u,dt*u.maxHp*.014,true)
     if(Math.floor(w.time)!==Math.floor(w.time-dt))gain(u,3,4)
     skills.tick(u,dt)
     if(u.recall){
       u.recall=Math.max(0,u.recall-dt)
       if(!u.recall){
         nav.move(u,atLane(lanes[u.team][u.lane],11,u.off));u.goal=u.follow=u.click=u.aiTarget=null;u.invuln=2
       }
     }else if(u.circle){u.circle.duration=0;u.circle=null}
   }
   if(u.stun){u.dash=null;u.recall=0;u.anim='stun';return}
   if(hero(u)){if(u.bot)bot(u,dt);else player(u,dt,input)}
   else if(u.kind==='minion')minion(u,dt)
   else monster(u,dt)
   if(u.dash){
     const {p,left}=u.dash;u.moving=true;nav.move(u,plus(u,dir(u,p),Math.min(1,dt/left)*d(u,p)))
     if(u.dash&&(u.dash.left-=dt)<=0)u.dash=null
   }
   if(u.animT>=u.animLen||u.anim==='stun'||u.anim==='recall'&&!u.recall){
     const a=u.moving?'walk':'idle';if(u.anim!==a)act(u,a,0)
   }
 }
 function tick(dt,input){
   if(w.winner!==null)return
   w.time+=dt;w.nextWave-=dt
   if(w.nextWave<=0){wave();w.nextWave=w.time>205?11:14}
   junction(dt)
   for(let i=pending.length-1;i>=0;i--)if(w.time>=pending[i].when)pending.splice(i,1)[0].f()
   for(let i=w.zones.length-1;i>=0;i--){
     const z=w.zones[i];z.age+=dt
     if(z.age>=z.duration)w.zones.splice(i,1)
     else if(z.update)z.update(dt)
   }
   for(let i=w.projectiles.length-1;i>=0;i--){
     const p=w.projectiles[i],end=p.target||p.end,v=dir(p,end),d0=d(p,end),delta=Math.min(d0,p.speed*dt)
     p.age+=dt;p.dx=v.x;p.dz=v.z;p.x+=v.x*delta;p.z+=v.z*delta
     if(w.zones.some(z=>z.block&&z.team!==p.team&&ld(p,z,z.tip)<z.r+p.r)){w.projectiles.splice(i,1);continue}
     if(p.tick&&p.tick(p)){w.projectiles.splice(i,1);continue}
     if(delta>=d0-.001||p.age>p.duration+.9){w.projectiles.splice(i,1);p.impact(copy(p))}
   }
   for(const u of w.units)unit(u,dt,input)
   if(!w.player.bot)for(const t of w.units)if(t.team!==w.player.team)track(t,dt)
   for(let i=w.units.length-1;i>=0;i--)if(w.time>=w.units[i].removeAt)w.units.splice(i,1)
 }
 function step(dt,input={}){
   if(!Number.isFinite(dt)||dt<=0)return
   const n=Math.ceil(dt/.04)
   for(let i=0;i<n;i++)tick(dt/n,i?{...input,q:false,e:false,r:false,f:false,b:false,click:null}:input)
 }
 return w
}
