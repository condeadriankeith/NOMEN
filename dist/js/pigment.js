// Smudge's living ink. One centreline generator feeds the swept surfaces
// in WebGL and the low-power projected strokes. No combat state is mutated.
import * as T from 'three'
const {sin,cos,PI,hypot,min,max}=Math
const clamp=t=>max(0,min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
const palette=['#1531a9','#11baff','#c1fcff','#ffb030','#ffefe0','#070e2e','#103aaf']
export const isInk=z=>z.source?.name==='Smudge'&&['paint','skate','roll'].includes(z.kind)

export function strokes(world,draw){
  for(const z of world.zones){
    if(!isInk(z)||z.age>=z.duration)continue
    const dx=z.x2-z.x,dz=z.z2-z.z,L=hypot(dx,dz)
    if(L<.001)continue
    const x=dx/L,y=dz/L,r=z.r,t=z.age,life=z.duration-t
    const roll=z.kind==='roll', skate=z.kind==='skate'
    // Local coordinates along and across the real cast. All three abilities
    // telegraph their full width and reach their endpoint by the hit tick.
    const stroke=(count,color,fn)=>draw(count,color,u=>{
      const [a,b,h,w]=fn(u)
      return [z.x+x*a-y*b,h,z.z+y*a+x*b,max(0,w)*smooth(life/.19)]
    })
    const end=smooth(t/z.delay)
    const peak=Math.exp(-(((t-(roll?.55:z.delay))/.105)**2))
    const phase=t*(roll?13:6.5)
    if(!skate){
      // Pools of cobalt split into distinct ridges at the loaded edge.
      // The wide, shallow belly flattens along the ground normal.
      stroke(39,6,u=>{
        const trail=r*(.8+.084*sin(12*u+phase*.22)+.061*sin(23*u+.6))*sin(PI*u)**.22
        return [u*L*(roll?1:end),.63*sin(7*u),.27,trail*min(1,t*20)]
      })
      for(const i of [-3,-2,1,3]){
        stroke(26,Math.abs(i)===3?1:0,u=>{
          const a=L*(.024*i*i+u*(.97-.028*i*i))*(roll?1:end)
          const b=r*(i*.254+.097*sin(6*u+i*8+phase*.36)+.026*cos(20*u-i))
          const belly=sin(PI*u)**.32
          return [a,b,.47+.23*cos(i*2+u*11-phase),r*(.077+.037*cos(14*u+phase+i))*belly*(i===1?2:.87)]
        })
      }
    }
    // Skate's two wakes chase the rider. Clean Slate crests and breaks back
    // toward the starting point as the pull resolves.
    const head=skate?smooth(t/.33):roll?smooth((t-.40)/.49):end
    const tail=skate?max(0,head-.54):roll?max(0,head-.61):0
    const amp=skate?1:roll?smooth(t/.48)*smooth(life/.36):.13+.87*peak
    for(let i=0;i<(roll?9:5);i++){
      const side=i%2?1:-1
      stroke(28,[1,0,2,3,2,0,1,3,2][i],u=>{
        const v=tail+(head-tail)*u
        const crest=sin(PI*u)**.62
        const a=9*v-phase+.48*i
        const b=side*r*((skate?.23+.5*(1-u):.43)+.21*cos(a)+.044*i)
        const h=1+amp*crest*((roll?7:3.7)+2.2*sin(a)+.21*i)
        return [L*v,b,h,crest*amp*(i<2?.88:i<5?.19:.41)]
      })
    }
    if(roll){
      // A hollow breaking wave with a hot lip, rotating in depth.
      for(let i=0;i<8;i++){
        stroke(24,i===7?3:i===6?2:i<3?0:1,u=>{
          const ang=-1.15+.58*i+.38*sin(7*u-phase)
          const crest=sin(PI*u)**.45
          const radius=r*.46*amp*crest
          return [max(0,min(L,L*head+radius*cos(ang))),r*(u*1.94-.97),
            .6+radius*(1.08+sin(ang)),(i===7?.36:1.09)*amp*crest]
        })
      }
      // Yun surfaces at contact. The spine and split tail use the same
      // travelling phase. Volume is measured in the cast's world units.
      const scale=smooth((t-.39)/.18)*smooth((1.14-t)/.23)
      const spine=u=>[
        L*head+(u-.64)*16*scale,
        scale*(2.3-1.92*u)*sin(7*u-phase*1.33),
        1+scale*(6.45+1.58*sin(3*u-.5)+1.3*cos(phase))
      ]
      if(scale>.001){
        stroke(32,4,u=>[...spine(u),scale*2.41*Math.pow(sin(PI*u),.56)*(.32+1.01*u)])
        for(const side of [-1,1]){
          stroke(18,2,u=>{
            const [a,b,h]=spine(.06*(1-u))
            return [a-u*5.5*scale,b+side*scale*(3.2*u+.6*sin(PI*u)),h+u*scale*sin(phase),scale*.88*sin(PI*u)**.63]
          })
          stroke(16,4,u=>{
            const [a,b,h]=spine(.63-.22*u)
            return [a,b+side*scale*(1.32+3.22*u),h+scale*.75*u*cos(phase),scale*.74*sin(PI*u)]
          })
          stroke(8,5,u=>{
            const [a,b,h]=spine(.856)
            return [a+scale*.78*(u-.5),b+side*scale*1.42,h+1.19*scale,.42*scale*sin(PI*u)]
          })
          stroke(14,3,u=>{
            const [a,b,h]=spine(.95)
            return [a-u*4.2*scale,b+side*scale*(1+2.76*sin(2.42*u)),h+u*.65,.122*scale*(1-u)]
          })
        }
      }
    }
    for(let j=0;j<(roll?47:28);j++){
      const age=(t*1.9+j*.61803)%1, jump=4*age*(1-age)
      const height=(roll?11:5.6)*jump*(.75+.25*cos(j*4))
      const v=clamp(head-(skate?.28:.75)*age+.16*sin(j*14))
      const b=r*(j%2?1:-1)*(.43+.61*age+.17*sin(j))
      stroke(5,j%3?2:3,u=>[L*v+.86*(u-.5),b,.65+height*amp+(u-.5)*(1-2*age),.44*sin(PI*u)*jump*amp])
    }
  }
  // Wet Feet leaves two fine gold wakes only while the speed bonus is live.
  for(const hero of world.heroes||[]){
    if(hero.name!=='Smudge'||!hero.boostTime||!hero.moving||hero.hidden||hero.dead)continue
    for(const side of [-1,1])draw(13,side===1?3:2,u=>{
      const d=6*(1-u), b=side*(1.4+.5*sin(6*u-world.time*13))
      return [hero.x-hero.dx*d+hero.dz*b,.95+.28*cos(8*u+side*world.time*9),
        hero.z-hero.dz*d-hero.dx*b,.23*sin(PI*u)*smooth(hero.boostTime/.13)]
    })
  }
  for(const p of world.projectiles){
    if(p.source?.name!=='Smudge')continue
    for(let i=0;i<3;i++)draw(12,[0,2,3][i],u=>{
      const a=(1-u)*min(8,p.age*p.speed),b=.72*sin(7*u+2.1*i-world.time*22)
      return [p.x-p.dx*a+p.dz*b,4+.56*cos(7*u+i),p.z-p.dz*a-p.dx*b,(i?.19:.68)*sin(PI*u)**.55]
    })
  }
}

export function inkMesh(){
  const capacity=32768,sides=8,geometry=new T.BufferGeometry()
  const attribute=(name,n)=>{
    const a=new T.BufferAttribute(new Float32Array(n*capacity),n).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,a)
    return a.array
  }
  const pos=attribute('position',3),normal=attribute('normal',3),data=attribute('pigment',2)
  const index=new T.BufferAttribute(new Uint16Array(capacity*6),1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(index)
  let n=0,k=0
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock:{value:0}},
    vertexShader:`
      attribute vec2 pigment;
      varying vec2 ink;
      varying vec3 viewN;
      void main(){
        ink=pigment;
        viewN=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 ink;
      varying vec3 viewN;
      uniform float clock;
      void main(){
        vec3 N=normalize(viewN);
        float f=pow(1.-min(1.,abs(N.z)),2.);
        float run=ink.x*23.-clock*9.;
        float w=sin(run+2.*sin(run*.63+N.x*3.));
        float value=.28+.24*N.y+.21*N.x+.1*w+f;
        vec3 dye=mix(vec3(.004,.011,.104),vec3(.012,.086,.78),smoothstep(.26,.32,value));
        dye=mix(dye,vec3(.008,.67,1.),smoothstep(.64,.71,value+.29*ink.y));
        dye=mix(dye,vec3(.44,.98,1.),smoothstep(.87,.91,value+.37*ink.y));
        if(ink.y>2.5)dye=mix(vec3(.97,.105,.004),vec3(1.,.83,.12),smoothstep(.21,.47,value));
        dye=mix(dye,vec3(1.,.99,.84),smoothstep(.51,.57,f+.12*w));
        if(ink.y>3.5){
          float spot=sin(17.*ink.x+2.5*N.x)+cos(29.*ink.x+2.*N.y);
          dye=mix(vec3(.24,.82,1.),vec3(1.,.99,.86),smoothstep(.14,.5,value));
          dye=mix(dye,vec3(1.,.16,.014),smoothstep(.33,.48,spot));
          dye=mix(dye,vec3(.001,.026,.21),smoothstep(.7,.78,-spot));
          dye+=vec3(.1,.9,1.)*f;
        }
        if(ink.y>4.5)dye=vec3(.002,.011,.036)+.68*step(.94,N.z);
        if(ink.y>5.5){
          float curl=sin(11.*ink.x+6.*N.x+2.*sin(N.y*4.+clock*1.8));
          float band=cos(24.*ink.x+curl*2.-clock*3.)+.43*curl+N.x;
          dye=mix(vec3(.002,.011,.12),vec3(.004,.078,.65),smoothstep(-.84,-.74,band));
          dye=mix(dye,vec3(.016,.46,.99),smoothstep(1.35,1.46,band));
          dye+=vec3(.21,.56,.72)*smoothstep(.16,.21,f);
        }
        gl_FragColor=vec4(dye,1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,mat)
  mesh.frustumCulled=false
  const tangent=new T.Vector3(),axis=new T.Vector3(),other=new T.Vector3()
  function tube(segments,color,fn){
    if(n+sides*(segments+1)>capacity)return
    let last=fn(0),here=last
    for(let i=0;i<=segments;i++){
      const next=i===segments?here:fn((i+1)/segments)
      tangent.set(next[0]-last[0],next[1]-last[1],next[2]-last[2]).normalize()
      if(!tangent.lengthSq())tangent.set(1,0,0)
      if(i===0)axis.set(0,1,0)
      if(Math.abs(axis.dot(tangent))>.99)axis.set(1,0,0)
      if(Math.abs(axis.dot(tangent))>.99)axis.set(0,0,1)
      other.crossVectors(tangent,axis).normalize()
      axis.crossVectors(other,tangent)
      for(let j=0;j<sides;j++,n++){
        const a=j*2*PI/sides,c=cos(a),s=sin(a)
        const nx=c*axis.x+s*other.x,ny=c*axis.y+s*other.y,nz=c*axis.z+s*other.z
        const l=n*3,r=here[3]
        normal[l]=nx;normal[l+1]=ny*(color===6?2:1);normal[l+2]=nz
        pos[l]=here[0]+nx*r;pos[l+1]=here[1]+ny*r*(color===6?.058:1);pos[l+2]=here[2]+nz*r
        data[2*n]=i/segments;data[2*n+1]=color
        if(i){
          const b=j===sides-1?n-j:n+1,f=index.array
          f[k++]=n-sides;f[k++]=b-sides;f[k++]=n
          f[k++]=n;f[k++]=b-sides;f[k++]=b
        }
      }
      last=here;here=next
    }
  }
  function update(w){
    n=k=0
    strokes(w,tube)
    mat.uniforms.clock.value=w.time
    geometry.setDrawRange(0,k)
    mesh.visible=k>0
    if(!k)return
    for(const attr of [index,...Object.values(geometry.attributes)]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,attr===index?k:n*attr.itemSize)
      attr.needsUpdate=true
    }
  }
  return {mesh,update,dispose(){geometry.dispose();mat.dispose();mesh.removeFromParent()}}
}

export function projectInk(c,w,a,b,s,slope,rise){
  c.save()
  c.lineCap='round'
  strokes(w,(segments,color,fn)=>{
    let prev=fn(0)
    for(let i=1;i<=segments;i++){
      const p=fn(i/segments),width=(p[3]+prev[3])*s
      if(width>.35){
        c.beginPath()
        c.moveTo(a+prev[0]*s,b+(slope*prev[2]-rise*prev[1])*s)
        c.lineTo(a+p[0]*s,b+(slope*p[2]-rise*p[1])*s)
        c.lineWidth=width;c.strokeStyle=palette[color];c.stroke()
        if(width>4&&color<4){c.lineWidth=width*.26;c.strokeStyle=color===3?'#fff2ad':'#96faff';c.stroke()}
      }
      prev=p
    }
  })
  c.restore()
}
