p='stage.js'
s=open(p).read().replace(" if(abs(v-76)<26||abs(v-524)<26)continue;"," if(abs(v-76)<26||abs(v-524)<26)continue;")
s=s.replace(" if(rnd()<.55)trees.push"," if(rnd()<.55)trees.push")
s=s.replace(' const {trees,lamps,hovels,piers,gardens}=landmarks(w)',''' // A continuous embankment marks the movement boundary.
 for(let i=0;i<4;i++){
   g.save();g.translate(300,300);g.rotate(i*Q);g.translate(-300,-300)
   const col=g.createLinearGradient(0,0,0,38)
   col.addColorStop(0,'#071c36cc');col.addColorStop(1,'#13395900')
   fill(col);g.fillRect(0,0,600,38)
   for(let k=0;k<600;k+=4.5){
    fill('#514139');g.fillRect(k,30,4.5,2.3)
    fill(k%3?'#b1a893':'#c6b694');g.fillRect(k,30,4.38,1.69)
    fill('#f5dda9');g.fillRect(k,31.27,4.34,.2)
   }
   g.restore()
 }
 const {trees,lamps,hovels,piers,gardens}=landmarks(w)''')
s=s.replace(" for(let [x,z,r,k] of scenery.trees){",""" // Brass railing on the district rim and layered sea walls.
 for(let j=0;j<4;j++)for(let i=0;i<15;i++){
  const t=i*40+20
  enter(...[[t,0],[600,t],[600-t,600],[0,600-t]][j],j*Q)
  box(0,-1,0,40,1.7,3.7,0x887c70)
  box(0,.65,0,40,.46,4,trim)
  box(0,0,30.8,40,1.17,1.46,stone)
  box(0,1.17,30.8,40,.26,1.66,trim)
  box(0,2.12,30.8,40,.25,.35,bronze)
  for(let k=0;k<8;k++){
   const x=k*5-20
   box(x,1.17,30.8,.36,1.11,.47,bronze)
   if(k%2===0){
    drum(x,1.41,30.8,.8,.69,1.33,0x375365,6)
    drum(x,2.71,30.8,.91,.91,.25,light,6)
    drum(x,2.94,30.8,.57,.14,.94,gold,6)
   }
  }
 }
 for(let [x,z,r,k] of scenery.trees){""")
s=s.replace(" const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})"," const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})")
i=s.index(" mat.onBeforeCompile")
s=s[:i]+''' // Traveling caustics and cloud shadows. The water mask excludes all three bridges.
 function water(material,outside){
  material.onBeforeCompile=shader=>{
   shader.uniforms.uTime=clk
   shader.vertexShader='varying vec2 vGround;\\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vGround=(modelMatrix*vec4(position,1.)).xz;`)
   shader.fragmentShader='uniform float uTime; varying vec2 vGround;\\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=vGround;
    float t=uTime;
    float cloud=sin(q.x*.078+t*.17+sin(q.y*.063))*.52+cos(q.y*.083-q.x*.045+t*.24)*.48;
    float field=1.-smoothstep(25.,36.,abs(q.x-q.y));
    vec2 lanes=min(abs(q-vec2(60.)),abs(q-vec2(540.)));
    field*=smoothstep(21.,26.,min(lanes.x,lanes.y))*smoothstep(30.,41.,abs(q.x+q.y-600.));
    float amount=${outside?'1.':'field'};
    float swell=sin(q.y*.68+sin(q.x*.19+t*.65)*1.27+t*.78);
    float fleck=sin(q.y*2.7+sin(q.x*.53-t*.5)+t*.58);
    float glitter=smoothstep(1.55,1.98,swell+fleck);
    diffuseColor.rgb*=1.+.128*cloud+.065*amount*swell;
    diffuseColor.rgb+=amount*vec3(.13,.25,.24)*glitter;
    ${outside?'diffuseColor.rgb+=vec3(.02,.098,.076)*(1.+cloud);':''}
    `)
  }
  material.customProgramCacheKey=()=>outside?'open-water':'clock-district'
 }
 water(land.material,false);water(sea.material,true)
''' +s[i:]
s=s.replace(' // Tiny sun glints pulse within the river, away from the two walkable spans.', ''' // Slowly swirling motes follow the active player.
 const seeds=[]
 for(let i=0;i<142;i++)seeds.push(rnd(-126,126),rnd(1,15),rnd(-80,80))
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const dustShader=new T.ShaderMaterial({uniforms:{uClock:clk,uEye:eye},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`uniform float uClock;uniform vec3 uEye;varying float weight;
 void main(){
   vec3 p=position;
   float a=position.x+uClock;
   p.xz=mod(p.xz-uEye.xz+vec2(uClock*1.1,cos(a)*.7),vec2(252.,160.))-vec2(126.,80.)+uEye.xz;
   p.y+=sin(a*1.1);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   weight=(.53+.46*sin(a*1.2))*.69;
   gl_PointSize=2.+5.*weight;
 }`,
 fragmentShader:`varying float weight;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.91,.54,weight*(1.-smoothstep(.09,.49,d)));}`})
 const pollen=new T.Points(motes,dustShader)
 pollen.frustumCulled=false;root.add(pollen)
 // Tiny sun glints pulse within the river, away from the two walkable spans.''').replace('map.dispose();sparkle.dispose()','map.dispose();sparkle.dispose();dustShader.dispose()')
open(p,'w').write(s)
