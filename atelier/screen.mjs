import {createRequire} from 'module'
import fs from 'node:fs'
import {Box3} from 'three'
import {BOOK} from '../dist/js/codex.js'
import {createActor} from '../dist/js/actors.js'
import {raster} from '../dist/js/raster.js'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const e=process.env
const names=e.CHARS?e.CHARS.split(','):Object.keys(BOOK)
const W=+e.W||256,H=+e.H||368,N=+e.N||8
const sheet=createCanvas(W*N,H*Math.ceil(names.length/N)),c=sheet.getContext('2d')
c.fillStyle='#293447';c.fillRect(0,0,sheet.width,sheet.height)
let t=0
for(const [i,name] of names.entries()){
 const u={name,kind:'hero',anim:e.ACT||'idle',moving:false,animT:+e.T||0}
 const a=createActor(u,e.LOD)
 if(e.T)a.update(u,.04,+e.T)
 const bounds=new Box3().setFromObject(a.root,true)
 let count=0
 a.root.traverse(o=>{if(o.isMesh)count+=o.geometry.index.count/3})
 const v=createCanvas(W,H),scale=e.S?+e.S:H/Math.max(15.3,bounds.max.y+2,(bounds.max.x-bounds.min.x+2)*H/W)
 const focus=+e.F||bounds.max.y*.49,ox=(i%N)*W,oy=(i/N|0)*H
 const start=performance.now()
 raster(a.root,{canvas:v,width:W,height:H,focus,scale,tilt:+e.TILT||.082,yaw:+e.YAW||-.198,outline:1})
 t+=performance.now()-start
 c.drawImage(v,ox,oy)
 c.fillStyle='#ffd68e';c.font='13px sans-serif';c.fillText(name,ox+6,oy+H-6)
 console.log(name,count,bounds.min.y.toFixed(1),bounds.max.y.toFixed(1),bounds.max.x.toFixed(1),bounds.min.x.toFixed(1))
}
console.log(t/names.length,'ms/model')
fs.writeFileSync(e.OUT||'/tmp/characters.png',sheet.toBuffer('image/png'))
