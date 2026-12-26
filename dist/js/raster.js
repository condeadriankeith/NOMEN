// Orthographic software depth buffer for older GPUs and browsers without WebGL2.
// Accepts the same animated Three.js scene graph as the hardware path.
import {Matrix4, Matrix3} from 'three'
const {min,max,floor,sin,cos,sqrt}=Math
const framebuffer=new WeakMap(), gamma=new Uint8ClampedArray(4096)
for(let i=0;i<4096;i++)gamma[i]=255*(i<13?i*12.92/4095:1.055*Math.pow(i/4095,1/2.4)-.055)
const m=new Matrix4(),n=new Matrix3(),view=new Matrix4()
let vv=new Float32Array(10000)
export function raster(root,{size=360,width=size,height=size,scale=20,tilt=.15,yaw=0,focus=7,x=0,z=0,canvas=document.createElement('canvas'),outline=1,filter=null,art=false,rim="#86ddff",headY=12,flash=0,low=false}={}){
 const w=width|0,h=height|0
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 let buf=framebuffer.get(canvas)
 if(!buf||buf.img.width!==w||buf.img.height!==h){
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h)
  buf={ctx,img,depth:new Float32Array(w*h),col:new Uint32Array(img.data.buffer)}
  framebuffer.set(canvas,buf)
 }
 const {ctx,img,depth,col}=buf
 col.fill(0);depth.fill(-1e6)
 const tint=parseInt(rim.slice(1),16),cr=.25+((tint>>16)&255)*.00155,cg=.46+((tint>>8)&255)*.0017,cb=.54+(tint&255)*.0016
 const ct=cos(tilt),st=sin(tilt),cy=cos(yaw),sy=sin(yaw)
 view.set(cy,0,sy,-cy*x-sy*z,sy*st,ct,-cy*st,st*(cy*z-sy*x)-ct*focus,-sy*ct,st,cy*ct,-st*focus-ct*(cy*z-sy*x),0,0,0,1)
 root.updateWorldMatrix(true,true)
 root.traverseVisible(o=>{
  if(!o.isMesh||o.name==='shadow'||filter&&!filter(o))return
  const g=o.geometry,{position:p,color,normal}=g.attributes,ix=g.index?.array
  if(!p||!color||!ix)return
  m.multiplyMatrices(view,o.matrixWorld)
  const e=m.elements,l=n.getNormalMatrix(m).elements
  if(vv.length<p.count*6)vv=new Float32Array(p.count*6)
  const v=vv,a=p.array,c=color.array,b=normal?.array,inv=color.normalized?4095/255:4095
  for(let i=0,j=0;i<a.length;i+=3,j+=6){
   const X=a[i],Y=a[i+1],Z=a[i+2]
   v[j]=w*.5+scale*(e[0]*X+e[4]*Y+e[8]*Z+e[12])
   v[j+1]=h*.5-scale*(e[1]*X+e[5]*Y+e[9]*Z+e[13])
   v[j+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14]
   let intensity=inv,rim=0
   if(b){
    const u=b[i],t=b[i+1],k=b[i+2],nx=l[0]*u+l[3]*t+l[6]*k,ny=l[1]*u+l[4]*t+l[7]*k,nz=l[2]*u+l[5]*t+l[8]*k
    const len=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    const nd=(-.53*nx+.64*ny+.56*nz)*len
    if(art) {
     const s=nx*len,r=ny*len,front=max(0,nz*len),wrap=max(0,min(1,(nd+.23)*.9))
     const d=wrap*wrap*(3-2*wrap),f=1-front,velvet=f*f
     const kick=max(0,min(1,.3+.67*r+.52*Math.abs(s)))
     const side=max(0,min(1,.55+s))
     let edge=max(0,s*.89+r*.46);edge=edge*edge*edge;edge*=edge
     const shine=inv*((.13+.86*velvet)*kick*(.19+.53*velvet+flash*.75) + edge*(.46+.5*flash))
     const face=max(0,min(1,(v[j+1]-.5*h)/-scale+focus-headY+1.3))
     let spec=max(0,-s*.30+r*.34+front*.89)
     spec*=spec;spec*=spec;spec*=spec;spec*=spec
     const brass=c[i]>.47&&c[i+1]>.14&&c[i+2]<.16
     const glint=spec*inv*(brass?.36:.014)
     v[j+3]=gamma[min(4095,c[i]*inv*(.39+.075*r+1.04*d+.145*face)+shine*(1-side+side*cr)+glint)|0]
     v[j+4]=gamma[min(4095,c[i+1]*inv*(.42+.15*r+.87*d+.093*face)+shine*(.58+side*(cg-.58))+glint*.77)|0]
     v[j+5]=gamma[min(4095,c[i+2]*inv*(.59+.18*r+.69*d+.053*face)+shine*(.24+side*(cb-.24))+glint*.49)|0]
     continue
    }
    intensity*=.58+.17*ny*len+.7*max(0,nd)
    rim=inv*.18*max(0,(nx*.72+ny*.48-nz*.72)*len)
   }
   v[j+3]=gamma[min(4095,c[i]*intensity+rim*.36)|0]
   v[j+4]=gamma[min(4095,c[i+1]*intensity+rim*.75)|0]
   v[j+5]=gamma[min(4095,c[i+2]*intensity+rim)|0]
  }
  for(let i=0;i<ix.length;i+=3){
   const A=ix[i]*6,B=ix[i+1]*6,C=ix[i+2]*6
   const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1]
   const x0=max(0,floor(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
   if(x1<x0)continue
   const y0=max(0,floor(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)))
   if(y1<y0)continue
   const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,D=ex*fy-ey*fx
   if(D<.001&&D>-.001)continue
   const du=fy/D,dv=-ey/D,za=v[A+2],zb=v[B+2]-za,zc=v[C+2]-za
   for(let j=y0;j<=y1;j++){
    let u=du*(x0+.5-ax)-fx*(j+.5-ay)/D,t=dv*(x0+.5-ax)+ex*(j+.5-ay)/D
    for(let xx=x0,k=j*w+xx;xx<=x1;xx++,k++,u+=du,t+=dv){
     const f=1-u-t
     if(u<0||t<0||f<0)continue
     const zz=za+zb*u+zc*t
     if(zz<=depth[k])continue
     depth[k]=zz
     col[k]=0xff000000|((f*v[A+5]+u*v[B+5]+t*v[C+5])<<16)|((f*v[A+4]+u*v[B+4]+t*v[C+4])<<8)|(f*v[A+3]+u*v[B+3]+t*v[C+3])
    }
   }
  }
 })
 if(art&&outline){
  // Silhouette ink and localized occlusion, kept separate from the fast
  // battle path. Depth values are measured in world units.
  const tap=max(2,Math.round(scale*.15)),row=tap*w
  for(let j=1;j<h-1;j++)for(let k=j*w+1,end=k+w-2;k<end;k++){
   const z=depth[k]
   if(z===-1e6){
    const hits=(depth[k-1]>-1e6)+(depth[k+1]>-1e6)+(depth[k-w]>-1e6)+(depth[k+w]>-1e6)
    if(hits)col[k]=hits>1?0xbf2d1520:0x732d1520
    continue
   }
   const d=z+.31
   let count=(depth[k-1]>d)+(depth[k+1]>d)+(depth[k-w]>d)+(depth[k+w]>d)
   const contact=low?0:(depth[k-tap]>d)+(depth[k+tap]>d)+(depth[k-row]>d)+(depth[k+row]>d)
   if(count||contact){
    const shade=1-min(.38,.15*count+.044*contact)
    const b=col[k]
    col[k]=0xff000000|((((b>>16)&255)*(shade*.83+.17))<<16)|((((b>>8)&255)*shade)<<8)|((b&255)*(shade*.92+.08))
   }
  }
 }else if(outline)for(let i=w;i<depth.length-w;i++){
  if(depth[i]===-1e6&&(depth[i-1]>-1e6||depth[i+1]>-1e6||depth[i-w]>-1e6||depth[i+w]>-1e6))col[i]=0xd23a2116
 }
 ctx.putImageData(img,0,0)
 return canvas
}
