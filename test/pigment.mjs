import {strict as assert} from 'node:assert'
import {createGame} from '../dist/js/game.js'
import {inkMesh,strokes,isInk} from '../dist/js/pigment.js'

const w=createGame('Smudge'),fx=inkMesh(),g=fx.mesh.geometry,seen=new Set()
let max=0,koi=false
for(let i=0;i<204;i++){
  w.step(1/60,{q:i===0,e:i===42,r:i===86})
  for(const z of w.zones)if(isInk(z))seen.add(z.kind)
  let vertices=0
  strokes(w,(count,tint,fn)=>{
    vertices+=8*(count+1)
    if(tint===4)koi=true
    for(let j=0;j<=count;j++)assert(fn(j/count).every(Number.isFinite))
  })
  fx.update(w)
  const n=g.drawRange.count
  max=Math.max(max,n)
  assert.equal(fx.mesh.visible,n>0)
  assert(vertices<=g.attributes.position.count)
  assert(g.index.array.subarray(0,n).every(x=>x<vertices))
  for(const a of Object.values(g.attributes))assert(a.array.subarray(0,vertices*a.itemSize).every(Number.isFinite))
}
assert.deepEqual([...seen],['paint','skate','roll'])
assert(koi)
fx.update({time:0,zones:[],projectiles:[]})
assert(!fx.mesh.visible)
console.log('PASS',...seen,'peak triangle count',max/3)
fx.dispose()
let wakes=0
strokes({time:1,zones:[],heroes:[{...w.player,moving:true,boostTime:.18,dead:false,hidden:false}],projectiles:[]},
  (n,k,fn)=>{assert(fn(.5)[3]>0);wakes++})
assert.equal(wakes,2)
