import {createRequire} from 'module'
import {createStage} from './elsefall/dist/js/stage.js'
import {createGame} from './elsefall/dist/js/game.js'
import {raster} from './elsefall/dist/js/raster.js'
import {Scene} from './elsefall/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp')
globalThis.document={createElement(){return createCanvas(2,2)}}
const w=createGame(),scene=new Scene(),stage=createStage(scene,w,{resolution:4096})
const W=4096,T=55*Math.PI/180,H=Math.round(W*Math.sin(T)),a=createCanvas(W,H),g=a.getContext('2d')
g.drawImage(stage.root.children[0].material.map.image,0,0,W,H)
console.time('render')
let tex=raster(stage.root,{size:W,height:H,scale:W/600,x:300,z:300,focus:0,tilt:T,outline:0,filter:o=>o.name.startsWith('District')})
g.drawImage(tex,0,0)
console.timeEnd('render')
let file='./elsefall/dist/art/district.webp'
await sharp(a.toBuffer('image/png')).webp({quality:90}).toFile(file)
for(const [x,z] of [[61,108],[300,300],[185,312],[61,540]])await sharp(file).extract({left:Math.floor(Math.max(0,x*W/600-460)),top:Math.floor(Math.min(H-608,z*H/600-304)),width:920,height:608}).png().toFile('/tmp/stage'+x+'_'+z+'.png')
