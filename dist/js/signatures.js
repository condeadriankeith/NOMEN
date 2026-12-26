// A shared silhouette and color language for combat and the entrance stage.
import {BOOK} from './codex.js'
import {HEROES} from './game-data.js'
const strokes=[
'M-9 6 Q-6 -3 1 -4 L8 -9 L6 -2 Q0 6 -9 6 M-6 9 L8 1 L0 7Z',
'M-2 -10 H2 L0 10Z M-2 -6 C-16 -5 11 3 7 7 L6 7 Q5 2 -2 -6Z',
'M0 -4 Q-4 -8 -10 -7 V5 Q-4 4 0 9 Q5 4 10 5 V-7 Q3 -8 0 -4 M0 -3 L1 6 L-1 6Z',
'M0 -10 A10 10 0 1 0 .01 -10 M0 -6 L4 0 L0 6 L-4 0Z',
'M-6 2 Q0 -7 6 2 Q11 11 0 8 Q-11 11 -6 2 M-9 0 Q-14 -9 -7 -6 L-6 -1Z M-4 -4 Q-7 -13 -1 -9 L0 -4Z M2 -4 L3 -10 Q10 -11 6 -4Z M7 -1 L9 -6 Q15 -6 10 0Z',
'M-6 0 Q-13 -13 -6 -10 L0 -1 Q3 -13 8 -10 Q12 -8 5 0 Q13 10 0 9 Q-13 9 -6 0',
'M5 -10 A10 10 0 1 0 10 6 Q-6 7 5 -10',
'M0 9 Q-10 5 -10 -5 L-3 -1 L0 -10 L3 -1 L10 -5 Q10 6 0 9',
'M0 -11 L9 0 L0 11 L-9 0Z M0 -6 L-4 0 L0 6 L4 0Z',
'M-5 0 Q1 -11 11 0 Q2 10 -5 0 L-11 6 V-6Z M5 0 a1 1 0 1 0 .01 0',
'M0 -11 L3 -5 L8 -8 L6 -2 L11 0 L5 3 L8 8 L2 6 L0 11 L-3 5 L-9 8 L-6 2 L-11 0 L-6 -3 L-8 -8 L-2 -6Z',
'M0 -10 Q-7 -1 -6 2 L-10 -2 Q-10 11 1 10 Q13 8 7 -6 L4 1Z',
'M-8 1 L-11 -4 L-2 -1 L-4 -9 L7 -1 L11 -3 Q9 10 0 9 Q-9 9 -8 1',
'M-8 -1 A8 8 0 0 1 8 -1 L0 11Z M-4 -1 H4 L0 5Z',
'M-8 8 Q-10 -5 9 -10 Q11 8 -6 8 L4 -4Z',
'M-1 -10 H1 L2 -3 L8 -7 L10 -4 L3 0 L10 4 L8 7 L1 3 V10 H-1 V3 L-8 7 L-10 4 L-3 0 L-10 -4 L-8 -7 L-1 -3Z',
'M-10 8 L-3 -10 L0 5 L10 -5 L7 8Z',
'M2 -11 L-9 2 H-1 L-4 11 L9 -3 H2Z',
'M0 -11 Q-16 9 0 10 Q16 9 0 -11 M-4 1 Q-5 6 0 7Z',
'M0 -10 A10 10 0 1 0 .01 -10 M0 -5 A5 5 0 1 1 -.01 -5',
'M-5 -10 L9 -5 L6 2 L1 0 L-3 11 L-7 9 L-3 -2 L-8 -4Z',
'M-10 2 Q-5 -13 6 -7 Q16 2 2 8 Q-6 11 -6 1 Q-2 -6 4 -2 L0 1 Q-2 5 5 3 Q10 -7 -3 -4Z',
'M-10 0 L-5 -9 H5 L10 0 L5 9 H-5Z M0 -5 L5 3 H-5Z',
'M-9 -6 Q0 -13 9 -6 L0 11Z M-3 -5 H1 L-1 -1Z M4 -3 L2 0 L0 -3Z',
'M-10 -10 H0 V0 H10 V10 H0 V0 H-10Z',
'M0 -10 A10 10 0 1 0 .01 -10 M-8 -5 Q0 0 -8 5 Q4 0 -8 -5 M8 -5 Q0 0 8 5 Q-4 0 8 -5',
'M-10 -6 L-4 0 L0 -9 L4 0 L10 -6 L7 7 H-7Z',
'M-9 10 Q-9 -6 10 -10 L7 -1 L2 1 L5 2 Q4 7 -4 6 L5 -5Z',
'M-11 -9 H7 V-5 H-11Z M-6 -2 H11 V2 H-6Z M-8 5 H5 V9 H-8Z',
'M-9 6 Q-6 3 -6 -2 A6 6 0 1 1 6 -2 Q6 3 9 6Z M-2 7 H2 Q0 13 -2 7',
'M0 -10 A10 10 0 1 1 -.01 -10 M-1 -7 H1 V0 L6 3 L5 5 L-1 1Z'
]
const cache=[]
export function signature(name){
 const i=BOOK[name]?.i??0
 return cache[i]??={i,path:new Path2D(strokes[i]),col:HEROES[name]?.color||'#91e5ff',accent:['#53ffdf','#ffda85','#fff4d3','#ffe987','#ff88eb','#c4f5ff','#f5a7ff','#ff95bc','#ff95ed','#7affe1','#ff8553','#ffda85','#fff36c','#ffabab','#efff71','#ffffff','#5cffff','#fff36c','#acfaff','#6eefff','#ffda85','#a4ff7a','#ffe998','#ffb263','#ffdfac','#eafa82','#ffbb50','#c3dcff','#ff6080','#7dfff0','#ffe085'][i]}
}
export function glyph(c,s,x,y,r,a,color){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r*.1,r*.1);c.fillStyle=color;c.fill(s.path,'evenodd');c.restore()
}
const {cos,sin,PI}=Math,T=PI*2
export function flare(c,x,y,r,color,intensity){
 c.save();c.globalAlpha*=intensity
 const grad=c.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'#fffbe8');grad.addColorStop(.26,color);grad.addColorStop(1,color+'00')
 c.globalCompositeOperation='lighter';c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
