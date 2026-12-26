// NOMEN • mechanics-shaped stagecraft. World-space units, y points down.
// The illustrator's flat color accents stay legible at mobile resolution.
import {sweep,glyph} from './signatures.js'
const {PI,max,min,sin,cos,sqrt,abs}=Math,tau=2*PI
const lume='#fff6d5',brass='#eaba79'
const clamp=t=>min(1,max(0,t))
function arc(c,r,a,b,line,color){
 c.lineWidth=line;c.strokeStyle=color;c.beginPath();c.arc(0,0,r,a,b);c.stroke()
}
function ellipse(c,x,y,rx,ry,color,turn=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,tau);c.fill()
}
function line(c,x,y,xx,yy,w,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function glint(c,x,y,r,col=lume){
 c.fillStyle=col;c.beginPath()
 c.moveTo(x,y-r)
 c.quadraticCurveTo(x+.02*r,y-.04*r,x+.61*r,y)
 c.quadraticCurveTo(x+.02*r,y+.04*r,x,y+r)
 c.quadraticCurveTo(x-.02*r,y+.04*r,x-.61*r,y)
 c.quadraticCurveTo(x-.02*r,y-.04*r,x,y-r)
 c.fill()
}
function haze(c,x,y,r,col,intensity,aspect=1){
 c.save();c.translate(x,y);c.scale(1,aspect)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,col);g.addColorStop(.38,col+'87');g.addColorStop(1,col+'00')
 c.globalAlpha*=intensity;c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function gem(c,x,y,span,col,a){
 c.save();c.translate(x,y);c.rotate(a)
 c.fillStyle=col;c.beginPath();c.moveTo(0,-span);c.lineTo(span*.52,0);c.lineTo(0,span);c.lineTo(-span*.52,0);c.fill()
 c.fillStyle=lume;c.beginPath();c.moveTo(0,-span);c.lineTo(span*.52,0);c.lineTo(0,span*.23);c.fill()
 c.restore()
}
// A side-lit brass orrery. Open gaps keep the player's eyes on the face.
export function astrolabe(c,s,t,h,breathe,zoom,angle){
 const {i,col,accent}=s
 c.save();c.translate(0,-h*.57);c.scale(h/14,h/14)
 c.globalAlpha=1-zoom*.55
 haze(c,0,0,8.7,col,.51+.16*breathe,1.09)
 haze(c,-2.2,-2.1,5.3,'#ffae66',.24)
 haze(c,2.4,-2,4.9,accent,.29)
 c.save();c.rotate(.42+sin(t*.33)*.09)
 for(let j=-2;j<=2;j++){
  c.save();c.translate(j*1.28,0)
  const g=c.createLinearGradient(0,-9.9,0,5.5)
  g.addColorStop(0,accent+'00');g.addColorStop(.27,'#ffe6c329');g.addColorStop(1,accent+'00')
  c.fillStyle=g;c.beginPath();c.moveTo(-.1,-10);c.lineTo(.24+.23*sin(j*8+t*.48),-10)
  c.lineTo(1.4,5.5);c.lineTo(-.76,5.5);c.fill();c.restore()
 }
 c.restore()
 c.rotate(t*.025+angle*.19)
 for(let n=0;n<4;n++){
  c.rotate(PI/2)
  arc(c,5.93,.037,1.53,.021,'#ffdb9880')
  arc(c,6.22,.16,1.41,.013,'#ffdaaa82')
  sweep(c,6.26,.28,.95,.051,'#ffdd9aaa')
  for(let j=0;j<17;j++){
   const a=.072+j*.089,r=j%4?.062:.17
   line(c,6.08*cos(a),6.08*sin(a),(6.08-r)*cos(a),(6.08-r)*sin(a),j%4?.014:.03,'#ffe0a796')
  }
  gem(c,5.92,0,.32,brass,PI/2)
  glint(c,5.92,0,.43)
  c.save();c.rotate(.79)
  arc(c,5.66,-.21,.21,.027,'#ffe5b868')
  glyph(c,s,6.04,0,.31,PI/2,accent)
  c.restore()
 }
 c.rotate(-t*.09)
 for(let j=0;j<3;j++){
  c.rotate(tau/3)
  sweep(c,5.34,.17,1.97,.03,accent+'95')
  arc(c,5.1,.23,1.22,.018,'#fff5dc77')
  haze(c,4.92,.89,1.24,accent,.6)
  glint(c,4.92,.89,.33+.1*cos(t*3+j))
 }
 c.restore()
}
// A railway turntable with three beveled tiers and moving reflections.
export function turntable(c,s,t,off,angle,pulse,shadow,width,tilt){
 const {col,accent}=s,r=width
 c.save();c.translate(0,.02);c.scale(1,clamp(.135+tilt*.5))
 haze(c,0,0,r*1.53,col,.37+pulse*.35)
 const band=c.createLinearGradient(-r,0,r,0)
 for(const [p,color] of [[0,'#2e2228'],[.13,'#eebe76'],[.35,'#4c3a39'],[.42,'#ab7448'],[.69,'#f5ce8e'],[.83,'#6a3e2b'],[1,'#b78557']])band.addColorStop(p,color)
 ellipse(c,0,1.5,r*.96,r*.96,'#070f2182')
 ellipse(c,0,1.03,r,r,band);ellipse(c,0,.75,r,r,'#152239')
 ellipse(c,0,.34,r*.993,r*.993,'#25344a');ellipse(c,0,.17,r*.986,r*.986,band)
 const floor=c.createLinearGradient(0,-r,0,r)
 floor.addColorStop(0,'#6684a4');floor.addColorStop(.29,'#314f66');floor.addColorStop(.76,'#0d1c32');floor.addColorStop(1,'#15233a')
 ellipse(c,0,0,r*.98,r*.98,floor)
 arc(c,r*.91,0,tau,.073,band)
 arc(c,r*.745,0,tau,.046,'#ffe4a380')
 arc(c,r*.6,0,tau,.025,'#ffe4a340')
 c.save();c.rotate(t*.062+angle*.6)
 for(let i=0;i<48;i++){
  c.rotate(tau/48)
  if(i%4===0){
   gem(c,r*.832,0,.4,i%3?brass:accent,PI*.5)
   line(c,r*.745,0,r*.39,0,.019,'#ffdbab56')
   glint(c,r*.883,0,.27)
  }else line(c,r*.876,0,r*.87-(i%2?.25:.45),0,.034,'#f8d094b5')
 }
 c.restore()
 for(let i=0;i<2;i++){
  sweep(c,r*.954,t*.54+i*PI,t*.54+i*PI+1.4,.078,lume)
  sweep(c,r*.68,-t*.88+i*PI,-t*.88+i*PI+2.2,.085,accent)
 }
 haze(c,-.45,-1.1,5.7,accent,.39+.23*pulse)
 c.globalAlpha=shadow
 haze(c,off,.1,4.48,'#030a18',.91,.83)
 ellipse(c,off,.1,1.98,1.33,'#0006206e')
 c.restore()
}
export function motes(c,s,t,h,pulse,zoom){
 const {i,col,accent}=s
 c.save();c.globalCompositeOperation='lighter'
 for(let k=0;k<54;k++){
  const a=k*2.399+i+t*(.16+.02*(k%3))
  const life=(k*.218+t*(.066+.014*(k%4)))%1
  const x=cos(a)*(3.8+4.7*(k%7)/6),y=-life*(h+1)+sin(a)*.75
  const intensity=sin(life*PI)**2
  c.globalAlpha=intensity*(.42+.22*sin(t*3.1+k*2)+pulse*.24)*(1-.48*zoom)
  if(k%11===0){haze(c,x,y,.56,col,.64);glyph(c,s,x,y,.22,a,accent)}
  else if(k%3===0)glint(c,x,y,.08+.23*intensity,k%2?lume:accent)
  else ellipse(c,x,y,.015+.04*intensity,.026+.07*intensity,k%4?lume:accent,a)
 }
 c.restore()
}
function paint(c,progress,stroke,swipe,color,thick=1){
 const end=clamp(progress*1.87),start=clamp(progress*1.62-.62)
 function point(u,v){
  const b=sin(u*PI),x=(u*2-1)*9.2,y=-(4.3+swipe*3.7)-7.5*(u-.5)+sin(5.8*u-.5*stroke)*2.1
  return [x-v*.25,y+v*max(.01,b)*thick]
 }
 if(start>=end)return
 for(let j=0;j<17;j++){
  const p=j===0?0:(sin(j*43.37)*.38+cos(j*31.2)*.7),w=j===0?.62:.018+.05*abs(cos(j))
  const a=start+(end-start)*j%2*.01,b=end-(end-a)*abs(sin(j*4.33))*.17
  c.fillStyle=j===0?color:j%3?'#ffffe7bb':'#72dcfe'
  c.beginPath()
  for(let k=0;k<=18;k++)c.lineTo(...point(a+(b-a)*k/18,p+w))
  for(let k=18;k>=0;k--)c.lineTo(...point(a+(b-a)*k/18,p-w))
  c.fill()
 }
 for(let j=0;j<32;j++){
  const u=start+(end-start)*(j%19)/19
  const [x,y]=point(u,1.26*sin(j*519.3)*(1.2+.69*progress))
  ellipse(c,x,y,.036+.28*abs(sin(j*52)),.032+.077*abs(cos(j*42)),j%2?color:'#d7f6ff',-.39)
 }
}
function card(c,x,y,a,size,color,back,fold){
 c.save();c.translate(x,y);c.rotate(a);c.scale(size*max(.1,abs(cos(a*2))),size)
 c.fillStyle=color;c.fillRect(-.57,-.8,1.14,1.6)
 c.fillStyle=back;c.fillRect(-.47,-.71,.94,fold?.95:1.36)
 if(fold===2)for(let j=-2;j<3;j++)line(c,-.32,j*.15-.24,.32,j*.15-.24,.032,'#fff9eb')
 else if(!fold)gem(c,0,0,.37,color,0)
 c.restore()
}
function bolt(c,x,y,drop,col,gain){
 let px=x,py=y
 for(let j=1;j<=8;j++){
  const nx=x+sin(j*5)*1.4*cos(j*gain),ny=y+drop*j/8
  line(c,px,py,nx,ny,.19,col)
  line(c,px,py,nx,ny,.061,lume)
  px=nx;py=ny
 }
}
function tide(c,q,s,front){
 const {i,col,accent}=s
 const key=i===16?'#19b9be':i===19?'#0e91d8':col
 c.save();c.translate(0,front?-.51:-3.5)
 c.scale(1,i===9?.69:1)
 for(let j=0;j<3;j++){
  c.save();c.translate((q*21-12-j*5)*(front?-1:1),cos(q*6+j)*1.2)
  const r=sin(PI*q)*(3.26-j*.38)
  c.rotate(-.22+q*.55)
  sweep(c,r,2.04,6.13,r*.56,key);sweep(c,r,2.58,6.06,r*.14,accent)
  sweep(c,r*.84,2.42,5.96,r*.094,lume)
  for(let k=0;k<9;k++){
   const a=k*1.07+q*3,rr=r*(.8+.42*sin(k*3))
   c.save();c.translate(cos(a)*rr,sin(a)*rr)
   arc(c,.05+(k%3)*.13,0,tau,.041,accent);glint(c,.088,-.074,.093);c.restore()
  }
  c.restore()
 }
 c.restore()
}
// Release and flourish use the same motifs at different timings and scales.
export function signatureScene(c,s,q,h,front=false,small=false){
 if(q<=0||q>=1)return
 const {i,col,accent}=s,burst=sin(PI*q),v=1-(1-q)**3
 c.save();c.scale(h/14,h/14);c.globalAlpha*=min(1,burst*2.45)*(small?.56:1)
 if(front){c.translate(0,-.2);c.scale(.99,.39);c.globalAlpha*=.78}
 if(i===0){
  c.globalAlpha*=front?.87:1
  paint(c,q,2,0,front?'#2965ef':'#2762ed')
  if(!front){c.scale(-1,1);paint(c,clamp(q*1.47-.47),5,1,'#299ebc',.68)}
 }else if(i===1||i===15){
  // A needle pulls one long thread through alternating stitches.
  for(let j=0;j<(i===1?2:4);j++){
   c.beginPath()
   let x=0,y=0
   for(let k=0;k<91;k++){
    const u=clamp((1-q)*.4+q*1.54-k/92),a=u*8.42+j*.21
    x=sin(a)*7.55;y=-5.1+sin(a*2+.8)*3.18-2*u+j*.21
    if(k===0){glyph(c,s,x,y,.78,a+.5,lume);haze(c,x,y,1.2,accent,.49)}
    c.lineTo(x,y)
   }
   c.strokeStyle=j%2?accent:col;c.lineWidth=j%2?.047:.104;c.stroke()
  }
 }else if([2,5,22,27].includes(i)){
  for(let k=0;k<11;k++){
   const f=(k/11+q)%1,a=f*tau+.02*k
   const x=sin(a)*7.3,y=-f*13.7+cos(tau*f*2)
   c.globalAlpha=sin(PI*f)*burst*(front?.58:1)
   if(i===27)glyph(c,s,x,y,1.03,a*.72,k%3?col:'#9eaad7')
   else card(c,x,y,a*.73+q,1.09,lume,i===5?k%2?col:'#233756':i===2?'#d9b893':'#65389a',i===22?1:i===2?2:0)
  }
 }else if([3,8,10,13,26,29,30].includes(i)){
  c.translate(0,-6.48)
  const num=i===30?12:9
  for(let j=0;j<num;j++){
   const a=tau*(j/num+q*.32),r=(2.9+4.3*v)*(.84+.16*cos(3*a+q))
   const x=cos(a)*r,y=sin(a)*r
   c.save();c.translate(x,y);c.rotate(a+q*5)
   if(i===8)gem(c,0,0,1.67,['#ff7488','#55dfd6','#ffcf45','#94bfff'][j%4],a)
   else if(i===3){c.scale(max(.17,abs(cos(3*a))),1);ellipse(c,0,0,.85,.85,'#c67932');arc(c,.69,0,tau,.096,lume);gem(c,0,0,.44,accent,.56)}
   else if(i===10){gem(c,0,0,1.68,brass,PI/2);sweep(c,r*.11,-1.3,3.5,.27,lume)}
   else if(i===30){line(c,-1,0,.48,0,.05,lume);gem(c,.44,0,.33,col,PI/2)}
   else glyph(c,s,0,0,.88,a,kColor(j,col,accent))
   glint(c,.4,-.38,.43)
   c.restore()
   sweep(c,r,a-.62,a,.043,'#fff4d39e')
  }
  if(i===30){
   arc(c,6.5,0,tau,.071,accent)
   line(c,0,0,6*cos(v*12),6*sin(v*12),.12,lume)
   line(c,0,0,4.3*cos(v*2),4.3*sin(v*2),.13,accent)
  }
 }else if(i===4||i===20||i===24){
  for(let a of [-1,1]){
   c.save();c.translate(5.38*a,-6.2);c.scale(a,1)
   const y=4.9*(1-q)
   if(i===4){
    haze(c,0,-y,3.2,col,.65);glyph(c,s,0,-y,2.45*burst,.32,accent)
    for(let j=0;j<3;j++)sweep(c,2.68+j*.56,.18+q*1.1,2.26+q*1.1,.22,lume)
   }else if(i===20){
    c.rotate(q*3)
    for(let j=0;j<7;j++){c.save();c.translate(0,j*.72-4.1);c.scale(.53,1);arc(c,.49,0,tau,.093,j%2?accent:brass);c.restore()}
   }else{
    c.rotate(-.47)
    for(let k=0;k<10;k++){
     c.fillStyle=k%2?lume:'#273349';c.fillRect((k%2)*1.09,y-5+Math.floor(k/2)*1.09,1.09,1.09)
    }
   }
   c.restore()
  }
 }else if(i===9||i===16||i===19){
  tide(c,q,s,front)
  if(i===9||i===19)for(let k=0;k<4;k++)glyph(c,s,(k*5+q*13)%19-9,-(4+sin(q*11+k)*3),.68,cos(k+q*8),i===9?'#ff9346':lume)
 }else if(i===17||i===28||i===18){
  for(let k=0;k<32;k++){
   const x=8.42*sin(k*71),y=((k*.678+q*2)%1)*17-16
   if(i===18){
    line(c,x,y,x+.68,y-1.49,.041,k%2?lume:col)
    if(k%4===1)glyph(c,s,x,y,.27,.4,accent)
   }else if(i===28){
    const w=.7+1.63*cos(k+q*23)**2
    c.fillStyle=k%3?col:accent;c.fillRect(x-w*.5,y,w,.034+.11*abs(sin(k*9)))
   }else if(k%9===0)bolt(c,x,-15,14*(.77+.23*cos(k)),col,q*12+k)
  }
 }else if(i===23||i===25){
  for(let k=0;k<3;k++){
   const f=clamp(q*1.5-k*.24),x=(f*2-1)*8.72,y=-sin(f*PI)*(k===0?11.7:5.6)-1.57
   if(i===23){c.save();c.translate(x,y);arc(c,1.3,0,tau,.11,col);glyph(c,s,0,0,.93,f*12,lume);c.restore()}
   else{ellipse(c,x,y,.66,.66,accent);glyph(c,s,x,y,.61,f*13,'#829836')}
   for(let j=0;j<3;j++)line(c,x-1,y+j*.22,x-3.12,y+j*.11+cos(f*PI)*2,.06,lume)
  }
 }else{
  // Bubbles, lilies, leaves, splashes of flame and streaming dust.
  for(let k=0;k<17;k++){
   const f=(q+.157*k)%1,a=k*4.928+f*3.7
   let x=sin(a)*7.2,y=-f*14,r=.28+.81*sin(PI*f)
   if(i===21){x=cos(a)*9*(1-f)+2;y=-6+sin(a)*8*(1-f)}
   if(i===7||i===14){x=cos(a)*(.6+f*7);y=-1-f*11}
   if(i===12||i===11){x=sin(k*11)*6.4+sin(f*8);r*=1.35}
   c.globalAlpha=burst*sin(PI*f)*(front?.69:1)
   haze(c,x,y,1.8,r>.66?col:accent,.42)
   glyph(c,s,x,y,r,(i===12||i===11)?.31*sin(a):a*.59,kColor(k,col,accent))
   if(k%3===0)glint(c,x+.29,y-.76,.32)
  }
 }
 c.restore()
}
function kColor(k,c,a){return k%3===0?lume:k%3===1?c:a}
export function contact(c,s,t,punch,h){
 if(t<=0||t>=1)return
 c.save();c.scale(h/14,h/14)
 const {col,accent}=s
 const f=1-(1-t)**3
 c.globalAlpha=1-t
 haze(c,0,-.6,6.36,col,.8,.48)
 c.save();c.scale(1,.19)
 arc(c,1+6*f,0,tau,.18*(1-t)+.03,accent)
 for(let j=0;j<6;j++){const k=tau*j/6+t*1.6;sweep(c,1+6*f,k,k+.76,.47,lume)}
 c.restore()
 c.globalCompositeOperation='lighter'
 for(let i=0;i<23;i++){
  const a=i*2.4,d=(2.4+i%7)*f
  const x=cos(a)*d,y=sin(a)*d*.2-sin(t*PI)*(i%6+.71)*(punch?1.67:.91)
  c.globalAlpha=(1-t)**1.4
  if(i%3)glint(c,x,y,.22+i%4*.081,i%2?lume:accent)
  else glyph(c,s,x,y,.57*(1-t)+.2,a+t*4,i%2?accent:lume)
 }
 c.restore()
}
