// NOMEN • Hand-cut patterns and signature props.
// All pieces share the animated joint's vertex buffers, including the embroidery.
// Cloth panels use continuous cross-sections so they read gracefully from the back.
const {sin,cos,PI,abs,sqrt,pow,min,max}=Math, TAU=PI*2, sides=[-1,1]
const mix=(a,b,t)=>a+(b-a)*t, polar=(a,r,y,z=1)=>[sin(a)*r,y,cos(a)*r*z]
const gild=0xffca59,glint=0xffebac,wine=0x841931,teal=0x175a68,coal=0x1d1729,scarlet=0xed3d35
const clear=(...os)=>{for (let o of os)delete o.raw}
export function embellish(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w},
 {THREE:T,sculpt,joint,part,ball,box,cyl,ring,bar,line,fold,gem,tassel,bow,ink,blue,ivory,amber,gold,red,copper,sea,pink,silver,plum,white,navy,green}){
 const arms=[[p,1],[l,-1]],legs=[[b.getObjectByName('legR'),1],[b.getObjectByName('legL'),-1]]
 const v3=([x,y,z])=>new T.Vector3(x,y,z)
 function patch(o,c,n,m,at,flip=false,shade=null){
   let xyz=[],tri=[]
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     xyz.push(...at(i/n,j/m))
     if(i<n&&j<m){
       const a=j*(n+1)+i,d=a+n+1
       if(flip)tri.push(a,a+1,d,d,a+1,d+1)
       else tri.push(a,d,a+1,d,d+1,a+1)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals()
   part(o,g,c,0,0,0,1,1,1)
   if(shade){
     const C=o.raw.C
     let k=C.length-xyz.length
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       let f=shade(i/n,j/m)
       C[k++]*=f;C[k++]*=f;C[k++]*=f
     }
   }
 }
 function pipe(o,c,r,points,res=points.length*2,closed=false){
   const path=new T.CatmullRomCurve3(points.map(v3),closed)
   part(o,new T.TubeGeometry(path,res,r,6,closed),c,0,0,0,1,1,1)
 }
 // Decorative inlaid stripe, draped exactly over an existing panel.
 function band(o,c,at,a,d,n=64,bias=.019){
   patch(o,c,n,2,(u,v)=>{
     const [x,y,z]=at(u,mix(a,d,v)),f=1+bias
     return [x*f,y,z*f]
   })
 }
 function hem(o,c,r,at,y=1,n=64){
   pipe(o,c,r,Array.from({length:n},(_,i)=>at(i/n,y)),n,true)
 }
 function skirt(o,c,top,low,r0,r1,n,amp,trim,opt={}){
   const {depth=.92,cut=.12,twist=.18,tilt=.12,bulge=0,phase=.24,exp=1}=opt
   const at=(u,v)=>{
     const a=u*TAU+phase+twist*v,t=u*TAU*n
     const r=r0+(r1-r0)*pow(v,exp)+sin(v*PI)*bulge+amp*(.63*cos(t)-.37*cos(t*2))*(.22+.78*v)
     return [sin(a)*r,mix(top,low,v)+v*(cut*cos(t)+tilt*sin(a*2+.9)),cos(a)*r*depth]
   }
   patch(o,c,n*8,8,at,false,(u,v)=>.74+.24*v+.11*cos(u*n*TAU))
   if(trim)hem(o,trim,.049,at,1,n*7)
   return at
 }
 function mantle(o,c,top,low,r0,r1,arc,pleat,trim,sail=1){
   const at=(u,v)=>{
     const a=(u-.5)*arc,t=8*a+v,r=mix(r0,r1,v)+sin(t)*pleat
     return [sin(a)*r+.38*sin(4*v)*v,mix(top,low,v)+(.23*cos(t*1.4)+1.1*a*a/(arc*.5)**2)*v,-cos(a)*r*.72-.32-v*sail]
   }
   patch(o,c,48,10,at,true,(u,v)=>.69+.28*v+.11*sin(u*arc*8+v))
   if(trim){
     pipe(o,trim,.053,Array.from({length:49},(_,i)=>at(i/48,1)),48)
     for(let side of [0,1])pipe(o,trim,.042,Array.from({length:9},(_,i)=>at(side,i/8)))
   }
   return at
 }
 // Tapered convex silk, leaf or feather. The ridge along the spine is smooth.
 function plume(o,c,points,width,thick=.17,curve=.4,angle=0){
   const axis=new T.CatmullRomCurve3(points.map(v3)),pts=[]
   for(let i=0;i<=12;i++)pts.push(axis.getPoint(i/12))
   patch(o,c,8,12,(u,v)=>{
     const i=Math.round(v*12),P=pts[i],t=pts[min(12,i+1)].clone().sub(pts[max(0,i-1)]).normalize()
     const side=new T.Vector3(-t.y,t.x,0).normalize().applyAxisAngle(t,angle)
     const top=t.clone().cross(side)
     const r=.012+sin(v*PI)**.64*(1+(v-.5)*curve)
     return P.clone().addScaledVector(side,r*width*cos(u*TAU)).addScaledVector(top,thick*r*sin(u*TAU)).toArray()
   },true,(u,v)=>.72+.19*sin(PI*v)+.12*cos(TAU*u))
 }
 function flash(o,c,x,y,z,r,n=4){
   for(let j=0;j<2*n;j++){
     let pt=i=>[x+r*sin(PI*i/n)*(i%2?.37:1),y+r*cos(PI*i/n)*(i%2?.37:1),z]
     fold(o,c,[x,y,z+r*.24],pt(j+1),pt(j))
   }
 }
 function puff(o,s,c,r=1,len=1.95,trim=gild){
   const at=(u,v)=>{
     const a=TAU*u,r0=.21+.46*v+r*pow(sin(v*PI),.64)*(.63+.067*sin(a*7+v*2))
     return [s*(.06+.64*v)+r0*sin(a),.37-len*v-.07*cos(a*4),.21*v+r0*.88*cos(a)]
   }
   patch(o,c,42,10,at,false,(u,v)=>.91+.15*cos(u*TAU*7+2*v))
   hem(o,trim,.065,at,1,42)
 }
 function cockade(o,c,x,y,z,r){
   for(let i=0;i<7;i++){
     const a=TAU*i/7
     ball(o,c,x+sin(a)*r*.53,y+cos(a)*r*.53,z,.31*r,.56*r,.19*r,.19,0,-a)
   }
   ball(o,gild,x,y,z+.08,r*.36)
 }
 function filigree(o,c,x,y,z,r){
   for(const s of sides)pipe(o,c,.038,[[x,y,z],[x+s*.7*r,y+.54*r,z],[x+s*.73*r,y+.92*r,z],[x+s*.39*r,y+.89*r,z],[x+s*.48*r,y+.64*r,z]])
   gem(o,glint,x,y+r*1.03,z,.16*r,.49*r,.081)
 }
 switch(name){
 case 'Tess':{
   clear(suit,hand)
   for(const [arm,s] of arms)puff(arm,s,ivory,.85,1.68,gold)
   // A gathered pincushion, every button set into its own seam.
   const at=(u,v)=>{
     const a=u*TAU,phi=v*PI,r=1.01*(1-v)+2.27*pow(sin(phi),.59)+.13*sin(phi)*cos(a*8)
     return polar(a,r,1.78-3.56*v+.13*sin(2*a),.95)
   }
   patch(suit,0xbf132b,72,20,at,false,(u,v)=>.83+.12*cos(u*TAU*8)+.13*sin(v*PI))
   for(let j=0;j<8;j++){
     const a=j*PI/4
     pipe(suit,wine,.05,Array.from({length:15},(_,k)=>at((j+.5)/8,k/15)),16)
     for(let f of [.34,.63]){
       const u=(j+.2)/8+(f-.5)*.1,[x,y,z]=at(u,f)
       ball(suit,ivory,x,y,z,.31,.33,.118,f>.5?.4:-.35,TAU*u)
     }
   }
   for(const [u,v,r] of [[.048,.25,.69],[.936,.36,.54],[.09,.61,.46],[.55,.44,.65]]){
     const [x,y,z]=at(u,v),q=joint(suit,'button',x,y,z)
     q.rotation.set((v-.5)*1.7,u*TAU,.2,'YXZ')
     cyl(q,coal,0,0,.061,r,r,.19,24,PI/2)
     ring(q,copper,0,0,.165,.93*r,.058,0)
     for(const s of sides)for(const d of sides)ball(q,0x59362d,s*.31*r,d*.31*r,.164,.076)
     for(const s of sides)bar(q,red,[-.31*r,s*.31*r,.205],[.31*r,-s*.31*r,.205],.029)
   }
   for(let i=0;i<3;i++){
     const at=(u,v)=>polar(u*TAU,1.36+.09*i+.1*v,2.66+i*.56+.48*sin(TAU*u+i*2.54)-.57*v)
     patch(b,0xffbe34,36,3,at)
     for(let j=-6;j<=6;j++)bar(b,coal,at(j/32,0),at(j/32,j%2?.26:.47),.029)
   }
   bar(hand,silver,[-.34,-4.64,0],[1.21,4.12,0],.014,.126)
   ring(hand,silver,1.26,4.38,0,.28,.092,0)
   pipe(hand,0xce2035,.051,[[1,4.51,.35],[1.28,4.35,-.14],[2,2.31,-.43],[2.05,-2.8,-.39],[.28,-4.57,-.69],[-2.99,-4.97,-.73],[-3.66,-4.85,-.94],[-3.13,-4.68,-1.11],[-2.58,-5.01,-.94]],50)
   break
 }
 case 'Paige':{
   clear(other,hand,suit,tr)
   mantle(tr,0x46213c,3.59,-2.42,1.62,2.75,3,.185,gold)
   // A turning page, curled under rather than a flat rigid cone.
   for(let j=0;j<3;j++){
     const paper=skirt(suit,[0xd6a776,0xf2d3a0,ivory][j],1.49,-1.55+j*.48,1.11,3.08-.23*j,12,.104,0xad764c,{cut:.11,twist:.33,bulge:.28,phase:.27*j})
     if(j===2)for(let i=0;i<12;i++){
       const u=(i+.5)/12
       const pt=(u,v)=>paper(u,v).map((n,k)=>k===1?n:n*1.018)
       fold(suit,copper,pt(u-.021,.92),pt(u,.72),pt(u+.021,.92))
       for(const v of [.61,.66])pipe(suit,copper,.014,[pt(u-.018,v),pt(u,v),pt(u+.018,v)],4)
     }
   }
   plume(suit,wine,[[.42,1.42,1.08],[.84,-.41,2.75],[1.26,-3.3,2.41],[1.53,-4.14,2.88]],.39,.066)
   flash(suit,gild,1.28,-2.96,2.49,.27)
   // Open, layered leaves and tooled leather binding.
   for(const s of sides){
     const page=(u,v,k)=>[s*u*1.64,.15+k*.074+.53*u+.181*sin(u*PI)+v*.84,1.54-2.23*v]
     patch(other,0x512139,10,4,(u,v)=>page(u*1.09,v*1.08,-1),s===1)
     for(let k=0;k<5;k++)patch(other,[0xc19a5e,white,0xe2bb84,ivory,white][k],12,4,(u,v)=>page(u*(1-.016*k),v,k),s===1)
     for(let i=0;i<6;i++)pipe(other,copper,.018,[.12,.31,.61,.86].map(u=>page(u,.2+.11*i,4.3)),9)
     for(const v of [0,1.08])pipe(other,gild,.055,[0,.3,.75,1.09].map(u=>page(u,v,-1)),9)
     pipe(other,gild,.049,[0,.5,1.08].map(v=>page(1.09,v,-1)))
     for(let k=0;k<3;k++)flash(other,gild,.51*s+k*.28*s,1.58+.6*sin(k+2*s),.73,.09+.065*k)
   }
   bar(hand,gold,[-.28,-.99,0],[.37,1.39,0],.02,.14)
   const quill=[[.37,1.36,0],[.82,3,.1],[1.71,4.41,.14],[1.65,5.73,.17]]
   plume(hand,0xbb1638,quill,.75,.124,.92);pipe(hand,0xff9467,.051,quill.map(([x,y,z])=>[x,y,z+.107]),25)
   for(const s of sides) for(let i=0;i<5;i++){
     let t=i/5
     plume(hand,s>0?0xde2b42:0xe14231,[[.46+t,1.71+2.66*t,.1],[.44+t+.44*s,2.04+2.78*t,.18],[.51+t+s*.893,2.77+2.66*t,.14]],.187,.067)
   }
   break
 }
 case 'Penny':{
   const q=h.getObjectByName('coinHat')
   for(const [o,x,y,z,r,cap] of [[q,0,0,0,2.33,true],[hand,.53,.88,.43,1.22,false],[other,-.23,.92,.32,.91,false]]){
     const at=(a,f,l)=>cap?[sin(a)*f*r,l*r,cos(a)*f*r]:[x+sin(a)*f*r,y+cos(a)*f*r,z+l*r]
     for(const s of sides)ring(o,glint,...at(0,0,s*.161),r*.87,.056,cap?PI/2:0)
     for(let i=0;i<24;i++)bar(o,0xbd6619,at(i*PI/12,1,-.138),at(i*PI/12,1,.138),.04)
   }
   for(const [a,s] of arms)puff(a,s,0x5c2040,.8,1.83,ivory)
   for(const s of sides){
     pipe(suit,gild,.061,[[s*.66,2.22,-.93],[s*1.24,1.69,.44],[s*1.99,1,.44],[s*2.07,.58,.62],[s*2.59,-.16,-.29],[s*2.32,-1.03,-.92]])
     pipe(suit,gild,.057,[[s*2.57,-.16,-.29],[s*2.69,.16,-.64],[s*2.59,.71,-1.82],[s*2.06,1.28,-2.34]])
   }
   break
 }
 case 'Fen':{
   clear(tr,suit)
   mantle(tr,0x52204e,3.71,-3.81,1.8,3.49,3.03,.19,0xf4cd92)
   skirt(suit,0x719fa2,1.49,-1.29,1.23,2.16,9,.19,ivory,{bulge:.21,tilt:.19})
   for(const [a,s] of arms){
     puff(a,s,0xe5515f,.84,2.11,0xfca583)
     const paw=b.getObjectByName(s>0?'pawR':'pawL')
     const hue=s>0?0x6b3db7:0xe75385
     plume(h,hue,[[s*.91,1.34,0],[s*2.65,2.51,-.42],[s*4.73,1.16,-1.31],[s*6.07,1.85,-1.54]],.53,.29,.61)
     for(let i=0;i<16;i++){
       const at=j=>[s*2.41+1.14*sin(j*PI/8),1.27+1.02*cos(j*PI/8),2.548]
       bar(paw,0xffd98a,at(i),at(i+.49),.041)
     }
     for(let i=-1;i<=1;i++){
       const x=s*(2.42+i*.86)
       plume(paw,ivory,[[x,2.43,2.28],[x+.06,2.49,2.99],[x-.17,2.06,3.68]],.41,.36,-1)
     }
   }
   break
 }
 case 'Hocus':{
   clear(tr)
   for(const s of sides){
     plume(tr,0xb41137,[[s*.71,3.31,-.71],[s*1.57,.62,-1.16],[s*1.87,-2.34,-2.31],[s*2.89,-4.72,-1.97]],.693,.115,1)
     plume(h,ivory,[[s*.36,.95,.61],[s*1.31,2.96,.81],[s*1.47,4.1,1.16],[s*1.18,4.57,1.38]],.575,.39)
     plume(h,pink,[[s*.81,1.53,1.21],[s*1.38,3.37,1.38],[s*1.42,4,1.53]],.22,.095)
   }
   ring(suit,gild,0,-1.16,0,1.55,.059);ring(suit,gild,0,.72,0,2.05,.047)
   flash(suit,gild,1.43,-.11,1.17,.225)
   for(let k=0;k<7;k++)bar(hand,gild,[.21*k,0+.57*k,.03],[.21*k+.042,.11+.57*k,.036],.184,.184)
   break
 }
 case 'Snooze':{
   clear(suit);suit.clear()
   for(let j=0;j<3;j++){
     const at=skirt(suit,[0x645892,0x7970b0,0x8a7ab9][j],3.34-j*.09,-2.08+1.21*j,1.31+j*.23,2.92-.19*j,8,.14,0xb79bd0,{twist:-.12*j,tilt:.29,cut:.063,bulge:.28})
     for(let k=0;k<6;k++){
       const u=(k+.26*j)/6,q=joint(suit,'starlight',...at(u,j===2?.71:.875))
       q.rotation.y=u*TAU
       flash(q,glint,0,0,.15,j===2?.47:.29,5)
     }
   }
   const cushion=(u,v)=>[.54+1.87*u-.34*v,2.24+.49*u+1.05*v,2.47+.52*(1-u*u)*(1-v*v)]
   patch(b,ivory,14,12,(u,v)=>cushion(u*2-1,v*2-1),true)
   for(const s of sides){
     pipe(b,0xdeae61,.043,[-1,-.31,.32,1].map(u=>cushion(u,s)))
     pipe(b,0xdeae61,.043,[-1,-.31,.32,1].map(v=>cushion(s,v)))
     tassel(b,gold,...cushion(s,-1),.56)
   }
   flash(b,glint,.54,2.21,3,.31,5)
   for(const [a,s] of arms)puff(a,s,0x9585bf,1.18,2.23,0xf3d7b3)
   break
 }
 case 'Oriel':{
   clear(suit,hand)
   const at=skirt(suit,coal,1.73,-5.02,1.18,1.95,13,.113,0xcc8554,{depth:.84,tilt:.06,twist:.37})
   band(suit,0x9b4f39,at,.964,.972)
   for(const [a,s] of arms){
     const q=a.getObjectByName('wing'+s)
     clear(q)
     // The sleeve is a continuous butterfly wing with a veined ivory leading edge.
     const wing=(u,v)=>{
       const t=v*2.47-.19,scallop=pow(sin(v*PI*7),2)
       const d=4.52+.47*sin(t*2+.1)+.25*scallop
       return [s*(.16+d*u*cos(t*.76)),.17+u*(1.25-d*sin(t*.77)-2.13*v)-1.72*v,-.13-.41*u-.31*v+.17*sin(v*PI*7)*u+.31*sin(u*PI)]
     }
     const field=(u,v,base=0)=>{const [x,y,z]=wing(u,v);return [x,y,z+base]}
     patch(q,coal,10,56,wing,s<0,(u,v)=>.96-.22*cos(v*TAU*3))
     for(const side of sides){
       const dy=.071*side
       patch(q,ivory,11,23,(u,v)=>field(.08+u*.85,v*.509+.018,dy),s<0)
       for(let j=0;j<=3;j++){
         const ray=Array.from({length:7},(_,i)=>field(.08+i*.144,.06+j*.145*(.61+.39*i/6),dy*1.29))
         pipe(q,coal,j? .045:.076,ray)
       }
       for(let j=0;j<7;j++){
         const y=(j+.48)/7
         const pt=field(.793,y,dy*2)
         ball(q,j<4?coal:j===5?0xec5438:ivory,...pt,j===5?.53:.28,j===5?.38:.21,.109,0,.1,s*(.17-y*1.21))
         if(j===5)ball(q,coal,pt[0],pt[1],pt[2]+side*.06,.29,.19,.11,0,0,-s*.6)
       }
     }
     const rim=Array.from({length:57},(_,k)=>field(1,k/56))
     pipe(q,0xda8243,.046,rim,60)
     const hook=field(.84,.9)
     tassel(q,scarlet,...hook,1.78)
   }
   pipe(hand,green,.087,[[-.24,-1,0],[0,0,0],[.62,2.91,0],[1.71,5.2,0]])
   plume(hand,green,[[.6,2.88,0],[.18,4.37,-.1],[-.57,5.44,0]],.313,.134)
   for(let i=0;i<6;i++){
     let a=TAU*i/6
     plume(hand,i%2?pink:0xf48a9d,[[1.71,5.04,0],[1.71+sin(a)*.71,6.04,cos(a)*.59],[1.69+sin(a)*1.63,6.54+sin(i)*.32,cos(a)*1.59]],.42,.19,1.3,a)
   }
   for(let i=0;i<3;i++){const x=1.68+(i-1)*.31;bar(hand,gild,[1.72,5.37,0],[x,6.68,.04],.034);ball(hand,gild,x,6.68,.04,.106)}
   break
 }
 case 'Vitra':{
   const a=h.getObjectByName('lamp')
   clear(a,suit,hand)
   // Curved stained-glass lantern and matching swept, asymmetrical brim.
   const palette=[0xbf266c,0xf44740,0x36c4bc,0x6342b1,0xed4a32,0xffd61b,0xde2764,0x32ada4]
   const cone=(u,v)=>{let t=u*TAU,r=1.72*pow(max(.001,1-v),1.15);return [-v*v+sin(t)*r,v*4.61,r*cos(t)]}
   const brim=(u,v)=>{let t=u*TAU,r=1.56+1.28*v;return [sin(t)*r,.06+.42*sin(t+.82)*v*v+.22*v*v,cos(t)*r]}
   const gown=(u,v)=>{
     let t=TAU*u+.12*v,r=1.02+sin(1.5*v)*1.92
     return [r*sin(t),1.53-v*3.04+.96*v*sin(t-.93),r*cos(t)]
   }
   for(const [o,at] of [[a,cone],[a,brim],[suit,gown]]){
     const flag=at===cone
     patch(o,amber,64,12,at,flag,(u,v)=>.91+.11*cos(16*u*TAU))
     hem(o,gild,.093,at)
     if(at===brim){hem(o,0xd96126,.046,at,.838);continue}
     const n=flag?9:16,rows=flag?2:3
     for(let k=0;k<rows;k++)for(let i=0;i<n;i++){
       const u=(i+.5*(k%2))/n,v=(k+1)/(rows+1),dh=.83/(rows+1)
       const pt=(u,v)=>{const p=at(u,v);return [p[0]+.034*sin(u*TAU),p[1],p[2]+.034*cos(u*TAU)]}
       const P=pt(u,v),col=palette[(i+3*k)%8]
       P[0]+=.111*sin(u*TAU);P[2]+=.111*cos(u*TAU)
       const corners=[pt(u-.424/n,v),pt(u,v+dh*(flag?.83:1)),pt(u+.424/n,v),pt(u,v-dh*.92)]
       for(let j=0;j<4;j++)fold(o,j===2&&i%3===0?0xffdb77:col,P,corners[j],corners[(j+1)%4])
     }
   }
   const staff=[[0,-4.76,0],[0,0,0],[.44,4.15,0],[.31,6.23,0]]
   pipe(hand,coal,.14,staff)
   for(let k=0;k<4;k++)ring(hand,gold,.41,4.17+k*.14,0,.22,.05)
   plume(hand,coal,[[.44,4.19,0],[.69,5.33,.15],[.41,5.96,.2],[.29,6.57,0]],.42,.49,-1)
   ball(hand,coal,.27,6.57,.04,.67,.57,.62)
   for(const s of sides){
     bar(hand,coal,[.27+.33*s,6.87,0],[.19+s*.81,7.69,0],.306,.025)
     gem(hand,sea,.27+s*.274,6.57,.59,.102,.187,.099,0,0,-s*.4)
   }
   pipe(hand,coal,.088,[[.32,4.51,0],[1.24,4.97,0],[1.24,6.49,0],[1.97,6.96,0],[2.51,6.3,0],[2.04,5.88,.05],[1.75,6.03,0]],32)
   ring(hand,gild,2.07,5.71,0,.22,.064,0)
   ball(hand,pink,2.09,5.02,0,.59)
   for(let i=0;i<10;i++)gem(hand,palette[i%8],2.09+.552*sin(i*PI/5),5.02,.552*cos(i*PI/5),.186,.412,.108,0,i*PI/5)
   ring(b,coal,0,3.42,0,1.23,.19)
   flash(b,gild,0,3.36,1.46,.44)
   break
 }
 case 'Gill':{
   clear(tr,suit)
   for(const [a,s] of arms)puff(a,s,ivory,.93,2.22,gold)
   for(const s of sides){
     plume(tr,0xf45327,[[s*.28,2.01,-.86],[s*1.62,.43,-1.8],[s*3.04,-1.97,-2.22],[s*2.82,-3.13,-3.19]],1,.42,1.43)
     plume(tr,0xff992b,[[s*.51,1.89,-.98],[s*1.92,-.47,-1.4],[s*3.36,-2.11,-1.44],[s*3.12,-2.85,-2.47]],.27,.178,1.33)
     plume(tr,0xf36c31,[[s*.24,1.96,-.91],[s*.82,-.93,-1.31],[s*1.71,-3.13,-1.67]],.59,.24)
     pipe(tr,0xffbf4d,.041,[[s*.56,1.57,-.83],[s*1.89,-.32,-1.21],[s*2.69,-2.03,-1.79]])
   }
   for(let i=0;i<6;i++){
     let a=i*2.4
     ball(h,0x8decf7,1.13*sin(a),1.16*sin(a*.64),1.27*cos(a),.051+.069*(i%2))
   }
   ring(h,gild,0,-1.31,0,1.35,.082)
   for(const [leg,s] of legs){
     for(let i=0;i<3;i++)bar(leg,teal,[s*.32,-2.54-i*.43,.62],[s*.32,-3.04-i*.43,.89],.041)
     ring(leg,gild,s*.33,-4.09,0,.93,.051)
   }
   break
 }
 case 'Sola':{
   clear(suit,tr)
   const gown=skirt(suit,0x552439,1.61,-5.09,1.22,1.95,7,.09,gild,{bulge:.19,twist:.63,phase:.15})
   for(let j=0;j<3;j++)patch(suit,ivory,15,12,(u,v)=>{
     const a=gown(j/3+u*(.055+(.112*v))+.07*v,v)
     return [1.017*a[0],a[1],1.017*a[2]]
   })
   // Crescent sun around her silhouette, punched aperture at upper right.
   const aureole=(u,v)=>{
     let a=u*TAU, r=3.99-(.022*sin(a*30)+1.82)*v
     return [sin(a)*r,3.18+cos(a)*r,-2.04+.56*sin(v*PI)+.041*sin(a*64)]
   }
   patch(tr,0xf3a423,128,7,(u,v)=>aureole(.194+u*.827,v),false,(u,v)=>.93+.42*v+.17*cos(64*u*TAU))
   for(const v of [0,.83,1])pipe(tr,glint,.045,Array.from({length:60},(_,i)=>aureole(.194+i*.827/59,v)),60)
   for(let i=0;i<26;i++){
     const t=.194+.827*i/26
     bar(tr,glint,aureole(t,.02),aureole(t,i%2?.51:.72),.018,.048)
   }
   ring(hand,glint,.41,1.42,.02,1.11,.041,0)
   flash(hand,gild,.36,1.48,.87,.32,4)
   break
 }
 case 'Orris':{
   clear(suit)
   skirt(suit,0x243f2e,1.82,-3.87,1.36,1.87,7,.13,0xbea457,{tilt:.19})
   for(let j=0;j<4;j++)for(let i=0;i<7;i++){
     let a=(i+(j%2)*.5)*TAU/7+PI,t=sin(a),r=cos(a)
     if(r>.66)continue
     const color=[0xb0be7c,0x89a565,0x648a4b,0x3b6142][j]
     const pts=[[t*1.22,3.97-j*.59,r*1.37-.61],[t*(2+j*.22),3.77-j*.88,r*2.97-.62],[t*(2.2+j*.23),2.66-j*.96,r*3.28-.62],[t*(1.9+j*.21),1.49-j*1.17,r*3.13-.74]]
     plume(suit,color,pts,1.21,.399,-.58,a)
     pipe(suit,0xc6bc70,.044,pts.map(([x,y,z])=>[x+t*.3,y+.076,z+r*.284]))
   }
   for(let i=0;i<6;i++){
     const a=i*TAU/6
     pipe(b,copper,.057,[[.43*sin(a),.16,2.71+.43*cos(a)],[.99*sin(a),1.12,2.71+.99*cos(a)],[.8*sin(a),2.11,2.71+.8*cos(a)]])
   }
   ring(b,gild,0,2.28,2.71,.83,.074);ring(b,gild,0,.18,2.71,.76,.084)
   for(const s of sides)filigree(suit,gild,s*.84,-3.32,1.42,.61)
   break
 }
 case 'Sizzle':{
   clear(suit)
   const oven=skirt(suit,0x9b211b,2.03,-1.96,1.51,2.67,9,.082,gild,{bulge:.26,tilt:.14})
   for(const [a,s] of arms){
     puff(a,s,ivory,1.71,2.34,0xe9bb7b)
     plume(h,0x4d271b,[[0,-.35,1.14],[s*.69,-.33,1.12],[s*1.21,-.49,.93],[s*1.49,-.29,.82]],.16,.152,-.31)
   }
   for(let j=0;j<14;j++){
     const at=(u,v)=>{
       const U=(j+u*.69+v*.44)/14,V=.952-.108*v
       const [x,y,z]=oven(U,V)
       return [x*1.009,y,z*1.009]
     }
     patch(suit,glint,4,5,(u,v)=>at(.06+u*(1-v*.98),v))
   }
   // Arched cast-iron oven with three brass-rimmed windows.
   const plate=(x,y,d=0)=>[x,y,2.93-.28*(y+1)-x*x*.164+d]
   const arch=(x,y,w,h,u,v,d)=>{
     let a=u*2-1
     return plate(x+w*a,y+v*(h+sqrt(max(0,1-a*a))*w),d)
   }
   function window(x,y,r,t,c,d,frame){
     const at=(u,v)=>arch(x,y,r,t,u,v,d)
     patch(suit,c,24,5,at,true)
     pipe(suit,frame,r>.5?.063:.034,Array.from({length:25},(_,i)=>at(i/24,1)),32)
     pipe(suit,frame,r>.5?.067:.031,[at(0,1),at(0,0),at(.49,0),at(1,0),at(1,1)],18)
   }
   window(0,-.87,1.37,1.04,0x472127,-.053,copper)
   for(let i=-1;i<=1;i++)window(i*.65,-.32,.205,.517,i===0?0xffdd4e:0xff8519,.021,0xd77937)
   for(let s of sides){
     bar(suit,copper,plate(s*1.01,-.62,.07),plate(s*1.4,-.62,.07),.081)
     ball(suit,gold,...plate(s*1.17,-.61,.1),.092)
   }
   ring(suit,copper,0,1.39,2.53,.177,.073,0)
   for(const [a,s] of legs){
     const at=(u,v)=>{const t=u*TAU;return [.22*s*v+sin(t)*(.71+.13*sin(PI*v)+.045*cos(9*t)),-v*2.65,cos(t)*(.67+.16*sin(PI*v))]}
     patch(a,0x4d3037,36,6,at);hem(a,copper,.092,at,1,32)
   }
   break
 }
 case 'Panna':{
   clear(suit)
   const at=(u,v)=>{
     const a=TAU*u,r=1.01+1.54*pow(sin(v*2.42),.83)+.21*v*sin(8*a+2*v)
     return polar(a,r,1.71-3.16*v+.46*v*v*cos(8*a+2*v),.97)
   }
   patch(suit,ivory,72,14,at);hem(suit,0xfce4cb,.117,at)
   for(let i=0;i<8;i++){
     const a=i*PI/4-.26
     ball(suit,i%2?0xeb9ca3:0xfbccc8,...polar(a,1.54,-1.12),.66,.68,.64)
   }
   for(let i=0;i<34;i++){
     const u=i*.61803398875,v=.31+.56*((i*17)%37)/37
     const pt=(u,v)=>{const[x,y,z]=at(u,v);return [x*1.018,y,z*1.018]}
     bar(suit,[red,amber,sea,0xe46e89,0x70b392][i%5],pt(u,v),pt(u+.009*sin(i),v+.062),.051)
   }
   for(const [o,s] of arms){
     const at=(u,v)=>{
       const t=TAU*u+.49*v,r=.35+.81*pow(sin(PI*v),.62)+.19*v+.061*cos(11*t)
       return [s*v*.71+r*sin(t),.85-v*2.74,.13*v+r*cos(t)]
     }
     patch(o,0xe6e7a6,66,9,at)
     for(let i=0;i<11;i++)pipe(o,ivory,.028,Array.from({length:7},(_,j)=>at(i/11,j/6)),12)
     hem(o,ivory,.084,at)
   }
   for(let i=0;i<8;i++)for(const s of sides){
     const spiral=Array.from({length:12},(_,j)=>{
       const r=1.21-j*.093,t=TAU*i/8+s*j*.28
       return [sin(t)*r-.318*j/11,1.58+j*.298,cos(t)*r]
     })
     pipe(h,0xf8ca83,.036,spiral)
   }
   plume(suit,ivory,[[1.79,-.41,1.58],[2.35,-1.62,1.18],[2.47,-2.79,.81],[2.04,-3.84,.91],[2.49,-4.64,1.07]],.195,.13,-1.17)
   ball(hand,0xffdbdd,.59,3.79,.51,.27,.114,.121)
   break
 }
 case 'Moss':{
   clear(suit,hand)
   const flowerpot=(u,v)=>{
     const a=TAU*u,r=1.54+v*.75+.15*cos(a*5)
     return [sin(a)*r+.09*v,3.34-2.22*v+.37*cos(5*a+v)+.247*sin(a),cos(a)*r]
   }
   patch(suit,0xc56639,60,10,flowerpot,false,(u,v)=>.77+.16*cos(u*TAU*10+v*2)+.25*v)
   hem(suit,0x74301f,.074,flowerpot,1,64)
   hem(suit,0xdd7e4c,.175,flowerpot,.06,64)
   for(let i=0;i<5;i++){
     const points=[0,.24,.38,.62,.79,1].map((v,k)=>{
       const [x,y,z]=flowerpot(i/5+[.075,.113,.062,.113,.068,.124][k],v)
       return [1.017*x,y,1.017*z]
     })
     line(suit,0x53271f,.042,...points)
     if(i===2||i===4)continue
     const [x,y,z]=points[0]
     pipe(suit,green,.072,[points[0],[1.19*x,y-.53,1.19*z],[1.45*x,y-1.68,1.42*z],[1.31*x,y-2.19,1.36*z],[1.74*x,y-3.21,1.62*z]])
     for(let j=0;j<5;j++)sculpt(suit,'sepal',j%2?0x8b932e:green,x*1.26+.27*sin(j),y-.44*j,1.38*z,.29,.54,.39,0,i*TAU/5,.41*sin(j))
   }
   for(let i=0;i<12;i++){
     const a=i*TAU/12,x=sin(a),z=cos(a)
     plume(suit,i%3?0x6f7f21:0x8b9835,[[x,3.31,z],[x*1.32,3.59,z*1.36],[x*1.74,3.46,z*1.81],[2*x,2.91,2*z]],.42,.226,-.11,a)
   }
   for(const [leg,s] of legs)for(let j=0;j<3;j++){
     pipe(leg,0x7e8532,.044,[[s*.28,-2.1,.4],[s*.02,-2.52,.38],[s*.67,-3.16,.23],[s*.48,-3.81,.52],[s*(.78+.29*j),-4.33,.56-.26*j],[s*(.89+j*.35),-4.43,.68]])
   }
   bar(hand,copper,[0,-3.66,0],[.58,3.17,0],.112,.144)
   cyl(hand,gold,.56,3.12,0,.26,.22,.62,16)
   patch(hand,silver,14,8,(u,v)=>[(u-.5)*1.91*pow(sin(v*PI),.37)+.59+.18*v,3.17+2.51*v,-.38*pow(2*u-1,2)],true)
   bar(hand,ivory,[.58,3.17,0],[.77,5.53,0],.059,.018)
   break
 }
 case 'Nana Nix':{
   clear(suit)
   const dress=skirt(suit,0x842957,1.29,-2.87,1.36,2.79,10,.23,0xdc9cad,{bulge:.39,tilt:.31,twist:.5})
   // Embroidered winter scarf with repeating snowflake motifs.
   const knit=(u,v)=>{
     const x=(u-.5)*1.19+1.26*cos(v*PI),y=2.32-5.91*v
     const z=2.59+.319*sin(v*2.1)-x*x*.138
     return [x,y+.42*(u-.5),z]
   }
   patch(suit,ivory,9,22,knit,true)
   for(const u of [.065,.935])pipe(suit,0x455691,.038,Array.from({length:15},(_,i)=>knit(u,i/14)),17)
   for(let i=0;i<5;i++){
     const v=.13+i*.185
     const [x,y,z]=knit(.5,v)
     flash(suit,0x465997,x,y,z+.097,.39,8)
     ball(suit,white,x,y,z+.193,.088)
   }
   for(let j=0;j<8;j++){const [x,y,z]=knit(j/7,1);bar(suit,glint,[x,y,z],[x-.09,y-.37+.02*sin(j),z+.056],.045)}
   for(let j=0;j<3;j++){
     const at=(u,v)=>{
       const t=TAU*u,k=TAU*v,r=1.86+.14*j+(.5+.026*cos(56*t))*cos(k)
       return [sin(t)*r,3.07-.79*j+sin(k)*.57+.37*sin(t*2+j*.54),cos(t)*r]
     }
     patch(b,j%2?0x718bc0:0x354f90,92,10,at,true,(u,v)=>.86+.12*cos(38*TAU*u+TAU*v))
   }
   for(const s of sides)ball(h,silver,s*1.317,3.149,-.778,.22)
   break
 }
 case 'Skim':{
   const board=b.getObjectByName('board')
   clear(board,tr)
   const surf=(u,v)=>{
     const t=TAU*u,r=.006+pow(sin(v*PI),.59)
     return [1.38*r*sin(t),4.63-v*9,.42*r*cos(t)+.28*pow(v,4)]
   }
   patch(board,0x117b7f,40,24,surf)
   for(const s of sides){
     const wave=(u,v)=>{const [x,y,z]=surf(u,v);return [x,y,s*(z-.28*pow(v,4)+.03)+.28*pow(v,4)]}
     for(let k=0;k<4;k++){
       const shape=(u,v)=>{
         const t=k*.112+.48+v*.122-.044*sin(v*PI)
         return wave(.156-.173*v+.061*cos(PI*v)+.061*u*(1-v),t)
       }
       patch(board,white,6,13,shape)
     }
     pipe(board,ivory,.055,Array.from({length:20},(_,i)=>surf(s*.25,i/19)),25)
   }
   const sail=(u,v)=>[1.03+u*(3.84-.69*v),3.72-v*4.99+1.66*u+.5*sin(u*PI),-1-.71*u-.68*v+.96*sin(PI*u)*sin(PI*v)]
   patch(tr,ivory,16,21,sail,false,(u,v)=>.82+.19*cos(v*PI*6))
   for(let j=0;j<4;j++)pipe(tr,0xb7935d,.038,Array.from({length:13},(_,i)=>sail(i/12,j/3)))
   for(let j=0;j<5;j++)ring(tr,gold,...sail(1,(j+1)/6),.129,.051,0)
   break
 }
 case 'Jolt':{
   clear(tr,hand)
   const volt=(u,v)=>{
     const folds=4,angle=TAU*folds*v
     return [-.21-2.88*u-v*.54-.71*cos(angle)*u,3.8-7.57*v-1.25*u+.57*sin(angle)*u,-.88-1.31*u-.57*v+.31*sin(angle)*u]
   }
   patch(tr,amber,13,56,volt,true,(u,v)=>.91+.38*cos(v*TAU*4))
   for(let i=0;i<5;i++)pipe(tr,glint,.054,Array.from({length:7},(_,j)=>volt(j/6,i/4)))
   pipe(tr,0xee8b13,.052,Array.from({length:57},(_,j)=>volt(1,j/56)))
   const points=[[.33,-4.22,.08],[1.76,-1.77,.04],[.46,-1.88,.07],[.49,.34,.07],[.79,2.32,.07],[2.23,3.63,.07],[.88,5.49,.07],[1.77,7.43,.07]]
   for(let j=0;j<points.length-1;j++){
     let A=points[j],B=points[j+1]
     bar(hand,navy,A,B,j===0?.016:.225,j===6?.018:.24,8)
     bar(hand,amber,[A[0],A[1],A[2]+.163],[B[0],B[1],B[2]+.16],j===0?.013:.118,j===6?.017:.156,6)
   }
   line(hand,glint,.038,points[0],[-.41,.1,.43],points[7])
   bar(hand,ink,[0,0,0],points[3],.196)
   for(const [e,s] of legs){ring(e,gild,s*.29,-2.46,0,.517,.102);ring(e,gold,s*.32,-2.15,0,.501,.085)}
   break
 }
 case 'April':{
   clear(suit,tr)
   const rain=skirt(suit,0xffb019,1.59,-1.37,1.14,2.43,8,.104,gild,{tilt:.34,bulge:.17})
   for(let i=0;i<3;i++)ball(suit,ink,...rain(.984,.24+.293*i),.119)
   for(const [a,s] of arms)puff(a,s,0xfaae26,.71,2.15,0xcc641d)
   const cloak=(u,v)=>{
     const t=u*3.93+1.16,r=1.41+2.64*v+.23*sin(7*t)
     return [sin(t)*r+.36*sin(v*TAU),1.26-4.49*v+.46*sin(7*t)*v,cos(t)*r*.89-.48*v]
   }
   patch(tr,0xf89a16,56,12,cloak,false,(u,v)=>.93+.21*sin(7*u*3.93+v))
   patch(tr,0xad2e29,56,9,(u,v)=>{let [x,y,z]=cloak(u,v);return [.953*x,y-.041,.951*z]})
   for(let i=0;i<5;i++){
     let u=.09+.206*i
     const P=cloak(u,.72)
     const [x,y,z]=P
     plume(tr,ivory,[P,[x*1.194,y-.58,z*1.197],[x*1.29,y-1.16,z*1.28]],.267,.19,1.66,PI*u)
   }
   const a=hand.getObjectByName('umbrella')
   clear(a)
   bar(a,0x773716,[0,-.67,0],[0,7.39,0],.09,.081,12)
   pipe(a,gild,.117,[[0,-.48,0],[0,-.92,0],[-.31,-1.11,0],[-.64,-.96,0],[-.67,-.67,0]],19)
   ball(a,gild,0,7.46,0,.17)
   const canopy=(i,u,v)=>{
     const t=(i+u)*TAU/10,r=sin(v*1.24)*(4.32-.37*sin(u*PI)*v)
     return polar(t,r,7.31-2.34*v*v+(.22+.39*v)*sin(PI*u)*v)
   }
   for(let i=0;i<10;i++){
     const at=(u,v)=>canopy(i,u,v)
     patch(a,i%2?0xdd2d33:0xec3d3e,8,10,at,false,(u,v)=>1.1-.29*v+.16*sin(PI*u))
     patch(a,0xa92633,8,8,(u,v)=>{const [x,y,z]=at(u,v);return [x,y-.074,z]},true)
     pipe(a,gild,.033,Array.from({length:9},(_,k)=>at(0,k/8)),14)
     pipe(a,0xff9461,.039,Array.from({length:9},(_,k)=>at(k/8,1)),9)
     const [x,y,z]=at(0,1)
     ball(a,gild,x,y,z,.139)
     const size=i===0||i===1?.65:1
     plume(a,0xffedc9,[[x,y,z],[x,y-.44*size,z],[x,y-1.03*size,z],[x,y-1.31*size,z]],.232,.213,1.6)
     ball(a,white,x-.092,y-.92*size,z+.17,.052,.127,.054)
   }
   for(const s of sides){
     const [x,y,z]=canopy(s>0?3:8,0,.65)
     bar(a,0xa97330,[0,5.74,0],[x,y-.086,z],.042)
   }
   break
 }
 case 'Ducky':{
   clear(hand)
   const lifesaver=(u,v)=>{
     const a=u*TAU,k=v*TAU,r=1.97+.639*cos(k)
     return [1.26+r*sin(a),.37+r*cos(a),.29+.637*sin(k)]
   }
   for(let i=0;i<8;i++){
     patch(hand,i%2?0xdb2b37:ivory,12,15,(u,v)=>lifesaver((i+u)/8,v),false)
   }
   const rope=Array.from({length:68},(_,k)=>{
     const a=TAU*k/68,r=2.62+.13*sin(a*4)
     return [1.26+r*sin(a),.37+r*cos(a),.29+.13*sin(a*8)]
   })
   pipe(hand,glint,.074,rope,78,true)
   for(let i=0;i<4;i++)pipe(hand,0xfff1c6,.076,Array.from({length:10},(_,j)=>lifesaver(i/4+.061,j/10)),15,true)
   pipe(hand,ivory,.091,[[2.63,-1.42,.68],[2.99,-2.57,1.02],[2.84,-3.61,1.47],[2.19,-4.58,1.39]])
   for(const [leg,s] of legs){
     const short=(u,v)=>{
       const t=u*TAU,r=.85+.28*v+.051*sin(9*t)
       return [s*.27*v+r*sin(t),.12-v*2.45,.07*v+r*cos(t)]
     }
     patch(leg,navy,36,7,short)
     for(const k of [.84,.931])band(leg,ivory,short,k,k+.033,32)
     for(let j=0;j<3;j++)plume(leg,0xf96123,[[s*.43,-4.14,.44],[s*.43+.52*(j-1),-4.31,1.46],[s*.43+.87*(j-1),-4.45,2.42-abs(j-1)*.25]],.52,.121,.91,PI/2)
   }
   for(const [arm,s] of arms)puff(arm,s,ivory,1.11,1.97,navy)
   for(let j=0;j<2;j++){
     box(b,copper,0,1.417+.627*j,1.56,.51,.327,.11)
     box(b,ink,0,1.417+.627*j,1.62,.29,.145,.092)
   }
   break
 }
 case 'Rivet':{
   clear(hand)
   // Clasped, alternating chain links into a riveted iron wrecking ball.
   const center=[1.71,-2.85,.24],[x,y,z]=center
   for(let k=0;k<5;k++){
     const i=k*.233
     ring(hand,0x784938,x*i,-1.13*i,z*i,.326,.112,.69,k%2?1.32:0,.41)
   }
   ball(hand,0x453233,...center,1.91)
   ring(hand,0x211e29,...center,1.89,.096)
   for(let j=0;j<12;j++){
     const a=j*TAU/12
     ball(hand,gild,x+1.86*sin(a),y+.34,z+1.86*cos(a),.13)
   }
   for(const [leg,s] of legs){
     const bib=(u,v)=>{
       const a=TAU*u,r=.91+.36*sin(PI*v)+.078*sin(8*a+v)
       return [s*.33*v+r*sin(a),.19-v*3.19+.32*cos(3*a)*sin(PI*v),.14*v+.93*r*cos(a)]
     }
     patch(leg,0x282342,56,12,bib)
     for(let j=0;j<2;j++)band(leg,j?0x55404a:0xfebc3a,bib,.251+.132*j,.381+.132*j,48)
     hem(leg,ink,.093,bib,1,44)
     ball(leg,gild,.31*s,-3.13,.945,.116)
   }
   for(const [a,s] of arms)puff(a,s,ivory,1.37,2.15,0xe6b571)
   // Lattice boom and pulley of the sling crane.
   const top=[[.11,2.34,-1.39],[2.75,4.01,-2.11],[4.16,4.08,-2.27]]
   const base=[[.11,1.31,-1.39],[2.75,3.11,-2.11],[4.16,4.08,-2.27]]
   for(const strut of [top,base])line(tr,0xd98d26,.107,...strut)
   for(let j=0;j<6;j++){
     const at=i=>[.11+i*.44,(i%2?1.31:2.34)+i*.29,-1.39-.12*i]
     bar(tr,gild,at(j),at(j+1),.073)
   }
   ring(tr,gold,...top[2],.216,.094,0)
   bar(tr,copper,top[2],[4.16,2.57,-2.27],.047);ring(tr,gold,4.16,2.47,-2.27,.28,.076,0)
   break
 }
 case 'Pip & Gulp':{
   clear(tr,hand)
   const yoke=joint(tr,'pump',-2.38,-2.43,-1.61)
   yoke.rotation.z=-.21
   cyl(yoke,0x2d4d41,0,.8,0,.96,1.03,2.86,26)
   for(const y of [-.58,2.11]){ring(yoke,gold,0,y,0,1.016,.105);cyl(yoke,gild,0,y,0,.984,1.02,.29,20)}
   for(const s of sides){cyl(yoke,ink,s*.92,-.52,0,.63,.64,.33,16,0,0,PI/2);ball(yoke,gild,s*1.09,-.52,0,.314)}
   ring(yoke,gild,0,2.37,0,.54,.09,0)
   flash(yoke,gild,0,.82,1.06,.58)
   pipe(tr,ivory,.29,[[-1.97,.01,-1.63],[-3.44,.81,-1.09],[-3.56,1.63,.46],[-1.62,2.21,.76]])
   const hose=[[0,-.51,0],[.61,.66,-.1],[1.3,1.31,.08],[1.53,2.12,.29]]
   pipe(hand,0xf1dbb9,.38,hose,18)
   for(let i=0;i<8;i++){
     const q=new T.CatmullRomCurve3(hose.map(v3))
     const pt=q.getPoint(i/8),tan=q.getTangent(i/8)
     part(hand,new T.TorusGeometry(.379,.071,5,15),0xbc996b,...pt.toArray(),1,1,1,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),tan))
   }
   const gulp=joint(hand,'nozzle',1.58,2.91,.09)
   gulp.rotation.set(-.22,-.37,.27)
   const cone=(u,v)=>{const a=TAU*u,r=.52+v*1.25;return [sin(a)*r,cos(a)*r,v*2.46-.98]}
   patch(gulp,0x32493a,36,7,cone);hem(gulp,gild,.176,cone)
   for(let i=0;i<3;i++)hem(gulp,i%2?gold:gild,.104,cone,i*.052)
   ball(gulp,0x3e1723,0,0,1.32,1.67,1.69,.163)
   for(let i=0;i<5;i++){
     const t=(i-2)*.413
     ball(gulp,ivory,1.32*sin(t),1.32*cos(t),1.5,.286,.381,.221,0,0,-t)
   }
   for(const s of sides){
     ball(gulp,white,s*.71,1.76,1.21,.421);ball(gulp,ink,s*.71,1.82,1.591,.167)
   }
   plume(gulp,0xd44455,[[0,-.87,1.52],[-.43,-1.13,2.61],[-1.21,-1.56,2.74],[-1.56,-2.11,2.99]],.596,.249,0,.18)
   for(const [o,s] of arms)puff(o,s,0xb599cf,.84,2.04,0x76477b)
   for(const [leg,s] of legs){
     const pants=(u,v)=>{let a=u*TAU,r=.66+.21*sin(PI*v)+.096*cos(a*6+v*4);return [s*.28*v+r*sin(a),.23-3.61*v,.14*v+r*cos(a)]}
     patch(leg,0x936c9e,36,10,pants);hem(leg,0xb189a8,.115,pants)
   }
   break
 }
 case 'Iris':{
   clear(suit,hand)
   const at=(u,v)=>{
     let a=u*TAU,k=64*PI*u,r=1.27+1.94*v+.25*v*pow((cos(k)+1)*.5,.7)
     return [r*sin(a)-.63*v,2.73-v*(5.92+1.24*sin(a)-.11*cos(k)),r*.83*cos(a)]
   }
   patch(suit,0x382334,160,10,at,false,(u,v)=>.87+.32*cos(64*PI*u))
   for(let i=0;i<32;i++){
     const ridge=v=>at(i/32,v)
     pipe(suit,i%4?0x754559:0xb98383,.026,[ridge(.11),ridge(.51),ridge(1)],5)
   }
   for(let i=0;i<4;i++)ball(suit,gild,...at(.03125,.21+.13*i),.117)
   const camera=joint(hand,'camera')
   camera.rotation.x=-.19
   box(camera,ink,.53,.78,0,2.91,1.98,1.24)
   box(camera,0x703451,.53,.83,.136,2.75,1.79,1.13)
   for(const y of [-.11,1.62])box(camera,0xb58197,.53,y,.031,2.88,.119,1.31)
   box(camera,0x45213a,1.13,1.94,0,1.05,.41,.92)
   box(camera,0xfceac9,1.13,1.94,.498,.74,.22,.15)
   cyl(camera,plum,-.39,1.91,.2,.24,.24,.48,20)
   for(let i=0;i<4;i++){
     const r=.936-i*.071,z=.72+i*.27
     cyl(camera,i%2?0x492138:0x271c31,.61,.81,z,r,r,.3,28,PI/2)
     ring(camera,i%2?0x95617a:gold,.61,.81,z+.152,r,.039,0)
   }
   ball(camera,0x472a78,.61,.81,1.691,.671,.652,.267)
   ring(camera,0x9653c8,.61,.81,1.851,.469,.029,0)
   ball(camera,0xffcbf1,.41,1.13,1.93,.147,.081,.036,0,0,.56)
   flash(camera,white,.89,.76,1.97,.132)
   for(let j=0;j<3;j++){
     const at=(x,y)=>[-.263+x,-.65-1.44*j+y,.32+.471*j-.32*y]
     for(let i=0;i<3;i++){
       let x=(i-1)*.249,height=.22+.35*abs(sin(i+j*4))
       box(other,0x382036,...at(x,-.36+height*.5),.19,height,.052,-.322)
       gem(other,ivory,...at(x,-.32+height),.087,.124,.082)
     }
   }
   break
 }
 case 'Slice':{
   clear(hand,suit)
   // A pizza slice translated into a heavy pointed travelling mantelet.
   const at=(u,v)=>{
     const t=TAU*u,r=1.11+2.34*v+.221*sin(t*5)*v
     return [r*sin(t),3.69-1.98*v-.83*v*pow(abs(sin(t*1.5+.34)),12),r*.693*cos(t)-.61*v]
   }
   patch(suit,0xb31e2c,90,14,at,false,(u,v)=>.86+.16*cos(5*u*TAU))
   band(suit,ivory,at,.86,.923,96)
   for(let j=0;j<9;j++){
     const u=j/9+.061
     patch(suit,ivory,13,4,(s,v)=>{
       const [x,y,z]=at(u+.029*sin(s*TAU)*v,.605+.17*cos(s*TAU)*v)
       return [x*1.013,y+.037,z*1.03]
     })
   }
   ball(suit,gild,0,3.42,.86,.194)
   // Spun steel wheel, brass fork, bearing and hardwood handle.
   pipe(hand,copper,.153,[[0,.76,0],[0,0,0],[.49,-1.57,0],[.61,-2.42,0]])
   for(const s of sides)bar(hand,gild,[.61,-1.73,.071*s],[1.06,-3.95,.257*s],.142,.11)
   cyl(hand,silver,1.06,-3.95,0,1.91,1.91,.19,48,PI/2)
   ring(hand,ivory,1.06,-3.95,0,1.91,.073,0)
   ring(hand,copper,1.06,-3.95,0,1.97,.032,0)
   const wheel=(u,v,s)=>{
     const a=TAU*u
     return [1.06+sin(a)*1.82*v,-3.95+cos(a)*1.82*v,s*(.106+.082*(1-v))]
   }
   for(const s of sides){
     patch(hand,0xc5c6c4,64,5,(u,v)=>wheel(u,v,s),s>0,(u,v)=>.89+.26*sin(u*TAU*3)+.089*sin(u*TAU*11))
     ring(hand,gild,1.06,-3.95,s*.237,.273,.068,0)
     ball(hand,copper,1.06,-3.95,s*.291,.212)
   }
   for(const [leg,s] of legs){
     const pant=(u,v)=>{const a=TAU*u,r=.81-v*.342+.073*sin(6*a+v*3);return [s*.32*v+r*sin(a),.11-3.36*v,cos(a)*r*.95]}
     patch(leg,0xffdfaf,48,9,pant)
     hem(leg,ivory,.079,pant)
   }
   break
 }
 case 'Check':{
   clear(hand,tr)
   const chess=(u,v)=>{
     let a=(u-.5)*4.11,t=sin(a),r=1.54+2.21*v+.16*sin(a*7+v)
     return [r*t,3.61-7.91*v+1.46*v*pow(abs(a*.49),4)+.14*sin(a*7),-.46-.31*v-r*.68*cos(a)]
   }
   for(let i=0;i<8;i++)for(let j=0;j<6;j++)patch(tr,(i+j)%2?0xffe4b9:coal,6,4,(u,v)=>chess((u+i)/8,(v+j)/6),true)
   for(const u of [0,1])pipe(tr,gild,.072,Array.from({length:12},(_,j)=>chess(u,j/11)))
   for(const v of [0,1])pipe(tr,glint,.072,Array.from({length:46},(_,i)=>chess(i/45,v)),46)
   // Horse-head knight collar with crimped mane and raised ears.
   const knight=joint(tr,'knight',-.99,3.44,-1.22)
   knight.rotation.y=.51
   plume(knight,coal,[[0,-1,0],[-.69,.4,-.42],[-1.03,2.14,-.82],[-.59,3.73,-.81]],1.16,.82,-.24)
   plume(knight,coal,[[-.81,3.42,-.86],[-1.91,2.52,-.63],[-2.59,1.14,-.51],[-2.43,.66,-.44]],.677,.55)
   for(const s of sides){
     plume(knight,ink,[[-1.21,2.46,s*.41-.76],[-1.25,3.32,s*.54-.71],[-1.52,3.97,s*.64-.64]],.231,.126)
     ball(knight,gild,-1.91,2.45,s*.52-.61,.13)
     pipe(knight,gild,.054,[[-2.57,.96,s*.32-.58],[-2.76,1.36,s*.33-.57],[-1.91,2.8,s*.41-.58],[-1.07,3.26,s*.42-.72]])
   }
   for(let j=0;j<6;j++)plume(knight,ivory,[[-1.38,2.83,-.71],[-.87+j*.07,3.57-j*.21,-.81],[.21+j*.17,2.87-j*.46,-.78],[.61+j*.08,2.09-j*.38,-.74]],.24,.51)
   bar(hand,copper,[0,.78,0],[0,-.77,0],.174)
   bar(hand,glint,[-1.2,-.717,0],[1.2,-.717,0],.149)
   for(const s of sides)ball(hand,gild,s*1.21,-.717,0,.201)
   gem(hand,gild,0,.74,0,.267,.38,.266)
   const blade=(u,v)=>[(u-.5)*.86*(1-.21*v),-.74-4.24*v,.111]
   for(let j=0;j<10;j++)for(let i=0;i<2;i++){
     const y=-.93-.421*j
     box(hand,(i+j)%2?0x352637:ivory,(i-.5)*.427,y,0,.429,.427,.226)
   }
   for(const s of sides)bar(hand,gild,blade(s*.5+.5,0),[s*.436,-4.98,.114],.041)
   gem(hand,ivory,0,-4.91,0,.441,.92,.135)
   break
 }
 case 'Rally':{
   clear(suit,hand)
   const at=skirt(suit,0xced320,1.78,-1.47,1.15,3.5,21,.182,ivory,{cut:.047,tilt:.42,phase:.013,twist:.39,bulge:.28})
   for(let j=0;j<20;j++)pipe(suit,0xf3ef73,.021,Array.from({length:6},(_,i)=>at(j/21,.08+.182*i)),7)
   for(let k=0;k<3;k++)patch(suit,ivory,18,6,(u,v)=>{
     const a=u*1.92+3.51+.12*k,r=1.26+v*(1.51+.28*k)
     return [r*sin(a),1.68-v*(.97+.47*k)+v*.27*sin(a*8+.46*k),r*cos(a)]
   })
   bar(hand,copper,[-.19,-.79,0],[.35,1.67,0],.158)
   const steel=(u,f=1)=>[1.14+1.46*sin(u)*f-.38*cos(u)*f,3.57+1.96*cos(u)*f,0]
   for(const s of sides)bar(hand,red,[.16,.81,0],steel(PI+s*.41),.129)
   pipe(hand,0xc32431,.176,Array.from({length:40},(_,i)=>steel(i*TAU/40)),48,true)
   for(let i=-5;i<=5;i++){
     const f=i/6,k=sqrt(1-f*f)
     const P=(u,v)=>[1.14+u*1.46-v*.38,3.57+v*1.96,0]
     bar(hand,ivory,P(f,k),P(f,-k),.027)
     bar(hand,ivory,P(k,f),P(-k,f),.029)
   }
   const ballseam=Array.from({length:30},(_,i)=>{
     let t=TAU*i/30,k=sin(t*2)*.72
     return [-.54+.648*sin(t)*cos(k),1.11+.648*cos(t)*cos(k),.648*sin(k)]
   })
   pipe(other,white,.044,ballseam,32,true)
   break
 }
 case 'Mara':{
   clear(suit,tr,hand)
   const gown=skirt(suit,0xffe6c5,1.63,-6.72,1.02,2.08,13,.15,gild,{tilt:.07,twist:.16,cut:.04})
   // Behind the blade, an angular crimson mantle splits from her right shoulder.
   const cloak=(u,v)=>{
     const a=(u-.5)*5.33
     const r=1.51+2.42*v+.17*sin(9*a)
     return [sin(a)*r,3.61-v*10.36+.26*cos(9*a)*v,-cos(a)*r*.89-.33]
   }
   patch(tr,0x741128,80,12,cloak,true,(u,v)=>.73+.36*v+.12*cos(u*TAU*8))
   for(const s of sides){
     const foldAt=(u,v)=>{
       const x=s*(1.14+1.47*u+v*(.23+1.81*u)),y=2.98-9.69*v+.41*u*v,z=1.73-.48*u+.49*v+.24*sin(8*u+v)
       return [x,y,z]
     }
     patch(tr,s<0?wine:0x921225,21,16,foldAt,s<0,(u,v)=>.96-.29*sin(7*u+v))
     for(let u of [0,1])pipe(tr,gild,.051,Array.from({length:9},(_,i)=>foldAt(u,i/8)))
     filigree(tr,0xe69b39,s*3.07,-5.83,1.998,1.03)
     const cape=(u,v)=>[s*(.01+u*(s===1?3.41:2.98)),3.56+u*(s===1?1.98:.86)-v*(2.21+1.3*u),1.61-.96*u+.31*sin(u*PI)+.18*cos(v*8)]
     patch(b,0x841127,13,12,cape,s<0)
     for(const v of [0,1])pipe(b,gild,.06,Array.from({length:9},(_,i)=>cape(i/8,v)))
   }
   bar(hand,0x4c1b27,[0,.86,0],[0,-.81,0],.16)
   bar(hand,gild,[-1.09,-.73,0],[1.09,-.73,0],.137)
   gem(hand,red,0,-.72,.091,.28,.34,.22)
   for(let i=0;i<6;i++){
     let y=-.81-i*.83,w=(1.51-.166*i)*.5
     const p=[[-w,y,0],[w,y+.36,0],[w*.91,y-.27,0],[-w*.91,y-.76,0]]
     for(let j=0;j<4;j++)fold(hand,j%2?red:wine,p[j],p[(j+1)%4],[0,y-.22,.211])
     for(let j=0;j<4;j++)fold(hand,j%2?0xb51831:0xf45254,p[(j+1)%4],p[j],[0,y-.22,-.223])
     bar(hand,gild,p[0],p[1],.042)
   }
   gem(hand,red,0,-5.58,0,.27,.58,.19)
   break
 }
 case 'Corvin':{
   for(const [a,s] of arms){
     for(let i=0;i<7;i++){
       const x=s*(3.63-.52*i),y=-3.09-.81*i
       plume(a,i%2?0x161028:0x242043,[[s*.15,.01,-.22],[.43*x,.47*y,-.81],[.84*x,.79*y,-1.39],[x,y,-1.94]],.54,.157,-.242)
       plume(a,i%2?0x2b327a:0x203164,[[.23*s,-1.51,.07],[.73*x,.71*y,-1.05],[x,y,-1.61]],.22,.141,-.42)
     }
     const card=[[0,3.52,1.34],[s*1.78,3.74,.67],[s*2.92,2.12,.396],[s*2.86,.83,.41]]
     fold(b,ivory,...card)
     line(b,gild,.045,card[0],card[2],card[1])
     plume(tr,s===1?0x25247b:0x993723,[[0,1.36,-.72],[s*1.39,-1.97,-1.39],[s*1.71,-3.83,-1.49],[s*.46,-6.54,-1.88]],1.13,.221,.24)
   }
   ball(b,red,0,3.49,1.48,.36)
   pipe(other,copper,.034,[[-1.27,-.31,.31],[-.33,-.64,.31],[.36,.18,.31]],5)
   break
 }
 case 'Skip':{
   clear(h,suit,tr)
   // Laminated walnut cabinet. The contour curves all the way around a domed tube.
   const bezel=(w,h,x,y,z,taper,bulge,c,steps=9)=>{
     const at=(u,v)=>{
       const a=u*TAU,r=1-v*taper
       const arc=f=>Math.sign(f)*pow(abs(f),.426)
       return [x+r*w*arc(sin(a)),y+r*h*arc(cos(a)),z+bulge*pow(v,1.46)]
     }
     patch(hull,c,64,steps,at,bulge<0,(u,v)=>.83+.18*v+.069*sin(PI*2*u))
     return at
   }
   const hull=h
   const at=(u,v)=>{
     const a=u*TAU,arc=f=>Math.sign(f)*pow(abs(f),.42)
     const s=1-.109*pow(abs(v*2-1),4)
     return [2.46*s*arc(sin(a)),.28+1.83*s*arc(cos(a)),-1.47+v*2.86]
   }
   patch(h,0x6f381e,64,10,at,false,(u,v)=>.89+.104*sin(14*PI*v)+.058*sin(47*PI*v+11*u))
   for(const v of [.09,.91])hem(h,0xc57b3a,.047,at,v)
   bezel(2.218,1.669,0,.28,-1.44,1,-.11,0x3e2522)
   const front=bezel(2.243,1.662,0,.28,1.37,1,.12,0xffedb7)
   hem(h,0xd09048,.053,front,.039)
   const surround=bezel(1.832,1.489,-.298,.285,1.45,1,.24,0x2c1620)
   hem(h,copper,.059,surround,.061)
   const glass=bezel(1.61,1.321,-.298,.296,1.583,1,.445,0x0d2d39,16)
   hem(h,teal,.038,glass,.041)
   for(let i=0;i<7;i++)box(h,coal,-1.11+.37*i,.32,-1.55,.134,1.99,.122)
   ring(h,copper,0,1.99,0,.49,.082)
   ball(h,gold,0,2.04,0,.38,.18,.38)
   for(const s of sides){
     // Rabbit ears and paired brass tuning dials.
     const tip=[s*1.37,3.23+s*.26,-.19]
     bar(h,coal,[0,2.04,0],tip,.074,.04)
     ball(h,gild,...tip,.146)
     const y=.67+s*.56
     cyl(h,copper,1.86,y,1.51,.339,.33,.241,20,PI/2)
     ring(h,coal,1.86,y,1.668,.284,.066,0)
     cyl(h,0xfcd892,1.86,y,1.681,.219,.219,.16,19,PI/2)
     box(h,copper,1.86,y,1.771,.067,.334,.09,0,0,s*.51)
     ball(h,0x5bffea,-.29+s*.61,.58,1.894,.133,.311,.143,0,s*.232)
     ball(h,0xddfffb,-.29+s*.61,.66,2.033,.062,.126,.043)
   }
   for(let i=0;i<4;i++)box(h,coal,1.83,-.44-i*.153,1.452,.491,.079,.076)
   pipe(h,0x65ffe9,.07,[[-1.03,-.097,1.934],[-.57,-.287,1.99],[-.231,-.313,2.018],[.192,-.253,2.01],[.462,-.111,1.918]])
   pipe(h,0x74aba7,.029,[[-1.71,.71,1.64],[-1.6,1.22,1.69],[-1.31,1.43,1.681]])
   pipe(h,0x3a7376,.024,[[-1.64,.59,1.691],[-1.52,1.14,1.714],[-1.36,1.26,1.735]])
   // A warm ivory lining underneath the postman's coat.
   const atCoat=(u,v)=>{
     const a=(u-.5)*(5.73-v*.83),ease=pow(v,1.73)
     const r=1.46+1.61*ease-.54*sin(PI*v)+.145*cos(a*7+2*v)
     return [sin(a)*r-.6*ease,3.45-v*6.53+.6*ease*sin(a*2+.3)+v*.57*a*a*.146,-cos(a)*r*.92-.52*ease]
   }
   patch(suit,0xb42b1e,64,14,atCoat,true,(u,v)=>.81+.16*cos(u*TAU*6)+.16*v)
   patch(suit,0xffd69d,62,12,(u,v)=>{let [x,y,z]=atCoat(u,v);return [x*.936,y-.03,z*.923]})
   for(const u of [0,1])pipe(suit,gild,.062,Array.from({length:14},(_,i)=>atCoat(u,i/13)))
   for(let i=0;i<3;i++)band(suit,ivory,atCoat,.85+i*.049,.874+i*.049)
   for(const [arm,s] of arms){
     puff(arm,s,0xca351e,1.09,2.17,ivory)
     for(const y of [-1.91,-2.02])bar(arm,ivory,[s*.71,y,.54],[s*.71,y-.13,.69],.426,.39,14)
   }
   for(const [leg,s] of legs){
     const at=(u,v)=>{
       const a=u*TAU,r=.776-.392*v+.043*sin(9*a)*sin(v*PI)
       return [s*.34*v+r*sin(a),.29-3.9*v,cos(a)*r+.137*sin(v*PI)]
     }
     patch(leg,coal,36,10,at)
     for(let j=0;j<11;j++)pipe(leg,0x66525a,.018,Array.from({length:8},(_,i)=>at(j/11,i/7)),9)
   }
   for(let j=0;j<3;j++)ball(b,gild,-.57,2.89-j*.59,1.11,.141)
   const cable=[[0,1.41,-.61],[1.49,1.17,-2.51],[3.81,-.86,-3.16],[3.21,-3.67,-2.37],[1.88,-4.66,-1.62],[1.59,-3.36,-1.53],[2.16,-3.21,-1.47],[2.43,-3.77,-1.42]]
   pipe(tr,coal,.076,cable,48)
   box(tr,coal,2.43,-4.03,-1.42,.51,.57,.44)
   for(const s of sides)box(tr,gild,2.43+s*.126,-4.47,-1.42,.084,.335,.094)
   break
 }
 case 'Toll':{
   const hat=h.getObjectByName('bellhat')
   clear(hat,h,suit)
   // The exposed, blue-green glass pupil hangs under the brim.
   ball(h,0x24afb4,0,.115,0,1.15,1.11,1.14)
   ball(h,0x102734,0,.375,.749,1.081,.833,.48)
   ball(h,0x52fcdb,0,.211,1.16,.846,.41,.14)
   ball(h,0x0a272d,.014,.343,1.19,.831,.359,.115)
   ring(h,gild,0,.11,0,1.13,.071,0)
   ball(h,0xd7ffff,-.441,-.31,.959,.097)
   ball(h,0x237279,0,-1.61,0,.487)
   ring(h,gild,0,-1.2,0,.27,.078)
   const canopy=(u,v)=>{
     const r=3.871-2.554*v
     return polar(TAU*u,r,-.189+.562*pow(v,1.47))
   }
   const turret=(u,v)=>polar(TAU*u,1.323*pow(v,1.11),4.59-4.29*v)
   patch(hat,0x23444a,56,6,canopy,true)
   patch(hat,0x21424a,44,9,turret)
   hem(hat,gild,.102,canopy,0)
   hem(hat,glint,.041,canopy,.119)
   for(const y of [.157,.66,.94])hem(hat,gild,y>.5?.077:.048,turret,y)
   for(let i=0;i<4;i++){
     const orn=Array.from({length:21},(_,j)=>{
       const t=j*.1,k=t*PI*1.42,r=.163-.069*t
       const u=i*.25+.067*t+.29*r*cos(k),v=.786+.64*r*sin(k)
       const [x,y,z]=turret(u,v)
       return [x*1.037,y,z*1.037]
     })
     pipe(hat,gild,.034,orn,23)
   }
   for(const s of sides){
     const x=s*3.22
     ring(hat,gild,x,-.289,0,.154,.06,0)
     bar(hat,coal,[x,-.47,0],[x,-1.72,0],.063)
     plume(hat,sea,[[x,-.564,0],[x,-1.68,0],[x,-2.65,0],[x,-3.06,0]],.235,.235,2.06)
     ball(hat,0xbcfeff,x-.07,-2.31,.211,.064,.259,.062)
   }
   const bell=(u,v)=>polar(u*TAU,.52+1.426*pow(v,.57)+.861*pow(v,6),3.93-4.31*v)
   patch(suit,0x20464e,64,18,bell,false,(u,v)=>.78+.24*v+.08*cos(3*TAU*u))
   for(let k=0;k<2;k++)patch(suit,gild,96,2,(u,v)=>{
     const y=.483+.178*k+abs(sin(u*PI*6))*.162+.026*v
     const [x,h,z]=bell(u,y)
     return [x*1.012,h,z*1.012]
   })
   band(suit,gild,bell,.911,1,72)
   hem(suit,glint,.086,bell)
   hem(suit,gold,.061,bell,.91)
   for(let i=0;i<12;i++)ball(suit,glint,...bell(i/12,.957),.139)
   for(const s of sides){
     const x=1.57*s
     pipe(suit,copper,.071,[[x*.81,1,0],[x,-.29,0],[x,-1.71,0]])
     ball(suit,sea,x,-1.89,0,.413)
     ball(suit,0xd8ffef,x-.157,-1.8,.352,.074)
     ring(suit,gild,x,-1.51,0,.234,.046)
   }
   break
 }
 case 'Nell':{
   clear(suit,tr)
   const under=skirt(suit,0x132742,1.72,-2.47,1.16,3.29,12,.111,gild,{tilt:.418,bulge:.32,cut:.04,twist:-.39})
   for(const s of sides){
     const panel=(u,v)=>{
       const a=s*(.09+1.71*u+.07*v),r=1.184+2.12*v+.46*sin(PI*v)+.081*cos(7*a)
       return [r*sin(a),1.77-v*3.53+.39*v*sin(a),r*cos(a)]
     }
     patch(suit,0x1a5455,23,13,panel,s<0)
     band(suit,ivory,panel,.735,.989,23)
     for(let i=0;i<10;i++)pipe(suit,gold,.037,[panel((i+.5)/10,.811),panel((i+.5)/10,.878),panel((i+.5)/10,.969)])
     pipe(suit,gild,.061,Array.from({length:16},(_,k)=>panel(k/15,1)))
     plume(tr,teal,[[0,3.38,-1.06],[s*1.22,1.12,-.88],[s*2.81,-2.13,-1.67],[s*3.49,-3.87,-2.33]],.944,.166,1.35)
   }
   const braid=[[0,5.44,-.83],[-1.96,4.68,-1.19],[-3.03,2.72,-1.91],[-4.07,2.04,-2.08],[-4.61,1.13,-2.33]]
   const path=new T.CatmullRomCurve3(braid.map(v3))
   for(let i=0;i<12;i++){
     const pt=path.getPoint(i/12)
     ball(tr,i%2?0x933518:0xbd5924,pt.x+.16*sin(i*3),pt.y,pt.z,.52-.016*i,.617-.022*i,.51-.016*i,0,.11,-.61+.39*(i%2))
   }
   bow(tr,ivory,-4.41,1.54,-2.11,.73)
   ring(hand,gild,1.81,3.22,.11,.318,.086,0)
   ring(hand,gold,1.81,1.29,.49,1.39,.036,0)
   for(let i=0;i<40;i++){
     let a=i*TAU/40
     bar(hand,gold,[1.81+1.31*sin(a),1.29+1.31*cos(a),.608],[1.81+1.39*sin(a),1.29+1.39*cos(a),.612],.017)
   }
   for(const [a,s] of arms)puff(a,s,0x1c3143,.71,2.03,gild)
   break
 }
 }
}
