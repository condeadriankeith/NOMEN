import {createRequire} from 'module'
import fs from 'node:fs'
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
Object.assign(globalThis,{Path2D,Audio:class{},document:{addEventListener(){},createElement(){return createCanvas(1,1)}}})
const {performanceStage}=await import('./dist/js/viewer.js'),{BOOK}=await import('./dist/js/codex.js')
const w=210,h=232,d=createCanvas(w*6,h*6),g=d.getContext('2d')
g.fillStyle='#163252';g.fillRect(0,0,d.width,d.height)
for(let name of Object.keys(BOOK)){
 let stage=performanceStage(name),i=BOOK[name].i,c=createCanvas(w,h)
 for(let t of [0,.7,1.51,1.1,7.05])stage.paint(c.getContext('2d'),w,h,t,-.24,5)
 let x=(i%6)*w,y=Math.floor(i/6)*h;g.drawImage(c,x,y);g.fillStyle='#ffdfae';g.font='bold 15px sans-serif';g.fillText(name,x+12,y+h-5)
 stage.dispose()
}
fs.writeFileSync('/tmp/pose7.05.png',d.toBuffer('image/png'))
