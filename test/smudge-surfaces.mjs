// Dump the final renderer stream, including turn inertia, blend frames and
// quantization. Pipe to Blender in a separate process to test actual surfaces.
import fs from 'node:fs'
import {createGame} from '../dist/js/game.js'
import {prepareSmudge} from '../dist/js/smudge.js'
import {battleActor} from '../dist/js/battleActor.js'

const bytes=fs.readFileSync(new URL('../dist/models/smudge-v11.bin', import.meta.url))
await prepareSmudge(async()=>new Response(bytes))
const m=JSON.parse(bytes.subarray(4,4+bytes.readUInt32LE()))
const u=createGame('Smudge').player
u.id=-1
const actor=battleActor(u), geometry=actor.root.getObjectByName('Smudge V11').geometry
const out=process.argv[2]
fs.mkdirSync(out,{recursive:true})
const poses=fs.openSync(out+'/stream','w')
let frames=0
const labels=[]
const count=Number(process.argv[3]||1)
const burst=process.argv.includes('--burst')
const sequence=burst
  ? [['idle',13],['q',14],['walk',12],['run',9],['attack',9],['run',9],['r',18],['idle',15],['e',9],['q',12],['idle',44],['attack',12],['walk',20],['idle',20]]
  : [['idle',100],['walk',34],['run',24],['attack',32],['idle',10]]
for(const [action,n] of sequence){
  for(let i=0;i<n;i++){
    u.anim=action
    u.animT=i/24;u.animLen=burst?0:32/24
    actor.root.rotation.y=burst?-2.9*Math.sin(frames*.4):1.62*Math.sin(frames*.17)
    actor.update(u,1/24,frames++/24)
    if(i%count)continue
    labels.push(action+' '+i)
    fs.writeSync(poses,geometry.attributes.position.array)
  }
}
fs.closeSync(poses)
fs.writeFileSync(out+'/tri',geometry.index.array)
fs.writeFileSync(out+'/meta',JSON.stringify({...m,labels}))
actor.dispose()
