import {BOOK} from '/workspace/sites/elsefall/dist/js/codex.js';
import fs from 'node:fs';
const attacks=Object.fromEntries(fs.readFileSync('/workspace/scratch/8486d139521b/tmp/pdfs/third/attacks.txt','utf8').trim().split('\n').map(s=>s.split('|')));
const heroes={
 Penny:[940,24,84,.68,37,1.3,44,5,34,14,45],
 Hocus:[1050,26,92,.72,21,6,37,1,37,17,44],
 Snooze:[1190,24,81,.82,14,4,16,5,36,19,35],
 Oriel:[1090,26,92,.71,13,1.8,38,1.8,50,16,46],
 Gill:[965,23,76,.81,33,4,40,2,48,18,45],
 Sola:[935,24,85,.66,36,3.7,47,2,45,17,43],
 Orris:[1210,22,75,.8,31,5.5,39,4,31,18,36],
 Sizzle:[1270,24,96,.78,13,4,17,5.5,14,18,47],
 Panna:[980,24,78,.82,34,3.2,42,5,44,19,41],
 Moss:[1380,22,78,.81,25,4.2,29,4,37,17,25],
 'Nana Nix':[980,23,75,.81,34,4.5,47,4.3,44,18,48],
 Skim:[1080,26,89,.72,18,4.3,46,5,30,17,54],
 Jolt:[920,25,85,.66,39,3,45,4,54,17,55],
 Rivet:[1260,24,94,.83,15,4,20,5,33,18,32],
 'Pip & Gulp':[1170,24,76,.82,31,4.4,29,4.6,40,18,40],
 Iris:[970,24,75,.81,34,3.5,36,5,44,17,60],
 Check:[1250,24,91,.8,15,4.2,28,4,29,18,35],
 Rally:[930,24,85,.67,38,3.4,47,4.3,38,17,48],
 Mara:[1270,24,95,.77,13,3.8,20,5.2,19,16,36],
 Corvin:[1070,26,94,.71,13,4.2,40,4.5,48,17,55],
 Nell:[980,24,75,.82,34,3.5,44,4,40,17,55]
};
let out='';
for(const [name,[hp,s,d,cd,ar,q,qr,e,er,r,rr]] of Object.entries(heroes)){
  const b=BOOK[name],a=b.att;
  const args=[name,b.role,'#'+b.colors[1],hp,s,d,a[0],[...attacks[name].split('~'),cd,ar],[...a[1],q,qr],[...a[2],e,er],[...a[3],r,rr]];
  out+='  '+JSON.stringify(name)+': hero('+args.map(x=>JSON.stringify(x)).join(', ')+'),\n';
}
fs.writeFileSync('/workspace/scratch/8486d139521b/additional.txt',out);
