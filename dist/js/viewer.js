// NOMEN • The observatory. One timeline owns skeleton, lights, camera and FX.
// Hero order follows the existing illustration indices in the codex.
import {inkMesh} from './pigment.js'
import {createActor} from './actors.js'
import {signature} from './signatures.js'
import {sound,prefs} from './sound.js'
import {Box3,Vector3} from 'three'
import {previewRender} from './portrait-render.js'
import {astrolabe,turntable,motes,signatureScene,contact} from './portrait-effects.js'
const {sin,cos,PI,min,max,exp,abs,hypot}=Math
const TAU=2*PI,clamp=t=>max(0,min(1,t)),smooth=x=>{let t=clamp(x);return t*t*(3-2*t)}
const between=(a,b,t)=>a+(b-a)*t,bell=t=>sin(PI*clamp(t))**2
// Choreography, camera azimuth on entry, lift, final facing, cadence.
const scripts=[
 ['paint',1.75,1.1,-.19,1],['sew',-2.84,1.65,-.15,.97],['open',.94,1.64,.25,.85],
 ['coin',-4.4,2.33,-.16,1.08],['pounce',-.87,3.21,.13,.99],['portal',4.7,1.81,-.22,1.04],
 ['float',-.92,3.16,-.14,.77],['bloom',2.69,1.44,-.15,.86],['prism',-3.56,1.92,-.26,1],
 ['orbit',3.33,1.74,-.12,.87],['eclipse',-1.88,2.71,-.21,.87],['rise',1.18,1.29,-.22,.87],
 ['pan',-2.21,2.91,-.23,1.08],['skate',-2.44,.77,-.15,.94],['bloom',-.81,1.16,.21,.82],
 ['sew',1.8,.96,.24,.87],['surf',-2.43,2.15,.2,1.06],['strike',-.99,4.28,-.18,1.19],
 ['rain',2.61,4.36,.17,.83],['surf',3.1,2.04,-.19,.93],['strike',.96,3.04,-.22,.89],
 ['vacuum',-2.6,1.56,-.21,1.04],['prism',1.33,.94,-.29,1.15],['skate',1.94,1.47,-.18,1.13],
 ['march',-.87,.62,-.18,.94],['pounce',-2.28,2.91,-.21,1.13],['rise',-1.51,.76,-.14,.83],
 ['float',-1.86,3.41,.18,.93],['glitch',1.01,.75,-.26,1.12],['chime',2.74,2.57,-.21,.78],
 ['orbit',-4.11,1.64,-.21,.95]
]
// Secondary gestures. Each occupies 2.75 seconds, including a settle.
// Joints are reposed relative to their freshly evaluated animation pose.
function flourish(j,i,s,m,still){
 const {armR:r,armL:l,body:b,prop:p,head:h,train,coat,pawR,pawL,spool}=j
 if(!r||!l||!b||!p||!h||!m)return
 const sw=sin(TAU*s)*m,beat=sin(TAU*2*s)*m,flutter=sin(TAU*4*s)*m
 switch(i){
 case 0: b.rotation.y+=.44*sw;h.rotation.x+=.25*sw;h.rotation.y-=.41*sw;h.rotation.z+=.12*m;break
 case 1: l.rotation.x-=.56*m;r.rotation.x-=.49*m+.19*sw;b.rotation.y-=.24*m;p.rotation.z+=.33*beat;h.rotation.x+=.24*m;if(spool)spool.rotation.y+=1.07*sw;break
 case 2: l.rotation.x-=.26*m;h.rotation.x+=.34*m;h.rotation.y-=.36*m;r.rotation.z+=.25*m;p.rotation.z+=.21*beat;break
 case 3: r.rotation.z+=.72*m;r.rotation.x-=.37*m;h.rotation.x-=.28*m;p.rotation.y+=1.12*sw;break
 case 4: if(pawR&&pawL){pawR.rotation.x+=.73*beat;pawL.rotation.x-=.72*beat}b.rotation.y+=.32*sw;h.rotation.z+=.27*m;break
 case 5: l.rotation.z-=1.12*m;h.rotation.z-=.23*m;r.rotation.z+=.4*m;p.rotation.z+=.51*sw;break
 case 6: h.rotation.z+=.43*m;h.rotation.x+=.22*m;b.rotation.z+=.059*m;r.rotation.x-=.36*m;l.rotation.x-=.4*m;break
 case 7: l.rotation.z-=.42*m;r.rotation.z+=.46*m;h.rotation.x-=.21*m;train.rotation.y+=.28*beat;break
 case 8: r.rotation.z+=.43*m;p.rotation.y+=.72*sw;l.rotation.z-=.54*m;h.rotation.y+=.32*m;break
 case 9: h.rotation.y+=.67*sw;l.rotation.x-=.44*m;r.rotation.x-=.37*m;train.rotation.x+=.21*sw;break
 case 10: l.rotation.z-=.51*m;h.rotation.x-=.29*m;b.rotation.y+=.32*m;p.rotation.z+=.4*beat;break
 case 11: h.rotation.x+=.28*m;r.rotation.x-=.51*m;b.rotation.x+=.09*m;p.rotation.x+=.31*sw;break
 case 12: r.rotation.x-=.67*m;p.rotation.x+=.73*sw;h.rotation.x-=.35*sw;l.rotation.z-=.52*m;break
 case 13: b.rotation.y+=.47*sw;l.rotation.z-=.47*m;h.rotation.z+=.16*m;coat.rotation.y+=.25*sw;break
 case 14: b.rotation.x+=.17*m;r.rotation.z+=.37*m;l.rotation.z-=.36*m;h.rotation.y+=.34*sw;break
 case 15: h.rotation.x+=.19*m;r.rotation.x-=.38*m+.15*flutter;l.rotation.x-=.36*m-.14*flutter;p.rotation.z+=.17*flutter;break
 case 16: b.rotation.y+=.46*sw;h.rotation.y-=.21*sw;l.rotation.z-=.61*m;r.rotation.z+=.63*m;break
 case 17: b.rotation.y-=.31*m;h.rotation.y+=.29*m;l.rotation.x-=.84*m;r.rotation.z+=.34*m;p.rotation.x+=.29*sw;break
 case 18: h.rotation.x-=.28*m;l.rotation.z-=.69*m;p.rotation.y+=1.27*sw;h.rotation.z-=.18*m;break
 case 19: l.rotation.z-=1.22*m+.22*beat;h.rotation.y-=.48*m;r.rotation.z+=.27*m;break
 case 20: b.rotation.y+=.39*sw;h.rotation.y-=.26*sw;r.rotation.z+=.28*m;p.rotation.z-=.26*sw;break
 case 21: r.rotation.x-=.32*m;p.rotation.z+=.33*beat;h.rotation.y+=.52*m;h.rotation.z+=.18*m;break
 case 22: b.rotation.y-=.29*m;h.rotation.z-=.19*m;r.rotation.x-=.58*m;p.rotation.z-=.18*m;break
 case 23: b.rotation.y+=.32*sw;r.rotation.z+=.42*m;p.rotation.x+=.7*sw;l.rotation.z-=.33*m;break
 case 24: b.rotation.x+=.13*m;h.rotation.x+=.32*m;h.rotation.y+=.22*m;l.rotation.x-=.37*m;break
 case 25: r.rotation.z+=.63*m;p.rotation.y+=1.04*sw;h.rotation.x-=.36*m;l.rotation.z-=.56*m;break
 case 26: l.rotation.z-=.62*m;h.rotation.x-=.29*m;b.rotation.y+=.39*m;train.rotation.y+=.17*sw;break
 case 27: b.rotation.x+=.16*m;h.rotation.y-=.32*m;l.rotation.x-=.62*m;train.rotation.z+=.21*sw;break
 case 28: h.rotation.z-=.26*m;h.rotation.y+=.47*beat;l.rotation.z-=.96*m+.21*beat;break
 case 29: r.rotation.z+=.54*m;l.rotation.z-=.64*m;r.rotation.x-=.41*beat;l.rotation.x+=.43*beat;h.rotation.y+=.43*sw;break
 case 30: r.rotation.x-=.54*m;h.rotation.y+=.35*m;h.rotation.x+=.22*m;p.rotation.z+=.26*sw;l.rotation.z-=.26*m;break
 }
}
export function performanceStage(name,options={}){
 const u={id:-1,kind:'hero',team:0,name,moving:false,anim:'idle',animT:0}
 const actor=(options.createActor||createActor)(u,prefs.mode==='Performance'?'medium':'studio'),root=actor.root,j={}
 root.traverse(o=>{if(o.name)j[o.name]=o})
 if(j.shadow)j.shadow.visible=false
 const sig=options.sig||signature(name),{i,accent}=sig,[mode,spin,lift,facing,rate]=scripts[i]
 const box=new Box3().setFromObject(root,true),height=max(12,box.max.y+.24)
 const radius=max(abs(box.min.x),abs(box.max.x),abs(box.min.z),abs(box.max.z))
 const headPt=new Vector3(),render=previewRender()
 const ink=i===0?inkMesh():null
 let last=-1
 function paint(c,w,h,time,angle=facing,action=3,zoom=1,pitchUser=0,dragging=false){
  if(w<2||h<2)return
  const t=time*rate,phase=clamp((t-.06)/1.54),p=smooth(phase),out=1-p,arc=sin(p*PI)
  const settle=clamp((t-1.34)/.49),press=bell(settle)
  const impact=clamp((t-1.43)/.83),spark=bell(impact)
  const secondary=time<5.9?0:clamp(((time-5.9)%(9.91+i%5*.32))/2.75)
  const focusZoom=clamp((zoom-1)/1.12),quiet=1-.73*focusZoom
  const v=bell(secondary)*smooth((action-1.1)*2)*quiet
  const reach=bell((action-.06)/.79),blast=clamp((action-.27)/.93),burst=bell(blast)
  let x=0,y=0,roll=0,pitch=0,grow=.8+.2*p,turn=out*spin
  const side=spin>0?1:-1
  switch(mode){
   case 'paint': x=-8.2*out;y=lift*arc;roll=-.24*arc;turn=-.87*out+1.37*sin(phase*TAU)*arc;break
   case 'sew':x=side*6.7*out*cos(phase*TAU);y=arc*lift;roll=side*.21*sin(phase*TAU);break
   case 'open':y=arc*lift;grow=.18+.82*p;pitch=-.28*arc;break
   case 'coin':pitch=.61*arc;y=lift*arc;x=side*4*out;roll=.33*arc;break
   case 'pounce':x=side*7.9*out;y=lift*arc;pitch=arc*.44;break
   case 'portal':grow=.05+p*.95;roll=side*.64*arc;y=out*lift;break
   case 'float':y=lift*out+arc*.64;x=side*3.1*sin(phase*TAU)*out;roll=x*.11;break
   case 'bloom':grow=.1+.9*p;y=arc*lift;break
   case 'prism':x=side*out*5.77;y=lift*arc;turn=out*spin+.125*arc*sin(phase*34);break
   case 'orbit':x=side*7.6*sin(TAU*p)*out;y=lift*(1-cos(TAU*p))*.5;break
   case 'rise':y=-7*out+lift*arc;grow=.6+.4*p;break
   case 'surf':x=side*9.3*out;y=lift*arc;roll=side*.37*sin(phase*TAU);break
   case 'strike':y=7.8*out;x=side*4.8*out;pitch=.27*arc;break
   case 'glitch':x=sin(t*33)*2.6*out;y=lift*arc;grow=.37+.63*p;break
   case 'eclipse':y=lift*arc;grow=.33+.67*p;turn=spin*out+.36*arc;break
   case 'pan':y=lift*arc;roll=.18*arc;x=out*-4;break
   case 'skate':x=side*9.4*out;y=lift*arc;roll=side*arc*.32;break
   case 'rain':y=5*out+lift*.25*arc;x=3.2*out-1.3*arc;roll=arc*.14;break
   case 'vacuum':x=5.6*out-1.8*arc;grow=.24+.76*p;y=lift*arc;roll=-.36*arc;break
   case 'march':x=-2.4*out;y=lift*sin(phase*PI*3)**2;break
   case 'chime':y=lift*arc;grow=.39+.61*p;roll=.15*sin(phase*TAU);break
  }
  const dt=min(.07,max(0,time-last));last=time
  // Use the wind-up and release from the gameplay skeleton. Keep the camera
  // side of the pose open in 3D preview, especially around held weapons.
  u.moving=phase<.82&&['skate','pounce','march','paint'].includes(mode)
  u.anim=action>.15&&action<.64?'q':t>1.02&&t<1.51?'q':'idle'
  u.animT=u.anim==='q'?(action<.64?action-.15:t-1.02):time
  root.rotation.set(pitch,angle+turn+sin(time*.64)*.046+side*.12*v,roll)
  u.viewPitch=pitchUser
  actor.update(u,dt,time)
  const {armR:r,armL:l,head,body,prop}=j
  if(r&&l&&head&&prop&&body){
   flourish(j,i,secondary,v,quiet)
   if(i!==0){
    r.rotation.z+=arc*.35+reach*.24
    l.rotation.z-=arc*.43+reach*.46
    prop.rotation.z+=side*.18*arc
   }
   head.rotation.y-=.23*sin(turn)*arc
   body.rotation.y+=.33*reach*side
   body.rotation.x+=.11*press
   if(j.train)j.train.rotation.y-=.31*arc*side
  }
  actor.correctPose?.()
  root.scale.setScalar(grow)
  y+=height*.5*(1-cos(pitch))-.16*press
  if([6,7,9,10,29].includes(i))y+=(.28+.16*sin(time*1.84)+.33*v)*p
  root.position.set(x,y,0)
  if(j.head)j.head.getWorldPosition(headPt);else headPt.set(x,y+height*.83*grow,0)
  const low=prefs.mode==='Performance'
  const safe=min(.823*h/height,.91*w/max(2.24*radius,12.2)),enter=1-smooth((t-1.29)/1.38)
  const cameraHeight=height*(ink?.51:.473),baseZoom=1+.021*sin(time*.77)*p-.065*arc+.115*enter+.043*press-.072*reach
  const scale=safe*baseZoom*zoom
  const focus=between(cameraHeight+.42*arc+.63*out+.34*reach,headPt.y-height*(ink?.036:.072),focusZoom)
  const pan=between(x*.21,headPt.x*.74,focusZoom)
  const tilt=.066+.1*out+.045*arc+pitchUser+.022*sin(time*.56)
  const pulse=spark*.82+burst+.14*v,ground=h*.5+focus*cos(tilt)*scale
  const tab=max(4.8,min(6.17,height*.4))
  const tray=(1-focusZoom)*smooth(t/.49)
  c.clearRect(0,0,w,h)
  // Paint in a camera-relative frame. Keep tier rims and airborne effects
  // aligned to the projected root as the observer moves into a portrait.
  function world(){
   c.save();c.translate(w*.5-pan*scale,ground);c.scale(scale,scale)
  }
  world()
  astrolabe(c,sig,time,height,pulse,focusZoom,angle)
  if(tray>.003){
   c.save();c.globalAlpha=tray
   turntable(c,sig,time,x,angle,pulse,clamp(1-y*.17)*tray,tab,tilt)
   c.restore()
  }
  motes(c,sig,time,height,pulse,focusZoom)
  signatureScene(c,sig,clamp(t/2.43),height)
  if(!ink)signatureScene(c,sig,clamp(action/1.25),height)
  if(secondary&&secondary<1&&v>.01){
   c.save();c.globalAlpha=.58*v;signatureScene(c,sig,secondary,height,false,true);c.restore()
  }
  c.restore()
  const quality=low?1:min(1.41,1440/max(w,h))
  const width=max(2,Math.round(w*quality)),rows=max(2,Math.round(h*quality))
  // During a cast the same returning koi used by Clean Slate curls across
  // the dais. Composite against the studio depth buffer, even in portrait.
  const age=action-.04
  const casting=ink&&age>0&&age<1.18
  if(casting){
   ink.update({time:age,zones:[{source:u,kind:'roll',age,delay:.5,duration:1.18,
     x:24,z:0,x2:-24,z2:0,r:7.7}],projectiles:[]})
   ink.mesh.position.set(0,.85,1.4)
   ink.mesh.rotation.set(-.12,angle+.32,-.21)
   ink.mesh.scale.setScalar(.31)
  }
  const {pic,mode:engine}=render(root,{effect:casting?ink.mesh:null,width,height:rows,scale:scale*quality,focus,x:pan,tilt,low,flash:pulse,rim:accent,headY:headPt.y,time,dragging})
  if(c.canvas.dataset&&c.canvas.dataset.renderer!==engine)c.canvas.dataset.renderer=engine
  c.save()
  c.globalAlpha=smooth((t-.045)/.42)*(i===28?1-.49*out*abs(sin(t*24)):1)
  c.imageSmoothingEnabled=true
  c.drawImage(pic,0,0,w,h)
  c.restore()
  world()
  signatureScene(c,sig,clamp((t-.55)/1.66),height,true)
  if(!ink||engine!=='WebGL2')signatureScene(c,sig,blast,height,true)
  contact(c,sig,impact,false,height)
  contact(c,sig,blast,true,height)
  c.restore()
 }
 return {paint,rate,facing,dispose(){ink?.dispose();actor.dispose()}}
}