export function sweep(c,r,start,end,thickness,color){
 c.beginPath();c.arc(0,0,r,start,end)
 for(let k=13;k>=0;k--){let u=k/14,a=start+(end-start)*u,d=r-thickness*sin(u*PI);c.lineTo(d*cos(a),d*sin(a))}
 c.fillStyle=color;c.fill()
}
export function combat(c,a,t,x,y,unit,player){
 if(a.source.kind!=='hero'||t>.78)return
 const sig=signature(a.source.name),{col,accent,i}=sig
 const ult=a.key==='r',hit=a.type==='hit',heal=a.type==='heal',cast=a.type==='cast'&&a.key!=='attack'
 if(!hit&&!heal&&!cast&&a.type!=='shield'&&a.type!=='level')return
 const u=Math.min(1,t/(cast?(ult?.78:.52):.34)),v=1-(1-u)**3
 if(u>=1)return
 c.save();c.translate(x,y);c.globalAlpha=(a.source===player?1:.72)*(1-u*u)
 const r=unit*(cast?(ult?10:6):3.3)
 if(a.type==='level'||heal||a.type==='shield'){
  for(let j=0;j<4;j++)glyph(c,sig,cos(j*1.64+u)*r,(-u*2+sin(j*1.64+u)*.6)*r,r*(1-u)*.41,0,heal?'#9fffd2':accent)
 }else if(cast){
  const heading=Math.atan2((a.tz-a.z)*.819,a.tx-a.x)
  c.rotate(heading)
  flare(c,r*.45,0,r*1.65,col,(1-u)*.55)
  c.scale(1,.81)
  for(let j=0;j<(ult?4:2);j++){
   let start=v*3+j*PI*.9+i
   sweep(c,r*(.56+v*.67+j*.12),start,start+2.9,r*(1-u)*.18,j%2?accent:col)
   sweep(c,r*(.56+v*.67+j*.12),start+.65,start+2.9,r*(1-u)*.045,'#ffffff')
  }
  let count=ult?11:5
  for(let j=0;j<count;j++){
   const b=(j/count-.5)*(ult?T:3)+.21*v,dist=r*(.38+v*(.83+j%3*.25))
   glyph(c,sig,cos(b)*dist,sin(b)*dist,r*(.18+.04*(j%3))*(1-u*.64),-heading+sin(j+i)*u,j%2?accent:'#fffbe3')
  }
 }else{
  flare(c,0,0,r*1.38,col,(1-u)*.59)
  c.rotate(a.seed)
  for(let j=0;j<5;j++){
   c.rotate(T/5)
   c.fillStyle=j%2?accent:'#fffcea';c.beginPath()
   c.moveTo(r*v,-r*.09*(1-u));c.lineTo(r*v*(2.35-j*.2),0);c.lineTo(r*v,r*.09*(1-u));c.fill()
  }
 }
 c.restore()
}
export function decorate(c,a,t,r,L){
 const sig=signature(a.source.name)
 if(!a.key||a.source.kind!=='hero'||a.kind==='preview'||a.age<a.delay)return
 const {i,col,accent}=sig
 c.save();c.globalAlpha*=a.team===1?.63:.82
 if(a.shape==='circle'&&r>10){
  for(let j=0;j<3;j++){
   let phase=j*T/3+t*(2+i%4)+i
   sweep(c,r*.92,phase,phase+1.45,r*.068,accent)
   glyph(c,sig,cos(phase)*r*.82,sin(phase)*r*.82,Math.min(16,r*.19),phase+PI/2,'#fff6d8')
  }
 }else if(L>18&&a.shape!=='circle'){
  for(let j=0;j<6;j++){
   let q=(j/6+t*(1+i%3))%1,k=a.shape==='cone'?q:1
   let x=q*L,y=(j%2?-1:1)*r*k*.72
   glyph(c,sig,x,y,Math.min(13,r*.45)*sin(q*PI),sin(q*5+i)*.64,j%2?accent:'white')
  }
 }
 c.restore()
}
export function wake(c,s,x,y,x2,y2,t,scale){
 if(t>=.43)return
 const u=t/.43,L=Math.hypot(x2-x,y2-y),r=scale*3
 c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));c.globalAlpha=.84*(1-u)
 for(let j=-1;j<=1;j++){
  const end=L*Math.min(1,u*2)
  c.beginPath();c.moveTo(u*end*.6,j*r*.27)
  c.quadraticCurveTo(end*.6,r*j*1.6,end,r*j*.5)
  c.quadraticCurveTo(end*.4,r*j*.83,u*end*.6,j*r*.27)
  c.fillStyle=j===0?'#fff4d2':j<0?s.col:s.accent;c.fill()
  glyph(c,s,end*.76,r*j,r*.34,j+u*5,s.accent)
 }c.restore()
}
export function spectacle(c,s,t){
 const f=Math.min(1,t/2.4),a=sin(f*PI)
 if(f>=1)return
 c.save();c.globalAlpha=a*.9
 const {i,col,accent}=s
 for(let j=0;j<10;j++){
  const k=j/10,q=(k+f)%1,d=i*2+j*.4
  let x,y,r=.6,rot=d+f*4
  if([0,1,16,23,27].includes(i)){
   x=(q-.5)*23;y=-5+sin(q*T+f*3)*3.5;rot=cos(q*T+f*3)
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-2,y-rot*2,x-4,y-rot*2+.7);c.lineWidth=.04+(1-q)*.17;c.strokeStyle=j%2?accent:col;c.stroke()
  }else if([2,6,7,12,14,26,29].includes(i)){
   x=sin(d*6)*7;y=-q*16;r=sin(q*PI)*1.31;rot=sin(q*T+d)*.7
  }else if([3,8,9,10,22,30].includes(i)){
   x=cos(q*T)*8;y=-7+sin(q*T)*5;r=.54+.38*cos(q*T);rot=f*T
  }else if([4,5,19,20,21,24,25].includes(i)){
   x=cos(d*3)*q*10;y=-6+sin(d*3)*q*9;r=.25+q
  }else{
   x=sin(d*6)*9;y=18*q-17;rot=-.35;r=.25+.34*q
   c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y-3);c.strokeStyle=col;c.lineWidth=.08;c.stroke()
  }
  glyph(c,s,x,y,r,rot,j%2?accent:col)
 }
 c.restore()
}
