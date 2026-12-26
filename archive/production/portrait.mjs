import {BOOK} from './elsefall/dist/js/codex.js'
import {createActor} from './elsefall/dist/js/actors.js'
import {raster} from './elsefall/dist/js/raster.js'
import fs from 'node:fs'
const size=190,out=Buffer.alloc(size*size*32*4)
let i=0
for (let name of Object.keys(BOOK)){
 const actor=createActor({kind:'hero',name})
 const ctx={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:({data})=>{for(let k=0;k<size;k++)Buffer.from(data.buffer).copy(out,((k+size*(i>>3))*8+i%8)*size*4,k*size*4,(k+1)*size*4)}}
 const canvas={getContext:()=>ctx}
 raster(actor.root,{size,scale:38,focus:10.33,yaw:-.18,tilt:.09,canvas})
 i++
}
fs.writeFileSync('../portrait.rgba',out)
