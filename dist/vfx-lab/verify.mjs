import * as T from '../lib/three.module.min.js'
import {HEROES} from '../js/game-data.js'
import {direction} from './direction.js'
import {instrument} from './forms.js'
import assert from 'node:assert/strict'
const scene=new T.Scene()
assert.deepEqual(Object.keys(HEROES).sort(),Object.keys(direction).sort())
for(const [hero,h] of Object.entries(HEROES)){
 const fx=instrument(scene,direction[hero][1],h.color)
 for(let i=0;i<=48;i++){
  fx.paint(i/48);fx.root.updateMatrixWorld()
  let count=0
  fx.root.traverseVisible(o=>{
   if(!o.isMesh)return
   count++
   assert(o.matrixWorld.elements.every(Number.isFinite),hero)
   for(let a of ['position','normal'])assert(o.geometry.attributes[a].array.every(Number.isFinite),hero)
  })
  assert(count>0,hero)
 }
 fx.dispose();assert.equal(scene.children.length,0)
}
console.log('PASS',Object.keys(HEROES).length,'signatures at 49 phases')
