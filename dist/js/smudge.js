// Smudge V10. The GPU and software renderers consume identical deformed vertices.
import {Group, Mesh, MeshLambertMaterial, BufferGeometry, BufferAttribute, DoubleSide, DynamicDrawUsage} from 'three'

let model, pending
const url = new URL('../models/smudge-v10.bin', import.meta.url)
export async function prepareSmudge(read = () => fetch(url)) {
  if (model) return true
  if (!pending) pending = (async () => {
    try {
      const res = await read()
      if (!res.ok) throw Error('HTTP ' + res.status)
      model = decode(await res.arrayBuffer())
      return true
    } catch (e) {
      console.warn('Using the procedural painter until V10 is available', e)
      return false
    }
  })()
  const ok = await pending
  if (!ok) pending = null
  return ok
}

function decode(buf) {
  const length = new DataView(buf).getUint32(0, true)
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, length)))
  let offset = 4 + length
  function take(type, size, scale) {
    offset += offset % 2
    const data = new type(buf, offset, size)
    offset += data.byteLength
    return scale ? Float32Array.from(data, x => x / scale) : data
  }
  const {vertices:n, morphs, signals, bones, clips} = h
  const count = Object.values(clips).reduce((sum, [,len]) => sum+len, 0)
  const data = {
    ...h, bind:take(Int16Array, n*3, 12000), normals:take(Int8Array, n*3, 127),
    color:Float32Array.from(take(Uint8Array,n*3), c => (c/255)**2),
    joints:take(Uint8Array,n*4), weights:take(Uint8Array,n*4,255),
    triangles:take(Uint16Array,h.indices), targets:take(Uint16Array,2*morphs),
    deltas:take(Int16Array,3*morphs,220000),
    poses:take(Int16Array,count*bones*12,6000), values:take(Int16Array,count*signals,12000)
  }
  if (offset!==buf.byteLength || h.version!==10 || count!==176) throw Error('Invalid Smudge asset')
  return data
}

function sample(out, src, a, b, weight, from, fade) {
  a *= out.length
  b *= out.length
  for(let i=0;i<out.length;i++){
    const p = src[a+i] + weight*(src[b+i]-src[a+i])
    out[i] = p + fade*(from[i]-p)
  }
}

// Linear skinning in Blender space. Apply facial correctives before the rig,
// then convert Z-up to the game's +Z facing convention, keeping the feet at y=0.
function deform(m, mats, face, xyz, positions, normals) {
  xyz.set(m.bind)
  for(let i=0;i<m.morphs;i++){
    const j=m.targets[2*i]*3, v=face[m.targets[2*i+1]]
    xyz[j]+=v*m.deltas[3*i]
    xyz[j+1]+=v*m.deltas[3*i+1]
    xyz[j+2]+=v*m.deltas[3*i+2]
  }
  for(let i=0,j=0;i<xyz.length;i+=3,j+=4){
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2]
    const u=m.normals[i],v=m.normals[i+1],w=m.normals[i+2]
    let px=0,py=0,pz=0,nx=0,ny=0,nz=0
    for(let k=j;k<j+4;k++){
      const f=m.weights[k]
      if (!f) break
      const a=m.joints[k]*12
      px+=f*(x*mats[a]+y*mats[a+1]+z*mats[a+2]+mats[a+3])
      py+=f*(x*mats[a+4]+y*mats[a+5]+z*mats[a+6]+mats[a+7])
      pz+=f*(x*mats[a+8]+y*mats[a+9]+z*mats[a+10]+mats[a+11])
      nx+=f*(u*mats[a]+v*mats[a+1]+w*mats[a+2])
      ny+=f*(u*mats[a+4]+v*mats[a+5]+w*mats[a+6])
      nz+=f*(u*mats[a+8]+v*mats[a+9]+w*mats[a+10])
    }
    positions[i]=px*7.25; positions[i+1]=pz*7.25; positions[i+2]=-py*7.25
    normals[i]=nx; normals[i+1]=nz; normals[i+2]=-ny
  }
}

