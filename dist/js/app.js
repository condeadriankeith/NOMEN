import {additions,titles,plate,family} from './folio.js'
import {BOOK} from './codex.js'
import {HEROES} from './game-data.js'
import {icon,spellIcon} from './icons.js'
import {prefs,apply,sound,unlock} from './sound.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const featured=['Smudge','April','Paige','Skip','Fen','Slice','Vitra','Ducky','Tess','Toll']
const lines={Smudge:'Paint a path through enemies, surf it to safety, then roll it up to pull them back.',Paige:'Write wolves and walls into the world. Your last spell decides how the story ends.',April:'Snap your umbrella open to switch from precise jets to a sweeping fan of rain.',Slice:'Roll your cutter past a target, dash to collect it, then deliver the finishing blow.',Ducky:'Toss a life ring to a friend and tow two teammates out of danger.',Skip:'Leave a signal behind, swap places with it and replay your last attack.',Tess:'Plant needles across an escape route and pull the thread tight to catch enemies.',Toll:'Leave chimes in your footsteps. Call them home to heal allies along the way.',Vitra:'Angle two panes of stained glass and bend a ray of sunlight around corners.',Fen:'Alternate your coat’s giant paws to grab, guard and throw enemies behind you.'}
const roleNames={Jungle:'Jungle',Top:'Top lane',Mid:'Mid lane',Carry:'Carry',Support:'Support'}
let home=true,three=true,showcase,revision=0
let current='Smudge',game=null,page='',busy=false,tipbtn,timer,seq=0,cleanup=null
const modal=$('#modal'),tip=$('#tip')
all('[data-icon]').forEach(o=>o.innerHTML=icon(o.dataset.icon))
function toast(t){clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').hidden=true,2400)}
function hide(){tip.hidden=true;tipbtn=null}
function close(resume=true){if(modal.hidden)return;modal.hidden=true;cleanup?.();cleanup=null;modal.innerHTML='';page='';hide();if(resume&&game)game.pause(false)}
function dialog(id,title,body,slim=false,actions='',canClose=true){
 hide();cleanup?.();cleanup=null;page=id;modal.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="popup ${slim?'slim':''}"><header><h2>${title}</h2>${canClose?'<button class="round close" aria-label="Close">'+icon('close')+'</button>':''}</header><main>${body}</main>${actions?'<div class="actions">'+actions+'</div>':''}</section>`
 modal.hidden=false;game?.pause(true);$('.close')?.addEventListener('click',()=>close())
}
modal.onclick=e=>{if(e.target===modal&&page!=='result')close()}
function show(el){
 if(!el?.isConnected)return
 tipbtn=el;tip.hidden=false
 const a=el.getBoundingClientRect(),data=el.dataset.desc.split('|')
 tip.innerHTML=`<small>${data[0]}</small><h3>${data[1]}</h3><p>${data[2]}</p>`
 const w=tip.offsetWidth,h=tip.offsetHeight
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,a.x+(a.width-w)/2))+'px'
 tip.style.top=(a.y>h+22?a.y-h-16:Math.min(innerHeight-h-6,a.bottom+16))+'px'
}
const setSound=()=>$('#volume').innerHTML=icon(prefs.on?'sound':'silent')
setSound()
document.addEventListener('pointerdown',e=>{unlock();if(!e.target.closest('[data-desc]'))hide();if(e.target.closest('button')&&!e.target.closest('#hud'))sound('tap')},true)
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-desc]');if(t&&!matchMedia('(pointer:coarse)').matches)show(t)})
document.addEventListener('mouseout',e=>{if(tipbtn&&tipbtn.contains(e.target)&&!tipbtn.contains(e.relatedTarget))hide()})
document.addEventListener('click',e=>{const t=e.target.closest('[data-desc]');if(t)show(t)})
window.addEventListener('resize',hide)
function portrait(n){return featured.includes(n)?'art/thumb/'+n+'.webp':'art/cast/'+BOOK[n].i+'.webp'}
function choose(n,first=false){
 const b=BOOK[n],h=HEROES[n];current=n;hide()
 if(!first){
   const id=++seq,im=new Image();im.alt=''
   im.onload=()=>{if(id!==seq)return
    const old=all('#scene img');$('#scene').append(im)
    requestAnimationFrame(()=>{im.classList.add('show');old.forEach(o=>o.classList.remove('show'))})
    setTimeout(()=>old.forEach(o=>o.remove()),550)
   }
   im.src=featured.includes(n)?'art/hero/'+n+'.webp':'art/ult/'+b.i+'.webp'
 }
 $('#profile').innerHTML=`<div><small class="tag">${icon(b.role)}${roleNames[b.role]}<span class="meter">${[1,2,3,4,5].map(i=>'<i class="'+(i<=+b.diff[0]?'lit':'')+'"></i>').join('')} ${['','Easy','Familiar','Skilled','Advanced','Expert'][b.diff[0]]}</span></small>
 <h1 class="${n.length>7?'long':''}">${n}</h1><div class="subtitle">${b.caption}</div><p>${lines[n]||b.tip}</p>
 <div class="skills">${['passive','q','e','r'].map((key,i)=>{
  let k=h[key],label=['Passive','Skill 1','Skill 2','Ultimate'][i]+(k.cd?' · '+k.cd+'s':'')
  return `<button class="skill ${key}" aria-label="${k.name}" data-desc="${label}|${k.name}|${k.desc}">${spellIcon(h,key)}<kbd>${'PQER'[i]}</kbd></button>`
 }).join('')}</div></div>`
 const list=[...featured,...Object.keys(BOOK).filter(n=>!featured.includes(n))]
 $('#profile>div').insertAdjacentHTML('beforeend','<button id="bio">Story & abilities &nbsp; ›</button>')
 $('#bio').onclick=()=>dossier(n,'All')
 $('#lineup').innerHTML=list.map(nm=>`<button class="pick ${nm===n?'chosen':''}" aria-label="Choose ${nm}" title="${nm} · ${roleNames[BOOK[nm].role]}" data-pick="${nm}" aria-pressed="${nm===n}"><img src="${portrait(nm)}" alt="" style="${featured.includes(nm)?'':'object-position:center top'}"><i></i></button>`).join('')
 if(!home){
  const rail=$('#lineup'),pick=$('.chosen')
  rail.scrollLeft=pick.offsetLeft-rail.offsetLeft-rail.clientWidth/2+pick.offsetWidth/2
  view()
 }
}
function clearStage(){
 revision++;showcase?.dispose();showcase=null;$('#theatre').replaceChildren()
}
async function view(){
 clearStage()
 $('#menu').classList.toggle('live',three)
 $('#model').setAttribute('aria-pressed',three);$('#splash').setAttribute('aria-pressed',!three)
 $('#replay').hidden=!three
 $('#ferry').hidden=current!=='Smudge'
 if(!three||home)return
 const token=revision
 try{
  const {inspect}=await import('./viewer.js')
  if(current==='Smudge'){
   const {prepareSmudge}=await import('./smudge.js')
   if(!await prepareSmudge()&&token===revision)toast('Showing the lightweight model. Select 3D Model to retry.')
  }
  if(token===revision)showcase=inspect($('#theatre'),current)
 }catch(e){console.error(e);three=false;view();toast('Model unavailable. Showing artwork.')}
}
function landing(){home=true;hide();clearStage();$('#menu').className='home'}
function preview(n=current){
 home=false;$('#menu').className='preview';choose(n)
}
$('#splash').onclick=()=>{three=false;view()}
$('#model').onclick=()=>{three=true;view()}
$('#ferry').onclick=()=>{
 if(current!=='Smudge'||game)return
 dialog('film','Smudge · Last Ferry','<video aria-label="Smudge paints a koi on the bridge at dusk" controls playsinline src="models/last-ferry.mp4"></video>')
 const film=modal.querySelector('video')
 film.muted=!prefs.on
 film.volume=prefs.sfx/100
 film.play().catch(()=>{})
 cleanup=()=>{film.pause();film.removeAttribute('src');film.load()}
}
$('#replay').onclick=()=>showcase?.replay()
$('#brand').onclick=landing

let spot=0
try{spot=Math.max(0,featured.indexOf(localStorage.nomenSpot))}catch{}
function spotlight(i){
 spot=i
 const n=featured[i]
 $('#landing').style.setProperty('--splash','url("art/hero/'+n+'.webp")')
 $('#feature h3').textContent=n
 $('#feature button').setAttribute('aria-label','Preview '+n)
 $('#spotbar').innerHTML=featured.map((hero,k)=>`<button data-spot="${k}" aria-label="Feature ${hero}" aria-pressed="${k===i}"><img alt="" src="art/thumb/${hero}.webp"></button>`).join('')
 try{localStorage.nomenSpot=n}catch{}
}
spotlight(spot)
$('#spotbar').onclick=e=>{const el=e.target.closest('[data-spot]');if(el)spotlight(+el.dataset.spot)}
$('#feature button').onclick=$('#playNow').onclick=()=>{three=true;preview(featured[spot])}
$('#expand').onclick=()=>gallery('New')
function design(i){
 let n=additions[i]
 dialog('design',n,`<div class="artboard"><img src="${plate(n)}" alt="${n} concept art"></div><div class="artlabel"><small>${family(i)} · Concept art</small><h3>${titles[i]}</h3></div>`,true,'<button class="secondary" id="prevPlate">‹ Prev</button><button id="backPlate">All designs</button><button class="secondary" id="nextPlate">Next ›</button>')
 $('#prevPlate').onclick=()=>design((i+31)%32)
 $('#nextPlate').onclick=()=>design((i+1)%32)
 $('#backPlate').onclick=()=>gallery('New')
}
$('#learn').onclick=()=>guide()
$('#lineup').onwheel=e=>{if(e.deltaY)$('#lineup').scrollLeft+=e.deltaY}
$('#lineup').onclick=e=>{let n=e.target.closest('[data-pick]')?.dataset.pick;if(n)choose(n)}
function gallery(role='All'){
 const fresh=role==='New'
 const cards=fresh?additions.map((n,i)=>`<button data-art="${i}"><img src="${plate(n)}" loading="lazy" alt=""><span>${n}</span></button>`):Object.values(BOOK).filter(b=>role==='All'||b.role===role).map(b=>`<button data-hero="${b.name}"><img src="${plate(b.name)}" loading="lazy" alt=""><span>${icon(b.role)}${b.name}</span></button>`)
 dialog('gallery',fresh?'Concept art':'Heroes',`<div class="tabs">${['All','New','Top','Jungle','Mid','Carry','Support'].map(r=>`<button class="${r===role?'active':''}" data-role="${r}">${roleNames[r]||(r==='New'?'32 designs':'31 playable')}</button>`).join('')}</div><div class="cards">${cards.join('')}</div>`)
 all('[data-role]').forEach(el=>el.onclick=()=>gallery(el.dataset.role))
 all('[data-hero]').forEach(el=>el.onclick=()=>{close();preview(el.dataset.hero)})
 all('[data-art]').forEach(el=>el.onclick=()=>design(+el.dataset.art))
}
function dossier(n,r){
 const b=BOOK[n],h=HEROES[n]
 dialog('dossier',n,`<div class="bio"><aside><div class="plate"><img src="${plate(n)}" alt="${n} concept art"></div><img src="art/ult/${b.i}.webp" alt="Ultimate"></aside><article>
 <small>${b.origin} · ${roleNames[b.role]} · Learn ${b.diff[0]}/5 · Master ${b.diff[1]}/5</small>
 <h3>${b.caption}</h3><p>${b.bio}</p>
 <h3>${b.tip}</h3><p>${b.learn} ${b.master}</p>
 ${['passive','q','e','r'].map((key,i)=>`<p><strong>${'PQER'[i]} &nbsp; ${h[key].name}</strong> &nbsp;${h[key].desc}</p>`).join('')}
 <p><strong>Counterplay &nbsp;</strong> ${b.counter}</p></article></div>`,false,`<button id="library" class="secondary">All heroes</button><button id="use" class="gold">Preview ${n}</button>`)
 $('#library').onclick=()=>gallery(r);$('#use').onclick=()=>{close();preview(n)}
}
function guide(key='Map'){
 const pages={
 Map:`<h3>Break the East Anchor</h3><p>Your blue base is in the southwest. Escort minions along top, mid or bottom. Destroy three red towers on one lane, then break the exposed enemy Anchor to win.</p><p>A lock means an earlier tower still stands. Towers resist damage without a hostile wave nearby. Spend gold on upgrades as you push.</p><h3>Quick match</h3><p>Play as one of five heroes. Four allies and five opponents fight independently. All three skills start unlocked. On your phone, rotate to landscape for a wider view.</p>`,
 Controls:`<h3>Phone and tablet</h3><p>Use the left stick to move. Hold the large sword button to attack. Tap skills for automatic aim or drag and release to aim. Drag to the cancel mark to stop.</p><h3>Keyboard and mouse</h3><p>Move with <strong>W A S D</strong> or click the ground. Click an enemy to follow and attack. Hold <strong>Space</strong> to keep attacking.</p><p>Tap <strong>Q E R</strong> for predictive aim. Hold and point to aim manually. Release to cast. Right-click to cancel.</p><p><strong>B</strong> recalls you. <strong>F</strong> accepts a tow or train ride. <strong>C</strong> opens the shop. <strong>Tab</strong> shows scores. <strong>Esc</strong> pauses.</p><p>Use <strong>V</strong> or the targeting button to cycle Smart, Heroes, Farm and Siege. Tap an enemy to lock on. Tap the ground to unlock. Tap the minimap to run there. Adjust the camera with the scroll wheel or in settings.</p>`,
 Objectives:`<h3>Glass Heron</h3><p>Defeat the Heron at the southeast river pool for a team shield. Dodge the warning before it pecks.</p><h3>Clock Junction</h3><p>Hold the central clock uncontested. Ride the train between mid and a side lane while the route is open.</p><h3>Rail Leviathan</h3><p>Hunt the locomotive dragon in the northwest. Dodge its charge, then defeat it to reinforce a lane.</p><h3>Jungle camps</h3><p>Look for the Timekeeper and Rimefox for temporary combat bonuses.</p>`}
 dialog('guide','Field guide',`<div class="tabs">${Object.keys(pages).map(n=>`<button class="${n===key?'active':''}" data-page="${n}">${n}</button>`).join('')}</div>
 <div class="guide"><img alt="Aster Central" src="art/map.webp"><article>${pages[key]}</article></div>`)
 all('[data-page]').forEach(el=>el.onclick=()=>guide(el.dataset.page))
}
function settings(){
 dialog('settings','Settings',`${[['music','Music'],['sfx','Sound effects'],['zoom','Camera distance']].map(([n,t])=>`<label>${t}<input type="range" data-set="${n}" min="${n==='zoom'?65:0}" max="${n==='zoom'?140:100}" value="${prefs[n]}"><output>${prefs[n]}%</output></label>`).join('')}
 <label>Graphics<select data-set="mode">${['Auto','High','Performance'].map(n=>`<option ${prefs.mode===n?'selected':''}>${n}</option>`).join('')}</select></label>
 ${[['on','Sound'],['shake','Camera shake'],['numbers','Combat numbers']].map(([n,t])=>`<label>${t}<input type="checkbox" data-set="${n}" ${prefs[n]?'checked':''}></label>`).join('')}`,true,'<button class="gold" id="save">Done</button>')
 all('[data-set]').forEach(el=>el.oninput=()=>{let k=el.dataset.set
   prefs[k]=el.type==='checkbox'?el.checked:k==='mode'?el.value:+el.value;if(el.nextElementSibling)el.nextElementSibling.value=el.value+'%'
   apply();setSound();game?.resize()
 })
 $('#save').onclick=()=>close()
}
function pause(){
 dialog('pause','Paused',`<div class="stack"><button class="gold" id="resume">Resume battle</button><button class="secondary" id="sco">Scoreboard</button><button class="secondary" id="ctrl">Controls</button><button class="secondary" id="opt">Settings</button><button class="secondary" id="quit">Leave match</button></div>`,true)
 $('#resume').onclick=()=>close();$('#sco').onclick=()=>game.score();$('#ctrl').onclick=()=>guide('Controls');$('#opt').onclick=settings
 $('#quit').onclick=()=>{dialog('leave','Leave match?',"<p>End the match and return to hero selection?</p>",true,'<button id="resume" class="secondary">Keep playing</button><button id="exit" class="gold">Leave match</button>');$('#resume').onclick=()=>close();$('#exit').onclick=leave}
}
function leave(){close(false);game?.dispose();game=null;$('#arena').hidden=true;$('#menu').hidden=false;if(!home)view()}
async function start(){
 if(busy||game)return;busy=true;clearStage();hide();unlock();sound('start')
 const load=$('#loading');load.hidden=false
 try{const {play}=await import('./play.js')
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   $('#arena').hidden=false
   game=await play(current,{dialog,close,pause,settings,guide,toast,leave,again:()=>{leave();start()},portrait})
   $('#menu').hidden=true
 }catch(e){console.error(e);leave();toast('Battlefield could not open. '+e.message)}
 finally{load.hidden=true;busy=false}
}
$('#gallery').onclick=$('#all').onclick=()=>gallery()
$('#guide').onclick=$('#mode').onclick=()=>guide()
$('#battle').onclick=landing
$('#gear').onclick=settings
$('#wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Full screen is unavailable in this view.')}}
if(!document.fullscreenEnabled)$('#wide').hidden=true
$('#volume').onclick=()=>{prefs.on=!prefs.on;apply();setSound()}
$('#enter').onclick=start
window.addEventListener('keydown',e=>{
 if(e.repeat||e.defaultPrevented)return
 if(e.code==='Escape'){if(page==='result')return;if(!modal.hidden)close();else if(game)pause();else if(!home)landing();else hide();return}
 if(!modal.hidden||busy||game)return
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();unlock();const names=[...featured,...Object.keys(BOOK).filter(n=>!featured.includes(n))];preview(names[(names.indexOf(current)+(e.code==='ArrowRight'?1:30))%31])}
 if(e.code==='Enter'&&e.target===document.body)home?preview(featured[spot]):start()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&modal.hidden)pause()})
for(let i=0;i<32;i++){const dot=document.createElement('i');dot.style.cssText='left:'+100*Math.random()+'%;--s:'+(6+13*Math.random())+'s;--d:-'+Math.random()*15+'s';$('#spark').append(dot)}
choose('Smudge',true)
