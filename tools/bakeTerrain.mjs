// Run with Node.js from a dev installation of @napi-rs/canvas, sharp and three. No dependencies are needed at runtime.
import {createRequire} from 'module'
import {createStage} from '../dist/js/stage.js'
import {createGame} from '../dist/js/game.js'
import {raster} from '../dist/js/raster.js'
import {Scene} from 'three'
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
let file=new URL('../dist/art/district.webp',import.meta.url).pathname
await sharp(a.toBuffer('image/png')).webp({quality:90}).toFile(file)
