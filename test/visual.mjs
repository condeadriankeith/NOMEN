import {createRequire} from 'module'
import fs from 'node:fs'
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
Object.assign(globalThis,{Path2D,Audio:class{},devicePixelRatio:1,document:{addEventListener(){},createElement(){return createCanvas(1,1)}}})
const {effects}=await import('../dist/js/effects.js'),{BOOK}=await import('../dist/js/codex.js'),{createGame}=await import('../dist/js/game.js')
let w=230,h=156,d=createCanvas(w*6,h*6),g=d.getContext('2d')
g.fillStyle='#234555';g.fillRect(0,0,d.width,d.height)
let counts={}
for(let name of Object.keys(BOOK)){
 let i=BOOK[name].i,c=createCanvas(w,h),game=createGame(name),p=game.player,cam={x:p.x,z:p.z,width:w,height:h,scale:3.25}
 const fx=effects(c,game,cam);fx.resize()
 for(let f=0;f<65;f++){
  game.step(.033,{q:f===0,e:f===16,r:f===32})
  for(let e of game.events){if(e.source===p&&e.type==='cast')counts[e.key]=(counts[e.key]||0)+1;fx.event(e)}
  game.events.length=0;cam.x=p.x;cam.z=p.z;fx.frame(.033)
  if(f===38){let x=i%6*w,y=Math.floor(i/6)*h;g.drawImage(c,x,y);g.fillStyle='#ffdfae';g.font='bold 13px sans-serif';g.fillText(name,x+12,y+h-5)}
 }
}
console.log(counts)
fs.writeFileSync('/tmp/combat.png',d.toBuffer('image/png'))
