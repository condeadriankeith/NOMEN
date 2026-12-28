// A shared preview context. Geometry belongs to the actor cache, so switching
// heroes does not tear down a GL context or recompile either lighting pass.
import * as T from 'three'
import {raster} from './raster.js'
const {cos,sin,min,max}=Math
let studio
const vertexShader=`
uniform mat4 sunView;
varying vec4 vSun;
varying vec3 vNormal, vPigment, vObj, vWorld;
void main(){
 vec4 world = modelMatrix * vec4(position, 1.);
 vSun = sunView * world;
 vNormal = normalMatrix * normal;
 vObj = position;
 vWorld = world.xyz;
 vPigment = color;
 gl_Position = projectionMatrix * viewMatrix * world;
}`
const fragmentShader=`
uniform sampler2D shadowMapArt;
uniform vec3 gold, rimLight;
uniform vec2 texel;
uniform float flash, shadowStrength, headY;
varying vec4 vSun;
varying vec3 vNormal, vPigment, vObj, vWorld;
float sun(float facing) {
 vec3 c = vSun.xyz / vSun.w * .5 + .5;
 if(shadowStrength == 0. || c.x <= .0 || c.y <= .0 || c.x >= 1. || c.y >= 1.) return 1.;
 // Slope bias. The projection is orthographic, so depth is linear.
 float d = c.z - mix(.0027, .00067, facing);
 float coverage=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 uv=c.xy+texel*vec2(float(x),float(y))*1.32;
   float offset=texture2D(shadowMapArt,uv).x;
   coverage+=smoothstep(-.00115,.00115,d-offset);
 }
 return 1.-shadowStrength*coverage/9.;
}
void main(){
 vec3 N = normalize(vNormal);
 if (N.z<-.12) N=-N;
 float V=saturate(N.z);
 vec3 L=normalize(vec3(-.52,.64,.68));
 float lambert=dot(N,L);
 float light=sun(max(.0,lambert));
 // Wrap at the terminator for polished gouache bands of warm light.
 float key = (.29*smoothstep(-.18,.13,lambert)+.71*smoothstep(-.24,.96,lambert))*light;
 vec3 base = max(vPigment,vec3(.001));
 float face=smoothstep(headY-2.,headY,vWorld.y);
 float brightGold = smoothstep(.38,.86,base.r)*smoothstep(.18,.36,base.g)*(1.-smoothstep(.04,.23,base.b));
 vec3 sky = mix(vec3(.29,.235,.37), vec3(.465,.58,.805),N.y*.5+.5);
 vec3 lightMix = sky + key * vec3(1.02,.86,.64) + vec3(.16,.104,.064) * face;
 vec3 col=base * lightMix;
 float spec = max(.0,dot(N,normalize(L+vec3(.07,.08,1.))));
 col += (vec3(.021,.014,.009)+brightGold*gold*.41) * pow(spec,25.) * light;
 col += brightGold*pow(saturate(-N.x*.32 + N.y*.46 + N.z*.83),90.)*gold*.72;
 // Cyan and gold edge lights break on actual silhouette direction.
 float velvet = pow(1.-V,2.1);
 float kick = saturate(.30+.67*N.y+.52*abs(N.x));
 vec3 edge = mix(gold, rimLight, smoothstep(-.7,.42,N.x));
 col += (.13+.86*velvet)*kick*edge*(.19 + .56*velvet + flash*.75);
 col += pow(saturate(N.x*.89+N.y*.46),7.) * rimLight * (.49+.68*flash);
 col += base * max(.0,-N.y) * vec3(.13,.092,.053);
 // A fine broken directional weave in model coordinates. Fade subpixel lines.
 vec2 p = (vObj.xy+vObj.z*vec2(.77,-.29))*78.;
 vec2 freq = fwidth(p);
 float paper = dot(sin(p+sin(p.yx*.11)),1.-smoothstep(vec2(.55),vec2(3.),freq));
 col *= 1.+paper*.012;
 col *= 1.-.15*smoothstep(.84,1.,velvet);
 // Shoulder rolloff keeps the white embroidery and chips of metal visible.
 col = min(col,vec3(.79)) + .21 * (1.-exp(-max(col-.79,vec3(0.))*3.));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`.replaceAll('saturate(', 'clampArt(').replace('uniform sampler2D','float clampArt(float f){return clamp(f,0.,1.);}\nuniform sampler2D')
