import {createRequire} from 'module'
import {createFlat} from './elsefall/dist/js/flat.js'
import {createGame} from './elsefall/dist/js/game.js'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {createCanvas,Image}=require('@napi-rs/canvas')
globalThis.document={createElement(){return createCanvas(2,2)}}
globalThis.Image=Image
process.chdir('elsefall/dist')
const w=createGame(),canvas=createCanvas(1140,678)
console.time('start');let flat=await createFlat(canvas,w);console.timeEnd('start')
for(let p of [w.player,{x:300,z:300},{x:56,z:530},{x:173,z:180},{x:135,z:370}]){
 if(p.x===173)w.units.find(q=>q.x===173).dead=w.units.find(q=>q.x===173).hidden=false
 let t=performance.now()
 for(let i=0;i<12;i++)flat.draw(w,1/60,p.x,p.z,7)
 console.log(p.x,(performance.now()-t)/12)
 fs.writeFileSync('/tmp/battle'+Math.round(p.x)+'.png',canvas.toBuffer('image/png'))
}
flat.dispose()
