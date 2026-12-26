// Aster Central uses ground-space coordinates identical to the tactical map.
export const pt=(x,z)=>({x,z}),copy=p=>pt(p.x,p.z),d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2,d=(a,b)=>Math.sqrt(d2(a,b)),clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),plus=(a,v,t)=>pt(a.x+v.x*t,a.z+v.z*t);
export const norm=(x,z)=>{const L=Math.sqrt(x*x+z*z)||1;return pt(x/L,z/L)},dir=(a,b)=>norm(b.x-a.x,b.z-a.z),left=v=>pt(-v.z,v.x);
export function closest(p,a,b){
 const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1),0,1);
 return pt(a.x+t*x,a.z+t*z);
}
export const ld=(p,a,b)=>d(p,closest(p,a,b));
export const flip=p=>pt(600-p.x,600-p.z),mirror=p=>pt(p.z,p.x);
export function terrain(){
 const start=pt(60,540),end=flip(start),top=[start,pt(60,112),pt(64,92),pt(74,74),pt(92,64),pt(112,60),end];
 const lanes=[top,[start,end],top.map(flip).reverse()],walls=[],brush=[],camps=[];
 const groups=[[[93,188],[109,199],[120,223]],[[97,277],[116,295],[146,295]],[[161,234],[156,247],[174,258]],[[87,329],[103,343]],[[152,337],[164,316]],[[210,257],[223,278]],[[125,398],[143,387]],[[186,372],[194,363]]];
 for(const f of [p=>p,flip,mirror,p=>flip(mirror(p))]){
   for(const g of groups){
     let a=f(pt(...g[0]));
     for(const pair of g.slice(1)){const b=f(pt(...pair));walls.push({...a,x2:b.x,z2:b.z,r:8.6,tip:b});a=b}
   }
   for(const pair of [[98,145],[151,210],[210,314],[260,250],[96,427],[150,350]])brush.push({...f(pt(...pair)),r:11});
   for(const pair of [[132,251],[135,369],[186,299]]){
     const p=f(pt(...pair));camps.push({...p,buff:pair[0]!==186?'':(p.x>p.z)===(p.x+p.z>600)?'haste':'frost'})
   }
 }
 return {lanes,walls,brush,camps}
}
export function atLane(lane,s,offset=0){
 for(let i=1;i<lane.length;i++){
   const a=lane[i-1],b=lane[i],l=d(a,b),v=dir(a,b);
   if(s<=l||i===lane.length-1)return plus(plus(a,v,clamp(s,0,l)),left(v),offset);
   s-=l;
 }
}
export function project(lane,p){
 let along=0,total=0,min=1e10;
 for(let i=1;i<lane.length;i++){
   const a=lane[i-1],b=lane[i],q=closest(p,a,b),dd=d2(q,p);
   if(dd<min){min=dd;along=total+d(a,q)}
   total+=d(a,b)
 }
 return {along,total}
}
export function navigation(w){
 const map=new Map(),N=100,L=6;
 function cells(p){return map.get(Math.floor(p.z/30)*20+Math.floor(p.x/30))||[]}
 for(const wall of w.walls){
   for(let i=Math.floor((Math.min(wall.x,wall.x2)-14)/30);i<=Math.floor((Math.max(wall.x,wall.x2)+14)/30);i++){
     for(let j=Math.floor((Math.min(wall.z,wall.z2)-14)/30);j<=Math.floor((Math.max(wall.z,wall.z2)+14)/30);j++){
       const k=j*20+i;if(!map.has(k))map.set(k,[]);map.get(k).push(wall)
     }
   }
 }
 const blocked=(a,r=2.7)=>cells(a).some(c=>ld(a,c,c.tip)<r+c.r)
 function can(a,b,r){const l=Math.floor(d(a,b)/4),v=dir(a,b);for(let j=1;j<=l;j++)if(blocked(plus(a,v,j*4),r))return false;return true}
 function move(u,p,pass=false){
   const r=Math.min(u.r,3.2);u.x=clamp(p.x,34,566);u.z=clamp(p.z,34,566);
   function push(c,q,rad){
     const dist=d(u,q);
     if(dist<rad){const v=dist?dir(q,u):pt(1,0);u.x=q.x+v.x*rad;u.z=q.z+v.z*rad}
   }
   for(const c of cells(u))push(c,closest(u,c,c.tip),c.r+r)
   if(!pass){
     for(const z of w.zones)if(z.kind==='wall'&&z.team!==u.team&&z.age>=z.delay&&z.age<z.duration){
       const q=closest(u,z,z.tip),rad=z.r+r;
       if(d2(u,q)<rad*rad){push(z,q,rad);if(u.dash)u.dash=null}
     }
     for(const t of w.structures)if(!t.dead&&Math.abs(t.x-u.x)<13&&Math.abs(t.z-u.z)<13)push(t,t,t.r+r*.65);
   }
 }
 const blockedCells=new Uint8Array(N*N),nodes=[];
 for(let i=0;i<N*N;i++){
   const p=pt((i%N+.5)*L,(Math.floor(i/N)+.5)*L);nodes[i]=p;
   if(p.x<34||p.x>566||p.z<34||p.z>566||blocked(p,3.25))blockedCells[i]=1;
 }
 const dirs=[1,-1,N,-N,N+1,N-1,-N+1,-N-1],prev=new Int32Array(N*N),queue=new Int32Array(N*N);
 function route(u,p){
   if(can(u,p,2.9))return [];
   const key=Math.floor(u.x/L)+Math.floor(u.z/L)*N;
   let best=key,err=Infinity,h=0,t=1;
   prev.fill(-1);queue[0]=key;prev[key]=key;
   while(h<t){
     const k=queue[h++],f=d2(nodes[k],p);
     if(f<err){best=k;err=f;if(err<19)break}
     for(let a=0;a<8;a++){
       const step=dirs[a],j=k+step;
       if(prev[j]!==-1||blockedCells[j])continue;
       if(a>=4){const s=step>0?N:-N;if(blockedCells[k+s]||blockedCells[k+step-s])continue}
       prev[j]=k;queue[t++]=j;
     }
   }
   const arr=[];
   for(let k=best;k!==key;k=prev[k])arr.push(nodes[k]);arr.reverse();return arr
 }
 function go(u,p,dt,speed,keep=false){
   if(!u.goal||d2(u.goal,p)>9*9||u.pathTime<=w.time){u.goal=copy(p);u.route=route(u,p);u.pathTime=w.time+1.3}
   let a=u.route;
   while(a.length&&d2(u,a[0])<6) a.shift();
   const q=a[0]||p,l=d(u,q);if(l<.12)return;
   let v=dir(u,q);
   if(!a.length)for(const t of w.structures){
     if(t.dead||d2(u,t)>220||d2(t,p)<5)continue;
     let offset=t.r+u.r*.72;
     if(ld(t,u,q)>=offset||d2(u,q)<d2(t,q))continue;
     const s=left(v),j=(t.x-u.x)*s.x+(t.z-u.z)*s.z;
     v=norm(v.x-(j>0?1:-1)*s.x*1.75,v.z-(j>0?1:-1)*s.z*1.75)
   }
   if(!keep){u.dx=v.x;u.dz=v.z}
   move(u,plus(u,v,Math.min(l,dt*speed)));u.moving=true;
 }
 return {move,go,can,blocked}
}
