const fs=require('fs'),sharp=require('sharp');
const paths=[
 ['7b6c9',[.255,.49,.744]],['6914c',[.23,.47,.74]],['885e3',[.245,.49,.74]],['97012',[.23,.49,.737]],['2e905',[.327,.676]],['799ad',[.27,.49,.73]],['ab63c',[.23,.47,.735]],['adad2',[.24,.465,.735]],['92595',[.245,.466,.72]],['6d122',[.198,.392,.577,.829]],['2c6b0',[.19,.366,.602,.805]],['72e1a',[.26,.55,.776]],['b86ea',[.318,.694]],['a9547',[.193,.414,.758]],['e672a',[.242,.488,.741]],['2e0a2',[.33,.67]]
];
const labels=[['Smudge','Tess','Paige','Penny'],['Vitra','Gill','Sola','Orris'],['Fen','Hocus','Snooze','Oriel'],['Rivet','Pip & Gulp','Iris','Slice'],['Skip','Toll','Nell'],['Sizzle','Panna','Moss','Nana Nix'],['Check','Rally','Mara','Corvin'],['Skim','Jolt','April','Ducky'],['Elian','Roux','Aurelio','Bram'],['Kitt','Neris','Vesper','Caspian','Miri'],['Elo','Axiom','Lune','Vey','Cairn'],['The Fourfold','Opal','Tavu','Senn'],['Umbra','Rivenne','Aven'],['June','Else','Vaunt','Zip'],['Sunday','Fume','Relay','Cielle'],['Fleur','Gouache','Wren']];
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const dir='elsefall/dist/art/folio';fs.mkdirSync(dir,{recursive:true});
(async()=>{let outputs=[];
for(let row=0;row<paths.length;row++){
 const [pat,parts]=paths[row], file='generated_images/'+fs.readdirSync('generated_images').find(s=>s.startsWith('exec-'+pat));
 const {data:D,info:{width:w,height:h}}=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const img=await loadImage(file),ink=(x,y)=>{let n=3*(y*w+x);return Math.max(0,247-Math.min(D[n],D[n+1],D[n+2]))};
 const seams=parts.map(r=>{
   let t=Math.floor(w*r),delta=Math.floor(.088*w),k=2*delta+1,l=t-delta,S=new Int32Array(k*h),V=new Float32Array(k);
   for(let y=0;y<h;y++){
    let A=new Float32Array(k);for(let j=0;j<k;j++){
      let best=1e15;
      for(let a=Math.max(0,j-3);a<=Math.min(k-1,j+3);a++){
        let m=V[a]+Math.abs(j-a)*.65;if(m<best){best=m;S[y*k+j]=a}
      }
      let cost=0;for(let a=-7;a<=7;a++)cost+=ink(j+l+a,y)*(Math.abs(a)>4?.1:1)
      A[j]=best+cost+Math.abs(j-delta)*.003
    }V=A;
   }
   let j=V.indexOf(Math.min(...V)),seam=[],n=0;
   for(let y=h-1;y>=0;y--){seam[y]=l+j;if(ink(l+j,y)>55)n++;j=S[y*k+j]}
   if(n>4)console.log('Narrow margin',row,t,n);
   return seam
 });seams.unshift(Array(h).fill(0));seams.push(Array(h).fill(w));
 for(let col=0;col<parts.length+1;col++){
  const name=labels[row][col];let x0=w,y0=h,x1=0,y1=0;
  for(let y=0;y<h;y++)for(let x=seams[col][y];x<seams[col+1][y];x++)if(ink(x,y)>52){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const wid=x1-x0+23,ht=y1-y0+23,c=createCanvas(wid,ht),g=c.getContext('2d');
  g.fillStyle='white';g.fillRect(0,0,wid,ht);g.translate(-x0+11,-y0+11);g.beginPath()
  for(let y=0;y<h;y++)g.lineTo(seams[col][y],y)
  for(let y=h-1;y>=0;y--)g.lineTo(seams[col+1][y],y)
  g.closePath();g.clip();g.drawImage(img,0,0);
  const path=dir+'/'+name.replace(/[^a-z]/ig,'')+'.webp';
  await sharp(c.toBuffer('image/png')).webp({quality:94}).toFile(path);outputs.push(path)
 }
}
fs.writeFileSync('artbook/rows.json',JSON.stringify(outputs));})();
