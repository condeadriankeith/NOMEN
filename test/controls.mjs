import {HEROES,createGame} from '../dist/js/game.js'
import {profile,predict,autoAttack,smartAim} from '../dist/js/game-aim.js'
import assert from 'node:assert/strict'
let casts=0
for(const name of Object.keys(HEROES)){
 const w=createGame(name),p=w.player
 for(let frame=0;frame<180;frame++){
   const k='qqer'[Math.floor(frame/17)%4]
   const a=smartAim(w,p,k)
   assert(Number.isFinite(a.t.x+a.t.z),name+' '+k)
   assert(profile(p,k,w).radius>0)
   w.step(.033,{atk:true,[k]:frame%17===0})
   for(const e of w.events)if(e.source===p&&e.type==='cast'&&e.key!=='attack')casts++
   w.events.length=0
   assert(Number.isFinite(p.x+p.z+p.hp))
 }
}
console.log(Object.keys(HEROES).length,'hero runs passed,',casts,'player skill casts')
const w=createGame('April'),p=w.player,enemies=w.units.filter(t=>t.team===1)
for(const t of w.units)if(t.team!==0)Object.assign(t,{x:550,z:50})
const [a,b]=enemies.filter(t=>t.kind==='hero'),m=enemies.find(t=>t.kind==='minion')
const place=(t,x)=>Object.assign(t,{x:p.x+x,z:p.z,hidden:false})
place(a,22);place(b,24);place(m,10)
b.hp=80
assert.equal(autoAttack(w,p).id,b.id)
p.mode='Farm';assert.equal(autoAttack(w,p).id,m.id)
p.mode='Heroes';p.focus=a;assert.equal(autoAttack(w,p).id,a.id)
a.hidden=true;assert.equal(autoAttack(w,p).id,b.id)
assert.equal(smartAim(w,p,'q').target.id,b.id)
const q=predict({x:0,z:0},{x:100,z:100,vx:10,vz:0},{speed:200,delay:0})
assert(q.x>107&&q.x<108)
const d=createGame('Ducky'),friend=d.heroes[3]
friend.hp=40;Object.assign(friend,{x:d.player.x+5,z:d.player.z})
assert.equal(smartAim(d,d.player,'q').target.id,friend.id)
const e=createGame('April')
e.step(.03,{q:true});e.step(.03,{e:true});e.step(.19,{})
assert(e.player.open&&e.player.cd.q===0,'buffer chain')
console.log('Priority, lock, visibility, lead, ally shield and input buffering passed')
