import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {entrance} from '../dist/js/entrance.js'

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
const buttons=html.match(/id="switch">(.*?)<\/div>/)[1]
assert.deepEqual([...buttons.matchAll(/<button id="(\w+)"/g)].map(m=>m[1]),['splash','model'])
const events=new EventTarget()
globalThis.document=Object.assign(events,{
  hidden:false,
  createElement(tag){
    assert.equal(tag,'video')
    return {
      paused:true, setAttribute(){},removeAttribute(){},load(){},remove(){this.removed=true},
      play(){this.paused=false;return Promise.resolve()},
      pause(){this.paused=true}
    }
  }
})
const classes=new Set()
const host={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},append(v){this.video=v}}
const modal={hidden:true}, prefs={on:true,sfx:60}
for(const reduced of [false,true]){
  globalThis.matchMedia=()=>({matches:reduced})
  const stage=entrance(host,prefs,modal)
  const v=host.video
  assert.equal(v.paused,reduced)
  assert.equal(v.volume,.6)
  assert(v.playsInline && classes.has('river'))
  let options, settles=0, disposed=false
  stage.attach(o=>{options=o;return {settle(){settles++},dispose(){disposed=true}}})
  assert(options.suspended())
  stage.replay()
  assert(!v.paused && v.currentTime===0)
  v.currentTime=12
  v.onended()
  assert.equal(v.currentTime,8)
  modal.hidden=false
  stage.sync()
  assert(v.paused)
  modal.hidden=true
  stage.sync()
  assert(!v.paused)
  document.hidden=true
  events.dispatchEvent(new Event('visibilitychange'))
  assert(v.paused)
  document.hidden=false
  events.dispatchEvent(new Event('visibilitychange'))
  assert(!v.paused)
  options.interact()
  assert(!options.suspended() && v.paused && v.hidden && settles===1)
  stage.replay()
  assert(options.suspended() && !v.paused && !v.hidden && v.currentTime===0)
  v.onerror()
  assert(!options.suspended() && settles===2)
  stage.dispose()
  assert(disposed && v.removed && v.paused && !classes.has('river'))
}
console.log('PASS selection, replay, reduced motion, suspension, idle seek and fallback')

// An HTTP server without range requests still gets the closing idle.
const read=globalThis.fetch
try{
  let reads=0
  globalThis.matchMedia=()=>({matches:false})
  globalThis.fetch=async()=>{reads++;return new Response(new Uint8Array([1]))}
  const stage=entrance(host,prefs,modal)
  const v=host.video
  v.seekable={length:0}
  v.currentTime=7
  v.ontimeupdate()
  v.currentTime=12
  await v.onended()
  assert.match(v.src,/^blob:/)
  assert.equal(v.currentTime,8)
  await v.onended()
  assert.equal(reads,1)
  stage.replay()
  assert.equal(v.currentTime,0)
  stage.dispose()
  assert.equal(v.ontimeupdate,null)
  console.log('PASS non-seekable video idle fallback and replay')
}finally{globalThis.fetch=read}
