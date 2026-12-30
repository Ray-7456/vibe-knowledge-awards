// Original 14 s cue. Soft pulses become a chord as the bank fills.
film.score=D=>{
 let buf=new Float32Array(D*24000);
 function hit(t,f,g,l){
  for(let i=0;i<l*24000;i++){
   let j=Math.round(t*24000)+i,u=i/24000,a=T*f*u;
   if(j<buf.length)buf[j]+=g*E(u,0,.013)*E(u,l,l*.75)*Math.exp(-4*u/l)*(sin(a)+.29*sin(a*2.001)+.08*sin(a*4.01))
  }
 }
 for(let i=0;i<28;i++){
  let t=i*.5, f=[146.83,196,220,293.66][Math.floor(i/8)];
  hit(t,f*(i%2===0?1:1.5),.099,.93);
  if(i%2===0)hit(t,f*.5,.085,2.1);
  if(t>=5)hit(t+.25,[440,493.88,587.33,659.25][i%4],.039,.76)
 }
 for(let t of [0,5,9])for(let j=0;j<3;j++)hit(t+.1*j,[587,740,880][j],.081,2.2);
 for(let i=0;i<buf.length;i++)buf[i]*=E(i,buf.length,buf.length-18800);
 return buf
}
