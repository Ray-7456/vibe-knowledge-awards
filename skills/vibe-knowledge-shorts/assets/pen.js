const canvas=document.querySelector('canvas'), W=film.w||1600,H=film.h||900;
canvas.width=film.width||1920; canvas.height=Math.round(H*canvas.width/W);
let c=canvas.getContext('2d',{alpha:false,willReadFrequently:location.search.includes('export')});
const PI=Math.PI,T=PI*2,{sin,cos,sqrt,abs,pow}=Math, clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function E(t,a,b){return ease((t-a)/(b-a))}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function group(fn,x=0,y=0,r=0,s=1,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
function fade(a,fn){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function layer(w,h,fn,s=1){const a=document.createElement('canvas');a.width=w*s;a.height=h*s;let b=c;c=a.getContext('2d');c.scale(s,s);fn();c=b;return a}
function grad(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function lin(x,y,a,b,...colors){return grad(c.createLinearGradient(x,y,a,b),colors)}
function rad(x,y,r,...colors){return grad(c.createRadialGradient(x,y,0,x,y,r),colors)}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function paint(f,l,w=1,p){if(f){c.fillStyle=f;p?c.fill(p,'evenodd'):c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w;p?c.stroke(p):c.stroke()}}
function oval(x,y,a,b,f,l,w=1,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,T);paint(f,l,w)}
function dot(x,y,r,f,l,w){oval(x,y,r,r,f,l,w)}
function arc(x,y,r,a,b,l,w=1){c.beginPath();c.arc(x,y,r,a,b);paint(null,l,w)}
function path(d,f,l,w){paint(f,l,w,new Path2D(d))}
function line(x,y,a,b,l,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,l,w)}
const serif='Georgia,"STSong","SimSun",serif',sans='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif',mono='Consolas,monospace';
function txt(v,x,y,size,color,font=sans,weight=500,align='left',spacing=0){c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.letterSpacing=spacing+'px';c.fillText(v,x,y);c.letterSpacing='0px'}
function noise(seed){let r=rng(seed);return layer(420,420,()=>{let im=c.createImageData(420,420);for(let i=0;i<im.data.length;i+=4){let a=r();im.data[i]=im.data[i+1]=im.data[i+2]=a<.5?0:255;im.data[i+3]=abs(a-.5)*255}c.putImageData(im,0,0)})}
const grain=noise(72);
function texture(a){fade(a,()=>box(0,0,W,H,c.createPattern(grain,'repeat')))}
const scenes=[];
function scene(spec){spec.start=scenes.reduce((s,q)=>s+q.duration,0);scenes.push(spec)}
