import {BOOK} from '../dist/js/codex.js'
import {createActor} from '../dist/js/actors.js'
import fs from 'node:fs'
let data=[]
for (let [name,v] of Object.entries(BOOK)){
 const a=createActor({kind:'hero',name})
 const meshes=[]
 a.root.rotation.y=Number(process.env.ANGLE||-.17)
 a.root.updateMatrixWorld()
 a.root.traverse(o=>{
  if(!o.isMesh || o.name==='shadow')return
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  const arr=name=>Array.from(g.attributes[name].array,x=>Math.round(x*10000)/10000)
  meshes.push([o.parent.name,arr('position'),arr('color'),Array.from(g.index.array)])
 })
 data.push([name,meshes])
}
fs.writeFileSync('../statues.json',JSON.stringify(data))
