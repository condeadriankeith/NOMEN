import {createRequire} from "module"
import fs from "node:fs"
import {createActor} from "../elsefall/dist/js/costtest.mjs"
import {raster} from "../elsefall/dist/js/raster.js"
import {BOOK} from "../elsefall/dist/js/codex.js"
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const names=Object.keys(BOOK).sort((a,b)=>BOOK[a].i-BOOK[b].i)
const from=+process.argv[2]||0,to=+process.argv[3]||31,d=+process.argv[4]||240,yaw=+process.argv[5]||-.21,cols=+process.argv[6]||Math.min(to-from,6),w=d,h=d*1.2|0
const img=createCanvas(w*cols,h*Math.ceil((to-from)/cols)),ctx=img.getContext('2d')
ctx.fillStyle='#485b76';ctx.fillRect(0,0,img.width,img.height)
let time=0
for(let i=from;i<to;i++){
 let t=performance.now()
 const a=createActor({kind:'hero',name:names[i]})
 let max=0,min=100,tri=0
 time+=performance.now()-t
 a.root.updateWorldMatrix(true,true)
 a.root.traverse(o=>{
 if(!o.geometry || o.name==='shadow')return
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld)
 g.computeBoundingBox();max=Math.max(max,g.boundingBox.max.y);min=Math.min(min,g.boundingBox.min.y)
 tri+=g.index?.count/3
 })
 console.log(i,names[i],tri,min.toFixed(2),max.toFixed(2))
 let canvas=createCanvas(w,h)
 raster(a.root,{width:w,height:h,focus:(min+max)/2,scale:h*.89/(max-min),tilt:.06,yaw,outline:0,canvas})
 const x=(i-from)%cols*w,y=Math.floor((i-from)/cols)*h
 ctx.drawImage(canvas,x,y)
 ctx.fillStyle='white';ctx.font='bold 12px sans-serif';ctx.fillText(names[i],x+6,y+h-12)
}
fs.writeFileSync('tmp/ct'+from+'.jpg',img.toBuffer('image/jpeg',94))
console.log('Total',time)
