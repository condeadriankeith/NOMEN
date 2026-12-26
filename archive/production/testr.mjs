import {createRequire} from 'module'
import {createActor} from './elsefall/dist/js/actors.js'
import {createGame} from './elsefall/dist/js/game.js'
import {raster} from './elsefall/dist/js/raster.js'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {createCanvas}=require('@napi-rs/canvas')
globalThis.document={createElement(){return createCanvas(2,2)}}
const w=createGame(),u=w.player,a=createActor(u)
const canvas=createCanvas(2,2)
for(let size of [176,360,540]){
 let t=performance.now()
 for(let i=0;i<60;i++){
 a.update(u,.015,.015*i)
 raster(a.root,{canvas,size,scale:size/18,yaw:.27})
 }
 console.log(size,(performance.now()-t)/60)
}
fs.writeFileSync('/tmp/test.png',canvas.toBuffer('image/png'))
