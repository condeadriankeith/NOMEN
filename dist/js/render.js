import {inkMesh} from './pigment.js'
import {prepareSmudge} from './smudge.js'
import * as THREE from 'three'
import {battleActor} from './battleActor.js'
import {createStage} from './stage.js'
import {prefs} from './sound.js'
// Shared costume shader gives silhouettes a cool rim on the warm side of the map.
const tinted=new WeakMap()
function costume(base){
 if(tinted.has(base))return tinted.get(base)
 const mat=base.clone()
 mat.customProgramCacheKey=()=> 'aster-rim'
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=1.-abs(normal.z);
    vec3 glint=mix(vec3(.035,.21,.37),vec3(.39,.18,.03),smoothstep(-.85,.94,-normal.x));
    outgoingLight+=glint*edge*edge*(.61+.39*normal.y);
    #include <opaque_fragment>`)
 }
 tinted.set(base,mat);return mat
}
const tilt=55*Math.PI/180
export const sin=Math.sin(tilt),cos=Math.cos(tilt)
export async function renderer(w){
 if(w.heroes.some(u=>u.name==='Smudge'))await prepareSmudge()
 let canvas=document.querySelector('#world'),renderer,scene,stage,cam,flat,ink
 const cache=new Map(),camera={x:w.player.x,z:w.player.z-4,scale:6,width:1,height:1,dpr:1,shake:0}
 const shades=new Set()
 let detail=1,cost=0,frames=0
 function resize(){
  const width=innerWidth,height=innerHeight,quality=prefs.mode
  const dpr=quality==='High'?Math.min(2,devicePixelRatio):quality==='Performance'?.83:Math.min(1.55,devicePixelRatio)*detail
  const size=(width<height?Math.min(height,1.48*width)/92:height/96)*100/prefs.zoom
  Object.assign(camera,{width,height,dpr,scale:size})
  if(renderer){
    renderer.setSize(Math.round(width*dpr),Math.round(height*dpr),false)
    Object.assign(cam,{left:-width/size/2,right:width/size/2,top:height/size/2,bottom:-height/size/2})
    cam.updateProjectionMatrix()
  }else {canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)}
 }
 try{
  const ctx=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!ctx)throw Error('WebGL2 unavailable')
  renderer=new THREE.WebGLRenderer({canvas,context:ctx,alpha:false,antialias:true})
  scene=new THREE.Scene();scene.background=new THREE.Color(0x74bbcd)
  cam=new THREE.OrthographicCamera(-80,80,60,-60,1,750)
  const sky=new THREE.HemisphereLight(0xfff4df,0xb5a5d2,1.94),sun=new THREE.DirectionalLight(0xfff6db,1.89)
  sun.position.set(-60,110,50);scene.add(sky,sun)
  stage=createStage(scene,w)
  if(w.heroes.some(u=>u.name==='Smudge')){ink=inkMesh();scene.add(ink.mesh)}
 }catch(err){
  console.warn('Canvas renderer active',err.message)
  renderer?.dispose();renderer=null
  const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh
  const {createFlat}=await import('./flat.js');flat=await createFlat(canvas,w)
 }
 resize()
 function draw(dt){
  const p=w.player, t=w.time
  let dx=p.x-camera.x,dz=p.z-4-camera.z
  const speed=Math.hypot(dx,dz)>40?1:1-Math.exp(-dt*13)
  camera.shake*=Math.exp(-dt*12)
  const shift=prefs.shake&&camera.shake>.01?camera.shake:0
  camera.x+=dx*speed+shift*Math.cos(t*121);camera.z+=dz*speed+shift*Math.sin(t*155)
  const {x,z,width,height,scale,dpr}=camera
  if(flat){flat.draw(w,dt,x,z,scale*dpr);return}
  if(dt>0&&frames++>3){cost+=dt
    if(frames>36){
      if(cost/33>.038&&detail>.61&&prefs.mode==='Auto'){detail*=.8;resize()}
      frames=0;cost=0
    }
  }
  cam.position.set(x,270*sin,z+270*cos);cam.lookAt(x,0,z)
  stage.update(dt,t,w)
  for(const actor of cache.values())actor.root.visible=false
  for(const u of w.units){
   if(u.kind==='tower'||u.kind==='anchor'||u.hidden||u.dead&&u.animT>.55||Math.abs(u.x-x)>width/scale/2+14||Math.abs(u.z-z)>height/scale/2/sin+22)continue
   let a=cache.get(u.id)
   if(!a){a=battleActor(u)
    a.root.traverse(o=>{if(o.material?.isMeshLambertMaterial){o.material=costume(o.material);shades.add(o.material)}})
    cache.set(u.id,a);scene.add(a.root);a.root.rotation.y=Math.atan2(u.dx,u.dz)}
   const r=a.root;r.visible=true
   r.position.set(u.x,.04,u.z)
   const delta=Math.atan2(u.dx,u.dz)-r.rotation.y
   r.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*(u.moving?17:28)))
   a.update(u,dt,t)
  }
  if(cache.size>45){const ids=new Set(w.units.map(u=>u.id));for(const [id,a]of cache)if(!ids.has(id)){a.dispose();cache.delete(id)}}
  ink?.update(w)
  renderer.render(scene,cam)
 }
 function dispose(){
  ink?.dispose()
  shades.forEach(m=>m.dispose());flat?.dispose();for(const a of cache.values())a.dispose();cache.clear();stage?.dispose();renderer?.dispose()
  const next=canvas.cloneNode(false);canvas.replaceWith(next)
 }
 return {draw,dispose,camera,resize}
}
