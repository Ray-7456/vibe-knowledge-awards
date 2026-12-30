film.score=duration=>{
 const sr=24000,out=new Float32Array(duration*sr),R=rng(7280);
 function event(at,len,fn){
  let j=Math.round(sr*at);
  for(let i=0;i<sr*len&&i+j<out.length;i++)out[i+j]+=fn(i/sr,i/(sr*len))
 }
 function bell(at,k,vol=.1,len=2.8,soft=false){
 let w=T*440*pow(2,(k-69)/12);
 event(at,len,(t,u)=>{
 let a=t*w;return vol*(sin(a+.25*sin(2*a)*Math.exp(-3*t))+.46*sin(a*1.003)+.2*sin(2.01*a)+.07*sin(a*3.1))*E(t,0,soft?.43:.013)*Math.exp(-(soft?1.62:4.1)*u)*E(u,1,.68)
 })}
 const notes=[[38,50,57,64,65],[34,46,53,60,62],[41,48,57,60,64],[36,48,55,62,64],[31,43,50,57,58],[34,46,53,60,65],[36,48,55,60,64],[38,50,57,62,65]];
 notes.forEach((ns,i)=>{
  let t=i*4;
  ns.forEach((k,j)=>bell(t+j*.044,k,.058,5.6,true));
  for(let n=0;n<7;n++)bell(t+n*.5,ns[[2,3,4,3,2,3,4][n]]+(n%3?0:12),.043,1.89)
 });
 for(let [t,k] of [[.2,81],[1.63,77],[2.5,76],[3,74],[5.6,81],[7.2,77],[9.9,79],[11,81],[12,84],[13.2,86],[16.2,82],[18,81],[19.8,77],[21.5,76],[24.5,72],[26.7,76],[28.1,81],[29.5,77],[30,76],[31,74]]){
 bell(t,k,.096);bell(t+.375,k,.028);bell(t+.75,k,.013)
 }
 for(let at of [5.6,13.2,19.8,24.5,28.1]){
 let f=0;
 event(at-.76,1.56,(t,u)=>{f+=.12*(R()*2-1-f);return .135*f*sin(PI*u)**3})
 }
 let lo=0,hi=0;
 event(0,duration,(t,u)=>{lo+=.023*(R()*2-1-lo);hi+=.15*(R()*2-1-hi);
 return (lo*.32+hi*.045)*(.56+.4*sin(1.8*t))*(1-.92*E(t,4,6)+.92*E(t,27,29))});
 for(let i=0;i<out.length;i++)out[i]=.9*Math.tanh(1.83*out[i])*E(i,0,1600)*E(i,out.length,out.length-47000);
 return out
}
