import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createGame} from '../dist/js/game.js'
import {prepareSmudge} from '../dist/js/smudge.js'
import {battleActor} from '../dist/js/battleActor.js'
import {raster} from '../dist/js/raster.js'

let reads=0
const load=async()=>{
  reads++
  return new Response(await readFile(new URL('../dist/models/smudge-v11.bin', import.meta.url)))
}
assert.deepEqual(await Promise.all([prepareSmudge(load),prepareSmudge(load)]),[true,true])
assert.equal(reads,1)
const hero=createGame('Smudge'), ally=createGame('April'), enemy=createGame('Fen')
for(const [world,team,bot] of [[hero,0,false],[ally,0,true],[enemy,1,true]]){
  const unit=world.heroes.find(u=>u.name==='Smudge')
  assert.equal(unit.team,team)
  assert.equal(unit.bot,bot)
  const actor=battleActor(unit)
  const mesh=actor.root.getObjectByName('Smudge V11')
  assert(mesh)
  const clips=new Set(),skills=new Set()
  for(let i=0;i<360;i++){
    const input=bot?{}:{mx:i<36?1:0,throttle:i<12?.4:1,q:i===48,e:i===72,r:i===98,atk:i>150}
    world.step(1/30,input)
    actor.update(unit,1/30,world.time)
    clips.add(actor.root.userData.clip);skills.add(unit.anim)
    if(i%12===0){
      const p=mesh.geometry.attributes.position.array
      for(let j=0;j<p.length;j++)assert(Math.abs(p[j])<24)
    }
  }
  assert(clips.has('Run')&&clips.has('Attack'))
  if(!bot){
    assert(clips.has('Walk')&&clips.has('Idle'))
    for(const key of ['q','e','r'])assert(skills.has(key),key)
  }
  let pixels=0
  const canvas={getContext:()=>({
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:img=>pixels=img.data.filter((v,i)=>i%4===3&&v).length
  })}
  raster(actor.root,{size:200,scale:8,focus:6,tilt:.96,canvas})
  assert(pixels>200)
  console.log(bot?'AI':'Player',team,[...clips],[...skills],pixels)
  actor.dispose()
}

// Identical time and pose, different turn histories. Check visible deformation
// without relying on an object's root transform to create apparent motion.
const bytes=await readFile(new URL('../dist/models/smudge-v11.bin',import.meta.url))
const {regions,checks}=JSON.parse(bytes.subarray(4,4+bytes.readUInt32LE()))
const player=createGame('Smudge').player
player.id=-1
const [a,b]=[battleActor(player),battleActor(player)]
const positions=actor=>actor.root.getObjectByName('Smudge V11').geometry.attributes.position.array
function difference(ranges){
  const p=positions(a),q=positions(b)
  let largest=0
  for(const [lo,hi] of ranges)for(let i=lo*3;i<hi*3;i++)largest=Math.max(largest,Math.abs(p[i]-q[i]))
  return largest
}
for(let i=0;i<15;i++){
  a.root.rotation.y=i*.065
  for(const actor of [a,b])actor.update(player,1/60,i/60)
}
for(const key of ['coat','brush','thread','ties'])assert(difference(regions[key])>.04,key)
assert.equal(difference(checks.Lacquered),0)
assert.equal(difference(checks['ArmL.Cloth']),0)
for(let i=15;i<85;i++)for(const actor of [a,b])actor.update(player,1/60,i/60)
for(const key of ['coat','brush','thread','ties'])assert(difference(regions[key])<.005,key)
assert(difference([[0,positions(a).length/3]])>.018,'gaze varies after inertia settles')
a.dispose();b.dispose()
console.log('PASS turn reaction, damping, shoulder and handle anchors, camera gaze')
