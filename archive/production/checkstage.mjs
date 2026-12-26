import {createRequire} from 'module'
import {createFlat} from './elsefall/dist/js/flat.js'
import {createStage} from './elsefall/dist/js/stage.js'
import {createGame,HEROES} from './elsefall/dist/js/game.js'
import * as T from './elsefall/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const {createCanvas,Image}=require('@napi-rs/canvas')
globalThis.document={createElement(){return createCanvas(2,2)}}
globalThis.Image=Image
process.chdir('elsefall/dist')
const w=createGame(),canvas=createCanvas(640,320),contact=createCanvas(6*198,6*170),c=contact.getContext('2d')
let scene=new T.Scene(),stage=createStage(scene,w)
let g=0
scene.traverse(o=>{
 if(!o.geometry)return
 for(let v of o.geometry.attributes.position.array)if(!Number.isFinite(v))throw Error('non-finite vertex')
 const s={...T.ShaderLib.basic,uniforms:{}}
 o.material.onBeforeCompile(s)
 if(s.fragmentShader.includes('${'))throw Error('unresolved string')
 g+=o.geometry.attributes.position.count
})
console.log('vertices',g)
stage.update(.016,2,w)
stage.dispose()
let flat=await createFlat(canvas,w),j=0
for(let hero of Object.keys(HEROES)){
 const a=createGame(hero),p=a.player
 const team={...p,id:91203+j,dx:-.45,dz:1}
 const copy={...a,units:[team],player:team}
 flat.draw(copy,.03,p.x,p.z-4,11)
 c.drawImage(canvas,221,74,198,170,j%6*198,Math.floor(j/6)*170,198,170)
 j++
}
for(let unit of w.units.filter(q=>q.kind==='boss'||q.name==='Timekeeper'||q.name==='Rimefox')){
 if(j>35)break
 unit.hidden=unit.dead=false
 flat.draw(w,.03,unit.x,unit.z-4,8)
 c.drawImage(canvas,221,74,198,170,j%6*198,Math.floor(j/6)*170,198,170)
 j++
}
fs.writeFileSync('/tmp/mapQA.png',contact.toBuffer('image/png'))
flat.dispose()
