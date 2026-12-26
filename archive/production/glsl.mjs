import {createRequire} from 'module'
import {createStage} from './elsefall/dist/js/stage.js'
import {createGame} from './elsefall/dist/js/game.js'
import * as T from './elsefall/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const require=createRequire(import.meta.url),{createCanvas}=require('@napi-rs/canvas')
globalThis.document={createElement(){return createCanvas(2,2)}}
let scene=new T.Scene(),stage=createStage(scene,createGame()),i=0,seen=new Set()
function expand(s){return s.replace(/#include +<([\w\d_]+)>/g,(_,k)=>expand(T.ShaderChunk[k]))}
scene.traverse(o=>{
 if(!o.geometry||seen.has(o.material))return
 seen.add(o.material)
 const s={...T.ShaderLib.basic,uniforms:{}}
 o.material.onBeforeCompile(s)
 for(let kind of ['vertex','fragment']){
  const k=kind+'Shader',v=kind==='vertex',source=expand(o.material.isShaderMaterial?o.material[k]:s[k])
  const src='#version 300 es\nprecision highp float; precision highp int;\n#define texture2D texture\n'+(v?'#define varying out\n#define attribute in\nin vec3 position;in vec2 uv;in vec3 normal;uniform mat3 normalMatrix;uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix,viewMatrix;\n':'#define varying in\nout vec4 result;\n#define gl_FragColor result\nvec4 linearToOutputTexel(vec4 c){return c;}\n')+source
  fs.writeFileSync('/tmp/stage'+i+kind+'.glsl',src)
 }
 i++
})
