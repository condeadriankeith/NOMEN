import {createGame} from '/workspace/sites/elsefall/dist/js/game.js';
const w=createGame(process.argv[2]||'Smudge',{autoplay:true,seed:+process.argv[3]||5});let t=0;
for(;t<450*25&&!Number.isInteger(w.winner);t++){
  w.step(.04,{});
  if(t%1500===0){
    console.log(t/25,'s',w.structures.map(t=>Math.floor(t.hp/t.maxHp*100)),w.heroes.map(h=>[h.name,Math.round(h.x),Math.round(h.z),h.hp>0?'alive':'dead',h.dest&&[Math.round(h.dest.x),Math.round(h.dest.z)]]),w.kills)
  }
  w.events.length=0
}
console.log(t/25,w.winner,w.units.filter(u=>u.kind==='minion'&&u.age>35).map(u=>[u.team,u.name,u.lane,Math.round(u.x),Math.round(u.z),Math.round(u.age),u.target&&u.target.name]));
