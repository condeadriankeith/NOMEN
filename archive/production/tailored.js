// Wardrobe and relaxed arm/leg poses are defined in the same local frame as the sculpted meshes.
function tailored(name,{b,h,suit,tr,p,l,hand,other,sc,hc,coat,sleeve,pants,shoe,w}){
 const L=b.getObjectByName('legL'),R=b.getObjectByName('legR')
 const trim=[0xebb340,0xffe5ae,0xfdf3d1],rose=0xd42545,deep=0x381735
 const seed=Object.keys(style).indexOf(name)
 function rest(right,left,bendR,bendL,tilt=0){
  p.rotation.z=p.userData.spread=right;l.rotation.z=l.userData.spread=-left
  p.rotation.x=p.userData.raise=bendR;l.rotation.x=l.userData.raise=bendL
  hand.rotation.z=hand.userData.tilt=tilt
 }
 function panels(o,c,top,low,r1,r2,n,depth,angle=0,cut=.45){
   for(let i=0;i<n;i++){
    const a=i*TAU/n+angle,da=PI/n
    const xyz=(a,r,y)=>[r*sin(a),y,r*cos(a)*depth]
    const pts=[xyz(a-da,r2,low),xyz(a,r2*1.09,low-cut),xyz(a+da,r2,low),xyz(a+da,r1,top),xyz(a-da,r1,top)]
    fold(o,Array.isArray(c)?c[i%c.length]:c,...pts)
    line(o,trim[seed%3],.039,...pts.slice(0,3))
   }
 }
 function lapels(c,d=gold,length=2.05){
  for(const s of [-1,1]){
   sculpt(b,'lapel',c,s*.49*w,3.78-length*.5,1.05*w,w*.52*s,length*.53,.62,-.076,s*.12,-s*.39)
   bar(b,d,[s*1.11*w,3.78,w*.959],[0,3.78-length,1.15*w],.048,.03)
  }
 }
 function buttons(c=amber,from=1.33,to=3.15,d=.48){
  for(let y=from;y<=to;y+=d)ball(b,c,0,y,w*(.94+.15*(y-1.54)),.127,.127,.104)
 }
 function crown(o,c,x,y,z,r,n,depth=1){
  for(let i=0;i<n;i++){
   const a=i*TAU/n
   gem(o,c,x+r*sin(a),y,z+r*cos(a)*depth,.119,.17,.119,0,a)
  }
 }
 function bracers(c){
  for(const [a,s] of [[p,1],[l,-1]]){
    bar(a,c,[s*.715,-1.86,.36],[s*.706,-2.25,.79],.439,.36)
    bar(a,gold,[s*.705,-2.22,.762],[s*.706,-2.29,.83],.382,.396)
  }
 }
 function swoop(o,c,x,y,z,length,width,flip=1){
  const q=joint(o,'ribbon',x,y,z)
  for(let i=0;i<6;i++){
   const at=(k,f)=>[flip*(k*.31+sin(k*.84)*.31+f*width*(1+k*.24)),k*-length/6,-k*.34+cos(k)*.09]
   fold(q,c,at(i,-1),at(i+1,-1),at(i+1,1),at(i,1))
   bar(q,amber,at(i,-1),at(i+1,-1),.051)
  }
 }
 function curls(c,n=5){
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const a=TAU*j/n
   ring(h,c,s*(1.32+.56*sin(a)),.58+.54*cos(a),.38,.339,.126,0,s*.15)
  }
 }
 rest(.166,.295,-.13,-.21)
 L.rotation.y=-.207;R.rotation.y=.16
 R.rotation.z=(seed%3)*.047
 if(['Paige','Panna','Rally','Sola','Hocus','Tess','Fen','Nell','April','Iris','Vitra','Toll','Gill'].includes(name)){
   L.rotation.z=.17;L.userData.lift=L.rotation.x=-.21;R.rotation.z=.047
 }else L.rotation.z=-.062
 switch(name){
 case 'Smudge':{
   rest(.04,.205,-.14,-.45,-.04);lapels(ivory,copper);buttons(ink,1.53,2.86,.59)
   for(let i=0;i<21;i++){
    const a=i*TAU/21,r=2.32
    sculpt(suit,'sepal',i%3?blue:0x497be2,r*sin(a),-.893+sin(i*15)*.21,r*cos(a),.41,.76,.14,-.44,a)
   }
   for(let j=0;j<4;j++)ring(h,blue,-.68+j*.39,1.39+sin(j)*.21,1.06,.327,.142,0)
   for(let i=0;i<10;i++){
    const a=i*TAU/10
    bar(hand,0x3066f1,[1.58+.55*sin(a),6.3,.55*cos(a)],[2.71+.32*sin(a),8.29+.147*sin(i),.27*cos(a)],.32,.024)
   }
   for(const e of [L,R]){const s=e===R?1:-1;box(e,copper,s*.35,-4.482,.23,1.19,.226,2.11);for(const z of [.69,-.24])box(e,dark,s*.35,-4.62,z,1.13,.232,.31)}
   break
 }
 case 'Tess':{
   rest(.231,.44,-.054,-.32,.065);curls(0xcb391c)
   for(let i=0;i<3;i++)for(let j=-4;j<5;j++){
    const t=j*.29
    box(b,ink,1.37*sin(t),2.36+i*.551+.32*sin(t),1.38*cos(t),.049,j%2?.121:.216,.114,0,t,.24)
   }
   for(const [x,y,r] of [[.73,1.25,.47],[-.69,1.57,.34],[1.47,-.27,.38]]){
    const z=sqrt(2.68**2-x*x-y*y)+.136
    cyl(suit,deep,x,y,z,r,r,.16,14,PI/2);ring(suit,copper,x,y,z+.107,r,.061,0)
    for(const s of [-1,1])for(const t of [-1,1])ball(suit,ink,x+s*.25*r,y+t*.25*r,z+.11,.068)
   }
   break
 }
 case 'Paige':{
   rest(.22,.34,-.042,-.276,.142);lapels(plum);buttons(gold,1.63,2.58)
   bow(h,ivory,-1.27,1.12,-.049,.762)
   for(const side of [-1,1])sculpt(h,'sepal',ivory,-1.61,1.22+side*.39,0,.314,.73,.376,0,0,side*1.09)
   panels(suit,[ivory,0xf0d39b],1.55,-.163,1.25,2.656,14,1,.14,.433)
   swoop(tr,red,-.41,1.46,-1.28,5.91,.203,-1)
   for(let j=0;j<5;j++)star(other,-1.25+j*.566,1.68+.5*sin(j*.77),.57,.104+.057*(j%2),amber)
   break
 }
 case 'Penny':{
   rest(.34,.23,-.33,.15);lapels(0x712439);buttons(gold)
   for(let k=-1;k<=1;k++){let y=.31*k+.44;line(suit,amber,.045,[1.12,y,1.251],[1.47,y+.34,1.141],[1.84,y-.03,.936])}
   curls(0x61203b,4);crown(h,amber,0,1.68,0,1.28,12)
   break
 }
 case 'Fen':{
   rest(.37,.12,-.24,-.35);lapels(0xffcf87,rose);buttons(amber)
   for(const s of [-1,1]){
    bar(h,0xdd4163,[s*1.11,1.17,.19],[s*1.52,2.04,.23],.41,.025)
    gem(h,gold,s*.883,.954,1.148,.189,.189,.123);line(h,ivory,.048,[.82*s,.779,1.147],[s*1.292,.481,.91],[s*1.4,0,.76])
    for(let i=0;i<4;i++)ball(h,i%2?0x087e8d:0x158f9f,s*(1.568+.463*i),-1.46-.63*sin(i),.21-.264*i,.432-i*.059,.454-i*.071,.416-i*.057)
    bow(h,amber,s*2.51,-2.21,-.24,.41)
    for(let i=0;i<9;i++)bar(tr,gold,[s*(1.25+i*.081),2.95-i*.52,-.961-i*.134],[s*(1.29+i*.081),2.78-i*.52,-.99-i*.134],.038)
   }
   panels(suit,[0x48938e,0x82c7b7],1.31,-1.54,1.14,2.267,14,.91,.31,.49)
   break
 }
 case 'Hocus':{
   rest(.28,.44,-.217,-.35);buttons(amber);bracers(ivory)
   star(suit,amber,.63,-.26,1.74,.491);star(suit,ivory,-.78,-.36,1.62,.23)
   for(const s of [-1,1])sculpt(h,'lock',ivory,s*1.22,2.89,.98,.531,1.315,.35,0,0,-s*.43)
   break
 }
 case 'Snooze':{
   rest(.06,.05,-.32,-.45)
   panels(suit,[0x8e81be,0x7766ae],2.63,.717,2.43,2.878,16,1,.02,.414)
   for(const [e,s] of [[R,1],[L,-1]]){bar(e,ivory,[0,-1.13,0],[s*.3,-3.44,0],.97,.628,13);for(let i=0;i<6;i++)bar(e,0xa596c6,[.906*sin(i),-1.13,.911*cos(i)],[s*.3+.604*sin(i),-3.427,.616*cos(i)],.087)}
   break
 }
 case 'Oriel':{
   rest(.335,.895,-.16,-.24,.14)
   for(const s of [-1,1]){
    tassel(h,red,s*2.03,1.33,.064,1.96)
    tassel(b,red,s*1.12,3.47,.964,2.43)
    bar(b,ivory,[s*1.057,3.603,.736],[0,2.886,1.04],.16,.082)
    for(let k=0;k<4;k++)gem(b,amber,s*(.21+.23*k),3+k*.137,1.145-.053*k,.11,.115,.104)
   }
   break
 }
 case 'Vitra':{
   rest(.227,.612,-.168,.04,.106);curls(0xfe7257)
   for(let i=0;i<16;i++){
    const a=i*TAU/16
    gem(suit,[0xf6585b,sea,0x9150dd,0xa6bdf8][i%4],2.06*sin(a),.631,2.06*cos(a),.391,.621,.333,0,a)
   }
   for(const s of [-1,1]){ring(h,amber,s*1.3,-.381,.518,.352,.072,0);bar(h,amber,[s*1.3,-.344,.484],[s*1.3,-1.169,.484],.071)}
   break
 }
 case 'Gill':{
   rest(.276,.713,-.13,-.36);lapels(0x175968);buttons(gold)
   for(const [e,s] of [[R,1],[L,-1]]){
    bar(e,ivory,[s*.167,-1.67,.15],[s*.341,-4.084,0],.463,.873,14)
    bar(e,0x194746,[s*.341,-3.836,.01],[s*.349,-4.088,0],.851,.912,14)
   }
   ring(h,amber,.81,2.143,0,1.24,.104,.67,.41);break
 }
 case 'Sola':{
   rest(.517,.06,-.04,-.356);lapels(ivory);bracers(amber)
   for(let i=0;i<5;i++)ball(h,ink,-.67-.24*i,1.26-.48*i,-.727,.926,.791,.742)
   ring(b,amber,0,3.813,0,.68,.119);gem(b,amber,0,3.41,1.104,.253,.395,.132)
   break
 }
 case 'Orris':{
   rest(.063,.061,-.38,-.43)
   for(const s of [-1,1]){
    for(let i=0;i<3;i++)sculpt(h,'sepal',0x758246,s*(1.628+.31*i),2.16+.291*i,-.14,.32,.493,.22,0,0,s*.62)
    bar(b,gold,[.583*s,2.293,2.744],[.583*s,.303,2.744],.064)
    fold(suit,0x2e583f,[s*1.58,1.21,.703],[s*.59,.53,1],[s*.691,-3.766,1.012],[s*2.178,-3.022,.471])
   }
   break
 }
 case 'Sizzle':{
   rest(.365,.276,-.271,-.134);lapels(ivory,ink);bow(b,rose,0,3.31,1.494,.65)
   for(let i=0;i<12;i++){let a=i*TAU/12;sculpt(suit,'fang',amber,sin(a)*2.59,-1.337,cos(a)*2.59,.451,.516,.067,0,a)}
   for(let i=0;i<3;i++)sculpt(h,'fang',i===1?amber:0xf54421,-.248+i*.51,2.073,-.196,.828,1.922,.784,.014,1.146,-.33)
   break
 }
 case 'Panna':{
   rest(.41,.415,-.031,.041);curls(white)
   for(const s of [-1,1])for(let i=0;i<5;i++)ball(suit,ivory,s*(.27+i*.41),-1.02+.2*i,1.329-.12*i,.55,.816,.649)
   for(let i=0;i<5;i++){const a=.789*i;bar(h,copper,[sin(a)*1.11,1.64,cos(a)*1.11],[.18*sin(a+1)-.267,4.61,.18*cos(a+1)],.041)}
   bar(hand,copper,[0,-3.944,0],[.57,2.9,0],.102);ball(hand,silver,.62,3.033,0,.694,.412,.691);ball(hand,pink,.63,3.47,0,.653,.659,.648)
   break
 }
 case 'Moss':{
   rest(.234,.361,-.059,-.296)
   for(const s of [-1,1])for(let i=0;i<3;i++)bar(h,green,[0,1.407,0],[s*(.76+i*.24),2.04-i*.245,-.221],.336,.01,5)
   ring(other,amber,0,-.376,0,.46,.082,0);cyl(other,copper,0,-1.26,0,.552,.662,1.17);bar(other,amber,[-.431,-1.1,0],[-1.393,-.691,0],.266,.141)
   break
 }
 case 'Nana Nix':{
   rest(.09,.07,-.317,-.304);panels(suit,[0x853471,0xad4373],1.023,-2.134,1.801,2.71,13,.969,.048,.522)
   for(let j=0;j<4;j++)ring(b,j%2?0x4c6ba4:0x293c73,0,2.52-j*.445,0,1.731+.12*j,.319,1.571,0,.146)
   for(const s of [-1,1])bar(h,silver,[s*.266,1.605,-.677],[s*1.317,3.149,-.778],.079)
   break
 }
 case 'Skim':{
   rest(.256,.113,-.383,-.09);lapels(ivory);swoop(tr,sea,.211,3.491,-1.08,4.86,.43,1)
   for(let j=0;j<5;j++)sculpt(h,'fang',j%2?0x1a9594:0x0f6b73,-1.23+j*.556,1.52,-.635,.634,1.551,.741,-.15,1.1,-.439)
   ring(b,amber,0,1.346,0,1.061,.126);tassel(b,amber,.568,1.65,.936,2.581)
   break
 }
 case 'Jolt':{
   rest(.095,.61,-.23,-.043,.064);buttons(amber);bracers(amber)
   cyl(b,navy,0,3.638,0,1.302,1.891,1.147,8)
   ring(b,amber,0,4.163,0,1.91,.077)
   for(let i=0;i<4;i++)ball(h,ink,-.657-i*.513,1.117+i*.493,-.671,.656-i*.066,.722-i*.08,.746-i*.069)
   break
 }
 case 'April':{
   rest(.106,.557,-.175,-.125,.052);lapels(0xf59b08,ivory);crown(suit,ivory,0,-.767,0,2.15,12)
   for(let j=0;j<7;j++){let a=PI*.5+j*PI/6;sculpt(tr,'sepal',j%2?0xed8f0e:amber,2.423*sin(a),-.443,2.628*cos(a),.911,2.761,.39,-.306,a,0)}
   box(b,ink,0,1.643,1.117,.992,.619,.215);box(b,amber,0,1.643,1.267,.670,.336,.126)
   break
 }
 case 'Ducky':{
   rest(.252,.799,-.227,-.609,.04)
   for(const s of [-1,1]){
    const e=s>0?R:L
    for(let j=0;j<4;j++)bar(e,j%2?navy:ivory,[s*.274,-1.902-j*.361,0],[s*.274,-2.28-j*.361,0],.58,.57)
    bar(b,amber,[s*.784,1.17,.653],[s*.71,3.37,.71],.811)
   }
   for(let j=0;j<2;j++)box(b,ink,0,1.416+.627*j,1.436,1.16,.251,.269)
   break
 }
 case 'Rivet':{
   rest(.054,.348,-.019,-.25);lapels(ivory);buttons(amber)
   for(const [e,s] of [[R,1],[L,-1]]){
    bar(e,navy,[0,0,0],[s*.326,-2.98,.121],.876,.726,10)
    bar(e,amber,[0,-.1,.011],[s*.221,-.69,.066],.891,.912,10)
    bar(e,navy,[s*.304,-2.798,.121],[s*.311,-3.237,.079],.891,.924,10)
   }
   for(let j=0;j<8;j++)ring(b,ink,-1.6+.26*sin(j),3.791-j*.589,.995,.376,.115,.367,j*PI/2)
   crown(hand,amber,2.16,-2.66,.41,2.061,12)
   break
 }
 case 'Pip & Gulp':{
   rest(.354,.256,-.303,-.172);lapels(0xa47dbf)
   for(const s of [-1,1]){ring(h,copper,s*.647,.955,1.219,.47,.152,0);ball(h,sea,s*.647,.955,1.224,.427,.426,.103)}
   for(let i=0;i<5;i++)ring(hand,amber,.993,1.026+.29*i,-.823+.19*i,.452,.056)
   break
 }
 case 'Iris':{
   rest(.329,.221,-.61,-.145);lapels(ivory)
   for(let i=0;i<10;i++){let a=i*TAU/10;sculpt(b,'sepal',ivory,sin(a)*1.142,3.58,cos(a)*1.142,.511,.681,.231,0,a)}
   for(let i=0;i<3;i++){
    box(other,ivory,-.26,-.755-i*1.441,.1+i*.471,1.303,1.56,.1,-.322,0,-.163)
    box(other,i%2?0x9881a5:0x6a495d,-.26,-.642-i*1.441,.236+i*.471,1,1.02,.084,-.322,0,-.163)
   }
   break
 }
 case 'Slice':{
   rest(.204,.361,-.105,-.44,.087);swoop(tr,red,0,5.719,-1.38,3.298,.317,-1)
   for(const s of [-1,1])for(let i=0;i<3;i++)ball(h,ink,s*1.187,.284+i*.349,.108,.43)
   break
 }
 case 'Check':{
   rest(.129,.126,-.179,-.147,.061);lapels(ivory);buttons(amber)
   for(const s of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<2;i++){
    const at=(k,l)=>[s*(1.241+k*(.671+l*.106)),3.275-l*1.738,-1.105-l*.171]
    fold(tr,(i+j)%2?ink:ivory,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1))
   }
   for(let j=0;j<5;j++)box(hand,j%2?ink:ivory,.131-j*.044,-1.039-j*.82,.077,.438,.891,.322,0,0,-.04)
   break
 }
 case 'Rally':{
   rest(.152,.73,-.115,-.397,-.035);lapels(ivory);buttons(gold)
   for(const [e,s] of [[L,-1],[R,1]]){bar(e,0xd5de3a,[0,-.32,0],[s*.331,-3.352,0],.524,.317);bow(e,red,s*.31,-3.549,.515,.437)}
   ball(p,ivory,.451,-.659,.091,.942,1.221,.891,0,0,.346)
   break
 }
 case 'Mara':{
   rest(.239,.329,-.17,-.167,.081);lapels(ivory,amber,2.69)
   for(const s of [-1,1]){
    fold(tr,0xa3172d,[0,1.346,-1.64],[s*3.577,5.056,-1.706],[s*4.63,-5.125,-2.46],[s*1.653,-4.38,-1.844])
    line(tr,amber,.079,[0,1.346,-1.64],[s*3.577,5.056,-1.706],[s*4.63,-5.125,-2.46])
    for(let k=0;k<3;k++)sculpt(tr,'sepal',amber,s*(3.12+.336*k),-3.34,-1.81,.251,.749,.146,0,0,-s*(k-1)*.514)
   }
   fold(suit,ivory,[0,1.345,1.153],[.937,-4.157,3.051],[-.937,-4.157,3.051])
   break
 }
 case 'Corvin':{
   rest(.408,.519,-.142,-.206);lapels(ivory);buttons(gold)
   for(let j=0;j<6;j++)sculpt(h,'lock',ink,1.09+.375*j,.519-j*.519,-.871-j*.165,.547,1.221,.277,.233,.107,.554)
   for(const s of [-1,1])for(let k=0;k<4;k++)sculpt(tr,'sepal',k%2?navy:ink,s*(.612+k*.348),-.542,-1.297,.553,3.926,.279,.345,0,.119*s*k)
   box(other,ivory,-.342,-.592,.16,1.636,1.224,.109,0,0,.289);ball(other,red,-.342,-.59,.253,.198)
   break
 }
 case 'Skip':{
   rest(.768,.457,-.41,-.11);lapels(ivory);buttons(gold)
   swoop(tr,red,-.69,3.09,-1.01,6.381,.452,-1)
   for(let j=0;j<4;j++)box(h,ink,1.641,-.716-j*.119,1.759,.52,.067,.049)
   for(const s of [-1,1])ball(h,white,-.32+s*.617,.638,2.31,.071)
   break
 }
 case 'Toll':{
   rest(.625,.84,-.14,-.375);bracers(gold)
   for(const [o,s] of [[hand,1],[other,-1]])for(let j=-1;j<=1;j++){
    const x=s*j*.552,y=-1.12-abs(j)*.477
    line(o,copper,.057,[0,0,0],[x,y,0])
    cyl(o,gold,x,y-.328,0,.439,.138,.64,10);ring(o,amber,x,y-.625,0,.432,.071);ball(o,ink,x,y-.71,0,.142)
   }
   ball(h,0xc0fffc,-.247,.421,.989,.127)
   break
 }
 case 'Nell':{
   rest(.233,.813,-.178,-.31,.044);lapels(ivory);buttons(amber)
   for(let j=0;j<12;j++)ring(b,gold,1.253-.198*j,2.781-j*.217,.641+.647*sin(j*.27),.149,.044,0,j*.814)
   for(const e of [R,L])for(let j=0;j<3;j++)ball(e,amber,(e===R?1:-1)*.323,-2.781-.221*j,.546,.078)
   break
 }
 }
}
