export const prefs={music:32,sfx:60,on:true,zoom:100,shake:true,numbers:true,mode:'Auto'}
try{Object.assign(prefs,JSON.parse(localStorage.elsefall||'{}'))}catch{}
let ctx,bus,noise,on=false,last=0
const track=new Audio('art/ride.mp3');track.loop=true;track.preload='none'
export function apply(){try{localStorage.elsefall=JSON.stringify(prefs)}catch{}track.volume=prefs.music*.0045;if(bus)bus.gain.value=prefs.on?prefs.sfx*.004:0;if(on&&prefs.on&&prefs.music&&!document.hidden)track.play().catch(()=>{});else track.pause()}
document.addEventListener('visibilitychange',apply)
export function unlock(){
 if(!on){on=true;apply()}
 if(!ctx)try{ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();const limiter=ctx.createDynamicsCompressor();bus.connect(limiter);limiter.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;apply()}catch{}
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
}
function osc(a,b,t,v,n=false,delay=0){const s=ctx.currentTime+delay,g=ctx.createGain(),src=n?ctx.createBufferSource():ctx.createOscillator(),f=n?ctx.createBiquadFilter():src;if(n){src.buffer=noise;f.type='bandpass';f.Q.value=1.35;src.connect(f)}f.frequency.setValueAtTime(a,s);f.frequency.exponentialRampToValueAtTime(b,s+t);f.connect(g);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+t*(n?.19:.045));g.gain.exponentialRampToValueAtTime(.0001,s+t);g.connect(bus);src.start(s);src.stop(s+t+.01);src.onended=()=>g.disconnect()}
export function sound(type,n=''){
 if(!ctx||!prefs.on||!prefs.sfx)return
 if(type==='tap'){osc(1150,640,.12,.17);osc(3200,2000,.08,.1,true)}
 if(type==='start'||type==='win'){osc(126,41,.8,.64);osc(280,2400,.68,.39,true);osc(740,742,.96,.19,false,.13)}
 if(type==='hit'||type==='attack'){if(ctx.currentTime-last<.06)return;last=ctx.currentTime;osc(164,51,.17,.45);osc(5100,245,.19,type==='hit'?.56:.32,true)}
 if(['q','e','r'].includes(type)){osc(650+130*((n.charCodeAt(0)||65)%10),4600,.32,.42,true);osc(400,65,.36,.21);osc(2100,140,.43,.58,true,.1)
 if(type==='r'){osc(98,36,.85,.65,false,.21);osc(1420,1210,.75,.16,false,.33);osc(4000,670,.6,.65,true,.27)}
 if(['Toll','Vitra','Tess'].includes(n))osc(1550,1500,.78,.18,false,.08)
 if(['April','Smudge','Ducky'].includes(n))for(let i=0;i<6;i++)osc(270+Math.random()*440,1400,.12,.17,false,.035*i)}
 if(['buy','recall','level'].includes(type)){osc(1140,1138,.32,.3);osc(1702,1698,.53,.16,false,.09)}
 if(type==='death'){osc(212,48,.93,.5);osc(600,125,.91,.55,true)}
}
