import {createGame,HEROES} from '/workspace/sites/elsefall/dist/js/game.js';
import assert from 'node:assert/strict';
assert.equal(Object.keys(HEROES).length,31);
for(const h of Object.keys(HEROES)){
  const w=createGame(h), u=w.player;
  let actions=new Set();
  assert.equal(w.heroes.length,10);assert.equal(w.structures.length,20);
  for(let i=0;i<730;i++){
    const tar=w.units.filter(x=>!x.dead&&x.team!==0&&!x.locked).sort((a,b)=>Math.hypot(u.x-a.x,u.z-a.z)-Math.hypot(u.x-b.x,u.z-b.z))[0];
    let controls={q:i%50===1,e:i%50===26,r:i%50===39,atk:i%2===0,tx:tar.x,tz:tar.z,mx:i%200<30?.7:0,mz:i%200<30?-.7:0};
    w.step(.04,controls);
    if(i%10===0){
      for(const x of [...w.units,...w.zones,...w.projectiles]){
        assert(Number.isFinite(x.x+x.z+x.r),h+' object '+x.kind);
        if(x.hp!==undefined)assert(Number.isFinite(x.hp)&&x.hp>=0&&x.hp<=x.maxHp+.01,h+' unit '+x.name);
      }
    }
    for(const e of w.events)if(e.type==='cast'&&e.source===u)actions.add(e.key);
    w.events.length=0
  }
  console.log(h,w.time.toFixed(1),u.status,u.kills,u.deaths,Array.from(actions).join(' '));
}
