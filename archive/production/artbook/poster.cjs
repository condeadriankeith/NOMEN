const fs=require('fs'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
for(let [font,f] of [['Fraunces_700Bold','Display'],['DMSans_700Bold','SansD']])GlobalFonts.registerFromPath('elsefall/dist/fonts/'+font+'.ttf',f)
;(async()=>{
const {BOOK}=await import('../elsefall/dist/js/codex.js'),{additions,titles,plate}=await import('../elsefall/dist/js/folio.js')
let names=Object.keys(BOOK).concat([null],additions)
const W=4800,H=7540,c=createCanvas(W,H),g=c.getContext('2d'),ink='#0d2039',red='#bc422d',gold='#aa7937'
function txt(s,x,y,z,col=ink,f='SansD',a='center'){g.fillStyle=col;g.textAlign=a;g.font=z+'px '+f;g.fillText(s,x,y)}
function line(y){g.fillStyle='#ddcfb6';g.fillRect(124,y,W-248,3)}
g.fillStyle='white';g.fillRect(0,0,W,H);txt('NOMEN',118,282,274,ink,'Display','left');txt('THE HEROES OF ORRA',4670,176,85,ink,'Display','right');txt('31   FOUNDING HEROES       /       32   NEW ARRIVALS',4665,267,45,red,'SansD','right');line(357)
for(let [i,n] of names.entries()){
 let x=405+570*(i%8),y=390+868*Math.floor(i/8)
 if(i===31){g.strokeStyle=gold;g.lineWidth=5;for(let r of [152,165]){g.beginPath();g.arc(x,y+324,r,0,Math.PI*2);g.stroke()}for(let a=0;a<60;a++){g.save();g.translate(x,y+324);g.rotate(a*Math.PI/30);g.fillStyle=gold;g.fillRect(-2,112,4,a%5?10:26);g.restore()}txt('03:17',x,y+350,70,ink,'Display');txt('ASTER',x,y+567,39,red);continue}
 let im=await loadImage('elsefall/dist/'+plate(n)),k=Math.min(547/im.width,671/im.height)
 g.drawImage(im,x-im.width*k/2,y+344-im.height*k/2,im.width*k,im.height*k)
 txt(n,x,y+743,55,ink,'Display');txt(BOOK[n]?.role.toUpperCase()||titles[i-32],x,y+799,34,i<31?'#45627e':red)
 if(i%8===0)line(y+843)
}
txt('ORRA    /    CHARACTER ATLAS',130,7459,38,ink,'SansD','left');txt('63   ENTRIES      ✦      EDITION III',4670,7459,38,red,'SansD','right')
fs.writeFileSync('NOMEN_Roster.jpg',c.toBuffer('image/jpeg',95))
})()
