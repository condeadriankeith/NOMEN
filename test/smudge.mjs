import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createGame} from '../dist/js/game.js'
import {prepareSmudge} from '../dist/js/smudge.js'
import {battleActor} from '../dist/js/battleActor.js'
import {raster} from '../dist/js/raster.js'

let reads=0
const load=async()=>{
  reads++
  return new Response(await readFile(new URL('../dist/models/smudge-v10.bin', import.meta.url)))
}
assert.deepEqual(await Promise.all([prepareSmudge(load),prepareSmudge(load)]),[true,true])
assert.equal(reads,1)
const hero=createGame('Smudge'), ally=createGame('April'), enemy=createGame('Fen')
for(const [world,team,bot] of [[hero,0,false],[ally,0,true],[enemy,1,true]]){
  const unit=world.heroes.find(u=>u.name==='Smudge')
  assert.equal(unit.team,team)
  assert.equal(unit.bot,bot)
  const actor=battleActor(unit)
  const mesh=actor.root.getObjectByName('Smudge V10')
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
