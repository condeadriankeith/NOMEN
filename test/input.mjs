// Exercise input callbacks in a lightweight DOM double without a GPU.
import assert from 'node:assert/strict'
const handlers=new Map()
const mock=()=>new Proxy(()=>mock(),{get(_,key){if(key==='globalAlpha')return 1;if(key==='createImageData')return (width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)});return mock()}})
function el(name){
 const callbacks={}
 handlers.set(name,callbacks)
 return {
  parentElement:{addEventListener(){}},style:{},dataset:{},classList:mock(),getContext:k=>k==='webgl2'?null:mock(),getBoundingClientRect:()=>({left:0,top:0,x:0,y:0,width:100,height:100}),setPointerCapture(){},replaceWith(){},cloneNode(){return this},addEventListener(k,fn){callbacks[k]=fn}
 }
}
globalThis.window=el('win');globalThis.innerWidth=820;globalThis.innerHeight=390;globalThis.devicePixelRatio=1
const elements={}
globalThis.document={addEventListener(){},createElement:()=>el('temp'),querySelector:q=>elements[q]??=el(q)}
globalThis.Audio=class{}
globalThis.Image=class{async decode(){}}
globalThis.Path2D=class{}
globalThis.cancelAnimationFrame=()=>{}
globalThis.requestAnimationFrame=fn=>{tick=fn}
let tick,time=performance.now()
const draw=()=>tick(time+=48)
const {readFile}=await import('node:fs/promises')
const {prepareSmudge}=await import('../dist/js/smudge.js')
assert(await prepareSmudge(async()=>new Response(await readFile(new URL('../dist/models/smudge-v11.bin',import.meta.url)))))
const {play}=await import('../dist/js/play.js')
const game=await play('April',{portrait:()=>''})
const key=(k)=>handlers.get('win').keydown({key:k,preventDefault(){}})
const btn=(q,k='pointerdown',x=100,y=100)=>handlers.get(q)[k]({pointerId:q,clientX:x,clientY:y})
key('v');assert.equal(elements['#priority'].textContent,'Heroes')
key('q');draw();handlers.get('win').keyup({key:'q'});draw();draw();draw()
assert(+elements['#controls .q'].dataset.cd>0)
btn('#stick');btn('#attack');btn('#controls .e');draw();btn('#controls .e','pointermove',170);draw();btn('#controls .e','pointerup',170);draw();draw();draw()
assert(+elements['#controls .e'].dataset.cd>0)
btn('#controls .r');draw();btn('#controls .r','pointerup',50,50);draw();draw();draw()
assert.equal(+elements['#controls .r'].dataset.cd,0)
btn('#attack','pointerup');btn('#stick','pointerup');game.pause(true);game.dispose()
console.log('Keyboard taps, priority cycle, concurrent stick + attack + drag, cancellation and disposal passed')