// Pointer and keyboard controls. A fresh stage owns its own observer and
// handlers. Releasing a pinch must not trigger an ultimate on the same frame.
export function inspect(el,name,options={}){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),show=performanceStage(name,options)
 const hint=document.createElement('small')
 hint.textContent='Drag to turn  ·  Tap to cast  ·  Scroll or pinch to zoom'
 canvas.setAttribute('aria-label',name+' · 3D preview. Drag or use arrows to turn and tilt. Press plus or minus to zoom, space to cast, and Home to reset.')
 canvas.tabIndex=0
 const zoomBtn=document.createElement('button')
 zoomBtn.id='detail';zoomBtn.className='round';zoomBtn.type='button'
 const pointers=new Map()
 let played=false,drag=false,raf,last=performance.now(),time=0,action=3
 let portraitTurn=null
 let rotation=show.facing,tilt=0,velocity=0,pinch=0,zoom=1,target=1
 function updateIcon(inside){
  const label=inside?'Show full figure':'Show portrait'
  zoomBtn.title=label
  zoomBtn.setAttribute('aria-label',label)
  zoomBtn.setAttribute('aria-pressed',String(inside))
  zoomBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6.8 10h6.4'+(inside?'':' M10 6.8v6.4')+'"/></svg>'
 }
 function zoomTo(z){
  const state=target>1.2
  target=min(2.9,max(1,z))
  if(state!==(target>1.2))updateIcon(!state)
 }
 function reset(){
  portraitTurn=null;zoomTo(1);velocity=0;rotation=show.facing;tilt=0
 }
 zoomBtn.onclick=()=>{
  options.interact?.()
  const close=target<=1.2
  if(name==='Smudge'&&close){
   // Orbit to the open side of the grip. Pinching keeps manual orientation.
   const delta=show.facing-.18-rotation
   portraitTurn=rotation+Math.atan2(sin(delta),cos(delta))
   velocity=0
  }else portraitTurn=null
  zoomTo(close?2.34:1)
 }
 updateIcon(false)
 el.append(canvas,hint);document.querySelector('#tools')?.append(zoomBtn)
 const resize=()=>{
  const d=min(prefs.mode==='Performance'?1:prefs.mode==='High'?2.5:2,devicePixelRatio,1680/max(1,canvas.clientWidth,canvas.clientHeight))
  const w=max(1,Math.round(canvas.clientWidth*d)),h=max(1,Math.round(canvas.clientHeight*d))
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
 }
 const obs=new ResizeObserver(resize);obs.observe(el);obs.observe(canvas);resize()
 const replay=()=>{time=0;played=false;action=3;zoom=1;reset();sound('q',name)}
 const cast=()=>{action=0;sound('r',name)}
 function gap(){
  const [a,b]=pointers.values()
  return max(4,hypot(a.x-b.x,a.y-b.y))
 }
 canvas.onpointerdown=e=>{
  if(pointers.size>=2||e.button!==0)return
  options.interact?.()
  portraitTurn=null
  if(!pointers.size)drag=false
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0,stamp:e.timeStamp})
  if(pointers.size===2){pinch=gap();drag=true}
  canvas.style.cursor='grabbing';velocity=0
 }
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=max(8,e.timeStamp-p.stamp)
  p.d+=hypot(dx,dy);p.x=e.clientX;p.y=e.clientY;p.stamp=e.timeStamp
  if(pointers.size===2){const d=gap();zoomTo(target*d/pinch);pinch=d;return}
  if(p.d>4)drag=true
  if(!drag)return
  const delta=dx*5.75/max(1,min(canvas.clientHeight*1.35,canvas.clientWidth))*zoom**-.47
  rotation+=delta;velocity=max(-6,min(6,.44*velocity+delta*560/dt))
  tilt=max(-.18,min(.26,tilt+dy*1.23/max(1,canvas.clientHeight)))
 }
 function release(e,allowCast=false){
  const last=pointers.get(e.pointerId)
  if(!last)return
  if(allowCast&&!drag&&pointers.size===1)cast()
  if(!allowCast||e.timeStamp-last.stamp>95)velocity=0
  pointers.delete(e.pointerId)
  if(!pointers.size)canvas.style.cursor='grab'
 }
 canvas.onpointerup=e=>release(e,true)
 canvas.onpointercancel=canvas.onlostpointercapture=e=>release(e)
 canvas.onwheel=e=>{e.preventDefault();options.interact?.();zoomTo(target*exp(-.00167*max(-200,min(200,e.deltaY*(e.deltaMode?17:1)))))}
 canvas.onkeydown=e=>{
  if([' ','Enter','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-','_','Home'].includes(e.key))options.interact?.()
  portraitTurn=null
  switch(e.key){
   case ' ':case 'Enter':if(!e.repeat)cast();break
   case 'ArrowRight':rotation+=.25;break
   case 'ArrowLeft':rotation-=.25;break
   case 'ArrowUp':tilt=min(.26,tilt+.065);break
   case 'ArrowDown':tilt=max(-.18,tilt-.065);break
   case '+':case '=':zoomTo(target+.25);break
   case '-':case '_':zoomTo(target-.25);break
   case 'Home':reset();break
   default:return
  }
  e.stopPropagation();e.preventDefault()
 }
 function frame(now){
  raf=requestAnimationFrame(frame)
  let dt=min(.11,max(0,(now-last)*.001));last=now
  if(options.suspended?.()||document.hidden||!el.isConnected||document.querySelector('#modal')?.hidden===false)return
  time+=dt;action+=dt
  if(!pointers.size){velocity*=exp(-9.2*dt);rotation+=velocity*dt}
  if(portraitTurn!==null){
   rotation+=(portraitTurn-rotation)*(1-exp(-9*dt))
   if(abs(rotation-portraitTurn)<.002)portraitTurn=null
  }
  zoom+=(target-zoom)*(1-exp(-12*dt))
  if(!played&&time*show.rate>1.43){played=true;sound('e',name)}
  show.paint(c,canvas.width,canvas.height,time,rotation,action,zoom,tilt,pointers.size>0)
 }
 function settle(){time=3;played=true;action=3;zoom=1;reset()}
 if(!options.suspended?.())replay()
 raf=requestAnimationFrame(frame)
 return {replay,settle,dispose(){
  cancelAnimationFrame(raf);obs.disconnect();show.dispose();pointers.clear()
  zoomBtn.remove();canvas.remove();hint.remove()
 }}
}
