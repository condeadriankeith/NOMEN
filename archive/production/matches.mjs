import {createGame,HEROES} from '/workspace/sites/elsefall/dist/js/game.js';
for(let i=0;i<7;i++){
const name=['Smudge','April','Vitra','Tess','Toll','Slice','Paige'][i], w=createGame(name,{autoplay:i!==5,seed:i+3});let t=0;
for(;t<520*25&&!Number.isInteger(w.winner);t++){
  w.step(.04,{});
  if(t%300===0)w.events.length=0;
}
console.log('result',name,i,w.winner,t/25,w.kills,w.units.length,w.structures.filter(t=>t.dead).length);
}