const palette=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
const clamp=x=>Math.max(0,Math.min(1,x))
export function smudgeActor(unit, shadow) {
  if(!model)return null
  const m=model, root=new Group(), geometry=new BufferGeometry()
  const mesh=new Mesh(geometry,palette), head=new Group()
  mesh.frustumCulled=false
  head.name='head'
  mesh.name='Smudge V10'
  root.add(mesh,head,shadow)
  const pos=new Float32Array(m.bind.length), norm=new Float32Array(pos.length), xyz=new Float32Array(pos.length)
  geometry.setIndex(new BufferAttribute(m.triangles,1))
  geometry.setAttribute('color',new BufferAttribute(m.color,3))
  geometry.setAttribute('position',new BufferAttribute(pos,3).setUsage(DynamicDrawUsage))
  geometry.setAttribute('normal',new BufferAttribute(norm,3).setUsage(DynamicDrawUsage))
  const mats=new Float32Array(m.bones*12), face=new Float32Array(m.signals)
  const previous=mats.slice(), expressions=face.slice()
  let cadence=1, last='',fade=0,phase=0,lastX=unit.x,lastZ=unit.z,lastTime
  function update(u,dt,time) {
    const t=Math.max(0,u.animT||0), a=u.anim, preview=u.id<0
    const speed=dt>0 ? Math.hypot(u.x-lastX,u.z-lastZ)/dt : 0
    lastX=u.x;lastZ=u.z
    let clip='Idle', progress=0
    const fall=u.dead||a==='dead'?clamp(t/.39):0
    if(!fall && a!=='recall' && a!=='stun'){
      if(a==='attack'||a==='q'||a==='r'){
        clip='Attack'
        const length=u.animLen||(a==='attack'?.36:a==='q'?.42:.68)
        const hit=a==='q'?.12:a==='r'?.55:.14
        progress=t<hit ? t/hit*17 : 17+15*clamp((t-hit)/Math.max(.01,length-hit))
      } else if(u.moving||a==='e'||a==='walk'||a==='run'){
        clip=a==='e'||a==='run'||(!preview&&!u.slow&&speed>u.speed*.69)?'Run':'Walk'
      }
    }
    const [start,n]=m.clips[clip]
    const gap=lastTime!==undefined && (time-lastTime>.25 || time<lastTime)
    lastTime=time
    if(clip!==last||gap){
      previous.set(mats);expressions.set(face)
      fade=last&&!gap?(clip==='Attack'?.054:.092):0
      if(clip==='Idle'||last==='Idle'||last==='Attack')phase=0
      last=clip
    }
    fade=Math.max(0,fade-dt)
    if(clip!=='Attack'){
      // Vary the time between gestures without shifting the fingers out of
      // phase with the shaft. Match cadence to travelled distance in combat.
      const tempo=clip==='Idle'
        ? 1+.095*Math.sin(time*1.47)+.06*Math.sin(time*.67)
        : a==='e'?1.23:preview||!u.speed?1:Math.max(.75,Math.min(1.23,
          speed/u.speed/(clip==='Run'?1:.51)))
      cadence+=(tempo-cadence)*(1-Math.exp(-12*dt))
      phase=(phase+dt*m.fps/n*cadence)%1
      progress=phase*n
    }
    const frame=Math.floor(progress), next=(frame+1)%n
    const f=clamp(fade/(clip==='Attack'?.054:.092))
    const blend=f*f*(3-2*f)
    sample(mats,m.poses,start+frame,start+next,progress-frame,previous,blend)
    sample(face,m.values,start+frame,start+next,progress-frame,expressions,blend)
    deform(m,mats,face,xyz,pos,norm)
    geometry.attributes.position.needsUpdate=geometry.attributes.normal.needsUpdate=true
    const j=m.head*12
    head.position.set(mats[j]*.051+mats[j+2]*1.688+mats[j+3],mats[j+8]*.051+mats[j+10]*1.688+mats[j+11],-mats[j+4]*.051-mats[j+6]*1.688-mats[j+7]).multiplyScalar(7.25)
    mesh.rotation.set(-fall*1.48+(a==='e'?.18*Math.sin(Math.PI*clamp(t/.42)):0),a==='recall'?t*3:0,a==='stun'?.16*Math.sin(time*32):0)
    mesh.position.y=fall*1.05+(a==='recall'?.45*(1-Math.cos(t*5)):0)
    root.userData.clip=clip
  }
  update(unit,0,0)
  return {root,height:12,update,dispose(){geometry.dispose();root.removeFromParent()}}
}
