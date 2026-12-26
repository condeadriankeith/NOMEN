function hair(o,c,round=false,bob=false){
 const who=o.castName,blunt=['Paige','Oriel','Iris','April'].includes(who),silk=['Sola','Check','Corvin','Nell','Skim','Rivet','Nana Nix'].includes(who)
 const warm=tone(c,.69)
 ball(o,warm,0,.688,-.288,1.37,1.054,1.303)
 if(blunt){
  // Sculpted pageboy cut with a single connected fringe.
  const A=.96,end=TAU-A,rad=who==='Iris'?2.046:who==='Paige'?1.889:1.571
  const strand=(t,v)=>{
   const a=A+t*(end-A),y=-1.147+2.22*v-.146*cos(a*3)
   const r=rad-(rad-1.178)*v+.024*sin(32*a)
   return [r*sin(a),y,r*cos(a)-.087,.81+.21*v+.13*sin(a*12)]
  }
  patch(o,c,detail?60:23,6,strand)
  patch(o,warm,detail?60:23,2,(u,v)=>{const [x,y,z]=strand(u,0);return [x*(1-.53*v),y+.273*v,z*(1-.53*v)]},true)
  for(let k=0;k<=16;k++){
   const mid=k/16
   stroke(o,k%4===0?tone(c,1.89):warm,[.97,.67,.28,.01].map(t=>strand(mid,t).slice(0,3)),[.018,.026,.018,.011],.68)
  }
  for(let i=0;i<=10;i++){
   const a=(i-5)*.18,dx=sin(a),dz=cos(a)
   wrapped(o,i%4===1?tone(c,1.24):c,[[.298*dx,1.655,.299*dz],[1.083*dx,1.378,1.071*dz],[1.302*dx,.742,1.204*dz],[1.321*dx,.463-.07*sin(i*2),1.212*dz]],[.142,.276,.183,.088],.758,1.46)
  }
  return
 }
 if(silk){
  for(let s of [-1,1])for(let i=0;i<6;i++){
   const a=i*.451+.192,x=s*1.27*sin(a+.071),z=1.11*cos(a)-.229
   wrapped(o,i%3===0?tone(c,1.41):c,[[-.53,1.173,1.077],[.836*x,1.505,z*.762],[x*1.1,.888,z],[1.086*x,.306,-.61+.337*z],[.88*x,-.102,-1.204+.526*z]],[.094,.402,.364,.312,.126],.912)
  }
  for(const s of [-1,1])wrapped(o,c,[[s*.489,1.375,.862],[s*1.065,.771,.825],[s*1.177,.202,.507],[s*1.09,-.569,.576],[s*1.265,-.803,.71]],[.184,.275,.174,.079,.004],.66)
  return
 }
 if(round){
  for(let i=0;i<14;i++){
   const a=i*TAU/14,x=1.159*sin(a),z=1.078*cos(a),y=(z>.623?.95:.53)+.159*sin(6*a)
   const q=i%5===0?tone(c,.762):c
   ball(o,q,x,y,z,.543,.6,.527,0,a,.45*sin(a*4))
   const curls=Array.from({length:8},(_,k)=>{
    const h=k*.693,f=.579-k*.039
    return [x+f*sin(h)*cos(a)+.397*sin(a),y+f*cos(h),z+.41*cos(a)-f*sin(h)*sin(a)]
   })
   stroke(o,tone(c,1.34),curls,[.041,.079,.155,.171,.133,.136,.121,.006],1,2)
  }
  return
 }
 for(let i=0;i<16;i++){
  const a=i*TAU/16,x=sin(a),z=cos(a),front=z>.63
  const swish=front?.256:.108,y=front?.439:-.681-.265*cos(i*7)
  wrapped(o,i%5===0?tone(c,1.326):c,[[x*.531,1.519,z*.503],[x*1.113,1.301,z*1.021-.06],[x*1.325+swish*.61,.914,z*1.233-.083],[x*1.304+swish*.87,y+.211,z*1.234-.118],[x*1.419+swish,y,z*1.303-.166]],[.23,.416,.377,.213,.004],.88)
 }
}
