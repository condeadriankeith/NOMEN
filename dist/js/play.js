import {autoAttack,smartAim,selectable,profile} from './game-aim.js'
import {createGame,ITEMS} from './game.js'
import {renderer,sin} from './render.js'
import {icon,spellIcon} from './icons.js'
import {prefs,sound} from './sound.js'
import {effects} from './effects.js'
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export async function play(name,ui){
 const w=createGame(name,{seed:Math.floor(Math.random()*1e7)}),p=w.player,h=p.spec,view=await renderer(w),cam=view.camera
 const hud=$('#hud'),fx=$('#fx'),abort=new AbortController(),on=(o,t,f)=>o.addEventListener(t,f,{signal:abort.signal})
 hud.innerHTML='<canvas id="mini" width="360" height="360"></canvas><button id="clock" aria-label="Scoreboard"></button><div id="opts"><button id="priority" title="Cycle basic attack priority (V)">Smart</button><button class="round" id="help" aria-label="Controls">?</button><button class="round" id="pause" aria-label="Pause">'+icon('pause')+'</button></div><button id="shop" aria-label="Shop"><b>'+icon('bag')+'</b><span></span></button><button id="info"><img src="'+ui.portrait(name)+'"><div>'+name+' <strong></strong><i><em></em></i><span></span></div></button><div id="stick"><i></i></div><div id="controls"><button class="round" id="back" aria-label="Recall" title="Recall (B)">'+icon('recall')+'</button>'+['q','e','r'].map(k=>'<button class="skill '+k+'" aria-label="'+h[k].name+'" title="'+h[k].name+'">'+spellIcon(h,k)+'<kbd>'+k.toUpperCase()+'</kbd></button>').join('')+'<button id="attack" class="skill" aria-label="Attack">'+icon('swords')+'<kbd>Space</kbd></button></div><button id="prompt" hidden></button><div id="cancel" hidden>×</div><div id="banner" hidden></div><div id="hint">Move WASD · Attack Space · Tap Q E R to auto aim</div>'
 let commands=[],keys={},once={},mouse=null,drag=null,aim=null,held=false,stick=null,paused=false,raf,prev=performance.now(),end=false,msgUntil=0,miniT=-1
 const draw=effects(fx,w,cam),mini=$('#mini'),m=mini.getContext('2d')
 function resize(){view.resize();draw.resize()}
 resize();on(window,'resize',resize)
 function message(t){$('#banner').hidden=false;$('#banner').textContent=t;msgUntil=w.time+2.25}
 function cancel(){commands=[];p.buffered=p.attackUntil=null;keys={};once={};abortAim();stick=null;held=false;$('#stick i').style.transform='';$('#cancel').hidden=true}
 function pause(v){paused=v;cancel();prev=performance.now()}
 function score(final=false){
 let result=w.winner===0?'Victory':'Defeat'
 ui.dialog(final?'result':'score',final?result:'Scoreboard','<p>'+clock(w.time)+' · '+w.kills.join(' to ')+' eliminations · K / D / A</p><div class="team">'+[0,1].map(t=>'<div><small>'+(t?'East · Enemies':'West · Your team')+'</small>'+w.heroes.filter(v=>v.team===t).map(v=>'<p><span>'+v.name+(v===p?' • You':'')+' · Lv '+v.level+'</span><strong>'+[v.kills,v.deaths,v.assists].join(' / ')+'</strong></p>').join('')+'</div>').join('')+'</div>',false,final?'<button id="leave" class="secondary">Heroes</button><button class="gold" id="again">Play again</button>':'',!final)
 if(final){$('#leave').onclick=ui.leave;$('#again').onclick=ui.again}
 }
 function shop(){
 ui.dialog('shop','Shop · '+Math.floor(p.gold)+' gold','<p>Buy up to three ranks of each upgrade.</p><div class="items">'+ITEMS.map((v,i)=>'<button data-item="'+i+'" '+(p.gold<v.cost||p.items[i]>=3?'disabled':'')+'><strong>'+v.name+' · '+p.items[i]+'/3</strong><span>'+v.desc+'</span>'+v.cost+' gold</button>').join('')+'</div>',true,'<button id="resume" class="gold">Resume battle</button>')
 document.querySelectorAll('[data-item]').forEach(el=>el.onclick=()=>{if(w.buy(+el.dataset.item)){sound('buy');shop()}})
 $('#resume').onclick=()=>ui.close()
 }
 $('#shop').onclick=shop;$('#clock').onclick=()=>score();$('#pause').onclick=ui.pause;$('#help').onclick=()=>ui.guide('Controls')
 $('#info').onclick=()=>ui.dialog('skills',name,['passive','q','e','r'].map(k=>'<p><strong>'+k.toUpperCase()+' · '+h[k].name+'</strong> '+h[k].desc+'</p>').join(''),true)
 $('#prompt').onclick=()=>once.f=true;$('#back').onclick=()=>once.b=true
 function point(x,y){return {x:cam.x+(x-cam.width/2)/cam.scale,z:cam.z+(y-cam.height/2)/cam.scale/sin}}
 const modes=['Smart','Heroes','Farm','Siege']
 const mode=$('#priority')
 function cycle(){
   p.mode=modes[(modes.indexOf(p.mode)+1)%modes.length]
   mode.textContent=p.mode
   p.focus=p.follow=p.lastTarget=null
   message(['Smart · prioritize heroes in reach','Heroes only','Farm · creeps and jungle','Siege · structures only'][modes.indexOf(p.mode)])
 }
 p.mode=modes[0];mode.onclick=cycle
 function abortAim(){aim=drag=null;$('#cancel').hidden=true;$('#cancel').classList.remove('hot')}
 on(window,'pointermove',e=>{if(e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY}})
 on(hud.parentElement,'contextmenu',e=>e.preventDefault())
 on(fx,'pointerdown',e=>{
   if(paused)return
   if(aim){abortAim();return}
   const t=point(e.clientX,e.clientY)
   // Pick the visible silhouette nearest the pointer, including the upper body.
   let target=null,score=1
   for(const u of w.units){
     if(!selectable(p,u))continue
     let big=u.kind==='hero'||u.kind==='boss',high=u.kind==='tower'||u.kind==='anchor'
     let r=Math.max((e.pointerType==='touch'?20:9)/cam.scale,u.r+(big?2:1)),height=high?17:big?11:4
     let dx=(t.x-u.x)/r,dz=(t.z-u.z+height*.46)/(height*.56+r)
     let cost=(dx*dx+dz*dz)*(big?.64:1)
     if(cost<score){target=u;score=cost}
   }
   once.click=target?{x:target.x,z:target.z,target}:{...t,ground:true}
 })
 on(mini,'pointerdown',e=>{let b=mini.getBoundingClientRect();once.click={x:(e.clientX-b.left)*600/b.width,z:(e.clientY-b.top)*600/b.height,ground:true}})
 on(fx,'wheel',e=>{prefs.zoom=clamp(prefs.zoom+Math.sign(e.deltaY)*6,65,140);resize()})
 on(window,'keydown',e=>{
   if(paused||e.ctrlKey||e.metaKey||e.altKey)return
   let k=e.key.toLowerCase()
   if(k===' '||k==='tab')e.preventDefault()
   if(e.repeat)return
   keys[k]=true
   if(k===' ')once.atk=true
   if(k==='tab')score()
   if(k==='c')shop()
   if(k==='v')cycle()
   if(['b','f'].includes(k))once[k]=true
   if(['q','e','r'].includes(k)&&!drag){
     if(aim&&aim.k!==k)cast(aim.k,keyboardPoint())
     aim={k,start:performance.now()}
   }
 })
 function cast(k,t){
   if(!p.dead){
     if(p.cd[k]>.24&&!(k==='r'&&(p.choices||p.tree?.duration>p.tree?.age))&&!(k==='e'&&p.dash?.key===k)){
       const el=$('#controls .'+k)
       el.animate?.([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:160})
     }else commands.push({k,t,until:w.time+.32})
   }
   abortAim()
 }
 const keyboardPoint=()=>mouse&&performance.now()-aim.start>=160?point(mouse.x,mouse.y):null
 on(window,'keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(!paused&&!drag&&aim?.k===k)cast(k,keyboardPoint())})
 on(window,'blur',cancel)
 const pad=$('#stick')
 function move(e){
   if(stick?.id!==e.pointerId)return
   let b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,z=e.clientY-b.y-b.height/2,d=Math.hypot(x,z)
   let throttle=clamp((d/b.width-.063)/.225,0,1)
   stick={id:e.pointerId,x:throttle?x/d:0,z:throttle?z/d:0,throttle}
   $('#stick i').style.transform='translate('+stick.x*throttle*65+'%,'+stick.z*throttle*65+'%)'
 }
 on(pad,'pointerdown',e=>{if(stick)return;pad.setPointerCapture(e.pointerId);stick={id:e.pointerId};move(e)})
 on(pad,'pointermove',move)
 for(let event of ['pointerup','pointercancel','lostpointercapture'])on(pad,event,e=>{if(stick?.id===e.pointerId){stick=null;$('#stick i').style.transform=''}})
 let at=$('#attack')
 on(at,'pointerdown',e=>{at.setPointerCapture(e.pointerId);held=once.atk=true})
 for(let event of ['pointerup','pointercancel','lostpointercapture'])on(at,event,()=>held=false)
 function dragSkill(e){
   if(drag?.id!==e.pointerId)return
   let x=e.clientX-drag.x,z=(e.clientY-drag.z)/sin,d=Math.hypot(x,z),b=$('#cancel').getBoundingClientRect()
   drag.stop=Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)<b.width*.74
   drag.vector=d<10?null:{x,z}
   $('#cancel').classList.toggle('hot',drag.stop)
 }
 function manual(k){
   if(!drag)return keyboardPoint()
   if(!drag.vector)return null
   const {x,z}=drag.vector,a=profile(p,k,w).range/Math.max(clamp(cam.height*.16,54,92),Math.hypot(x,z))
   return {x:p.x+x*a,z:p.z+z*a}
 }
 for(let k of ['q','e','r']){
   const el=$('#controls .'+k)
   on(el,'pointerdown',e=>{
     if(drag||p.dead||e.button>0)return
     el.setPointerCapture(e.pointerId);drag={x:e.clientX,z:e.clientY,id:e.pointerId};aim={k};$('#cancel').hidden=false
   })
   on(el,'pointermove',dragSkill)
   on(el,'pointerup',e=>{if(drag?.id===e.pointerId){dragSkill(e);if(!drag.stop)cast(k,manual(k));else abortAim()}})
   for(let ev of ['pointercancel','lostpointercapture'])on(el,ev,e=>{if(drag?.id===e.pointerId)abortAim()})
 }
 function map(){
 m.fillStyle='#092c34';m.fillRect(0,0,360,360);m.lineJoin='round'
 function line(points,c,width){m.strokeStyle=c;m.lineWidth=width;m.beginPath();points.forEach(t=>m.lineTo(t.x*.6,t.z*.6));m.stroke()}
 line([{x:0,z:0},{x:600,z:600}],'#23768d',34)
 for(const l of w.lanes)line(l,'#90897b',17)
 for(const a of w.walls)line([a,{x:a.x2,z:a.z2}],'#356452',10)
 for(let u of [...w.units.filter(u=>u.kind!=='hero'),...w.heroes,p]){
 if(u.dead||u.hidden)continue
 m.beginPath();m.arc(u.x*.6,u.z*.6,u===p?11:({hero:8,anchor:13,tower:7,boss:10,monster:3,minion:2.4})[u.kind],0,7)
 m.fillStyle=u===p?'#ffef8a':['#42bcff','#ff6251','#e6a84c'][u.team];m.fill()
 if(u.kind!=='minion'){m.strokeStyle=u===p?'white':'#081324';m.lineWidth=2;m.stroke()}
 }
 let a=.6*cam.width/cam.scale,b=.6*cam.height/cam.scale/sin
 m.strokeStyle='#faffffee';m.lineWidth=2;m.strokeRect(cam.x*.6-a/2,cam.z*.6-b/2,a,b)
 }
 function hudUpdate(){
 $('#clock').innerHTML='<span>'+w.kills[0]+'</span>'+clock(w.time)+'<span>'+w.kills[1]+'</span>'
 $('#info strong').textContent='Lv '+p.level;$('#info em').style.width=Math.max(0,p.hp/p.maxHp*100)+'%'
 $('#info span').textContent=p.status||Math.ceil(p.hp)+' / '+p.maxHp+' HP'
 $('#shop span').textContent=Math.floor(p.gold)
 $('#prompt').hidden=!p.prompt;$('#prompt').textContent=p.prompt+' · F'
 $('#hint').hidden=w.time>7
 for(let k of ['q','e','r']){const el=$('#controls .'+k);const recast=k==='r'&&(p.choices||p.tree?.duration>p.tree?.age)||k==='e'&&p.dash?.key===k;if(el.dataset.cd>0&&p.cd[k]<=.05)el.animate?.([{boxShadow:'0 0 22px #81fffc',filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:450});el.classList.toggle('cool',p.cd[k]>.05&&!recast);el.classList.toggle('recast',!!recast);el.dataset.cd=p.cd[k]<1?p.cd[k].toFixed(1):Math.ceil(p.cd[k]);el.classList.toggle('active',aim?.k===k)}
 $('#attack').classList.toggle('active',held||!!keys[' '])
 $('#priority').classList.toggle('locked',!!p.focus)
 if(p.dead||p.recall){message(p.dead?'Respawning in '+Math.ceil(p.respawn):'Recalling · '+Math.ceil(p.recall));msgUntil=w.time+.1}
 $('#banner').hidden=w.time>msgUntil
 map()
 }
 function loop(now){
 const dt=clamp((now-prev)/1000,.001,.1);prev=now
 if(!paused&&!end){
 const input={mx:stick?.x||(+!!keys.d-!!keys.a),mz:stick?.z||(+!!keys.s-!!keys.w),atk:held||keys[' '],...once}
 if(stick)input.throttle=stick.throttle
 if(aim){
   const t=manual(aim.k),len=Math.hypot(input.mx,input.mz)
   const v=len?{x:input.mx/len,z:input.mz/len}:null
   const auto=t?null:smartAim(w,p,aim.k,v)
   Object.assign(aim,{t:t||auto.t,target:auto?.target,stop:drag?.stop,auto:!t})
 }
 while(commands.length&&(p.dead||commands[0].until<w.time))commands.shift()
 if(commands.length&&!p.buffered&&!p.stun){
   const {k,t}=commands.shift();input[k]=true;input.tx=t?.x;input.tz=t?.z
 }
 once={};w.step(dt,input)
 for(const e of w.events){
 if(e.type==='notice')message(e.text)
 if(e.source===p&&e.type==='cast'){
  const key=e.key==='attack'?'#attack':'#controls .'+e.key
  $(key)?.animate?.([{filter:'brightness(1.9)',boxShadow:'0 0 24px '+h.color},{filter:'brightness(1)'}],{duration:320})
 }
 if(e.type==='kill'&&e.target.kind!=='boss')message(e.name+' defeated '+e.target.name)
 if(e.source===p||e.target===p){sound(e.type==='cast'?e.key:e.type,e.name);if(e.type==='cast'&&e.key==='r')cam.shake=.65}
 draw.event(e)
 }
 w.events.length=0;view.draw(dt);draw.frame(dt,aim,p.focus||((input.atk||p.follow)&&autoAttack(w,p)))
 if(w.time-miniT>.09){hudUpdate();miniT=w.time}
 if(w.winner!==null){end=true;sound(w.winner?'death':'win');score(true)}
 }
 raf=requestAnimationFrame(loop)
 }
 message(h.role+' · '+name+'    /    Break the East Anchor')
 loop(prev)
 return {pause,score,resize,dispose(){cancelAnimationFrame(raf);abort.abort();view.dispose();hud.innerHTML=''}}
}