function makeStudio(){
 if(!globalThis.WebGL2RenderingContext)return null
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,powerPreference:'high-performance'})
 if(!gl)return null
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,premultipliedAlpha:true})
 renderer.setClearColor(0,0)
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,105)
 const sun=new T.OrthographicCamera(-14,14,14,-14,.1,58)
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
 const limit=min(1024,renderer.capabilities.maxTextureSize)
 const tex=new T.DepthTexture(limit,limit,T.UnsignedIntType)
 const shadow=new T.WebGLRenderTarget(limit,limit,{depthTexture:tex,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 const uniforms={
  sunView:{value:new T.Matrix4()},shadowMapArt:{value:tex},shadowStrength:{value:1},
  texel:{value:new T.Vector2(1/limit,1/limit)},gold:{value:new T.Color(0xffc06a)},
  rimLight:{value:new T.Color()},flash:{value:0},headY:{value:12}
 }
 const dye=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,vertexColors:true})
 let broken=false
 renderer.debug.onShaderError=(gl,p,v,f)=>{broken=true;console.warn('Preview lighting failed',gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))}
 function draw(root,opt){
  if(broken||gl.isContextLost())return null
  const {width:w,height:h,scale,tilt,focus,x,flash,rim,low,headY}=opt
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.left=-w/(scale*2);camera.right=-camera.left
  camera.bottom=-h/(scale*2);camera.top=-camera.bottom
  camera.position.set(x,focus+42*sin(tilt),42*cos(tilt))
  camera.lookAt(x,focus,0);camera.updateProjectionMatrix()
  scene.add(root)
  if(!low){
   sun.position.set(-15,26,18);sun.lookAt(0,7,0);sun.updateMatrixWorld()
   uniforms.sunView.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
   scene.overrideMaterial=depth
   renderer.setRenderTarget(shadow);renderer.render(scene,sun)
   renderer.setRenderTarget(null)
  }
  uniforms.flash.value=flash;uniforms.rimLight.value.set(rim).lerp(new T.Color(0x89dfff),.4)
  uniforms.headY.value=headY
  uniforms.shadowStrength.value=low?0:.83
  scene.overrideMaterial=dye
  renderer.render(scene,camera)
  scene.remove(root)
  if(opt.effect){
   scene.overrideMaterial=null
   scene.add(opt.effect)
   renderer.autoClear=false
   try{renderer.render(scene,camera)}
   finally{renderer.autoClear=true;scene.remove(opt.effect)}
  }
  return broken?null:canvas
 }
 return {draw,dispose(){shadow.dispose();dye.dispose();depth.dispose();renderer.dispose()}}
}
// A null result from WebGL is valid on older browsers. Both paths use the
// same animated skeleton and screen-space camera, including portrait crops.
export function previewRender(){
 if(studio===undefined){
  try{studio=makeStudio()}catch{studio=null}
 }
 let cpu,failed=false,stamp=-1
 return function render(root,opts){
  if(studio&&!failed){
   try{const pic=studio.draw(root,opts);if(pic)return {pic,mode:'WebGL2'}}catch(e){failed=true;console.warn('Using software preview',e)}
  }
  const {width:w,height:h,low,time}=opts,limit=low?500:920,r=min(1,limit/max(w,h))
  const width=max(1,Math.round(w*r)),height=max(1,Math.round(h*r))
  if(!cpu||cpu.width!==width||cpu.height!==height||time<=stamp||time-stamp>=1/(low?22:42)||opts.dragging){
   cpu=raster(root,{...opts,art:true,width,height,scale:opts.scale*r,canvas:cpu})
   stamp=time
  }
  return {pic:cpu,mode:'software'}
 }
}
