const sharp=require('sharp'),[arts,sheets]=require('./efart.json'),up=process.env.BASE+'/'
const pos={Smudge:['305b0',1110,176,330],Tess:['6b710',1125,205,345],Paige:['8567c',1111,202,340],Slice:['51f49',1283,151,311],April:['e2f13',1119,191,346],Ducky:['a96e5',1226,145,295],Fen:['3c20b',1063,228,337],Skip:['d783e',1200,187,394],Vitra:['99b95',1202,259,375],Toll:['98482',1125,230,385]}
;(async()=>{for(let n in pos){
let [id,x,y,w]=pos[n],dir=up+'generated_images/',m=sharp(dir+require('fs').readdirSync(dir).find(k=>k.startsWith('exec-'+id)))
let {width}=await m.metadata(),s=width/1672
await m.clone().webp({quality:89}).toFile('dist/art/hero/'+n+'.webp')
await m.clone().extract({left:Math.round((x-w/2)*s),top:Math.max(0,Math.round((y-w/2)*s)),width:Math.floor(w*s),height:Math.floor(w*s)}).resize(192).webp({quality:95}).toFile('dist/art/thumb/'+n+'.webp')
}})()
;(async()=>{for(let i=0;i<31;i++){
 const s=i>>2,k=i%4;
 let m=sharp(up+sheets[s]),{width,height}=await m.metadata(),w=Math.floor(width/2),h=Math.floor(height/2)
 await m.extract({left:(k%2)*w+4,top:(k>>1)*h+4,width:w-8,height:h-8}).webp({quality:86}).toFile('dist/art/ult/'+i+'.webp');
 m=sharp(up+arts[s]);({width,height}=await m.metadata());
 let stops=[[0,449,863,1341,width],[0,490,848,1281,width],[0,459,902,1341,width],[0,485,856,1253,width],[0,435,843,1323,width],[0,453,899,1342,width],[0,415,892,1345,width],[0,478,1033,width]][s];
 let x=stops[k];w=stops[k+1]-x;
 await m.extract({left:x,top:0,width:w,height}).webp({quality:89}).toFile('dist/art/cast/'+i+'.webp')
}})()
