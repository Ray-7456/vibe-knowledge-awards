// 120 bpm. The same PCM feeds Web Audio and the offline encoder.
film.score=duration=>{
 const sr=24000,m=new Float32Array(duration*sr),random=rng(971);
 function voice(at,length,f){
 let j=Math.round(at*sr),n=Math.min(Math.floor(length*sr),m.length-j);
 for(let i=0;i<n;i++)m[j+i]+=f(i/sr,i/n)
 }
 const hz=k=>440*pow(2,(k-69)/12),exp=Math.exp;
 function key(t,k,g,l,type=0){
 const w=T*hz(k);
 voice(t,l,(s,u)=>{
 let p=s*w;
 let a=type===0?(sin(p+.36*sin(2.002*p)*exp(-6*s))+.3*sin(p*2.001)+.14*sin(3.01*p)*exp(-6*s))*(1-exp(-350*s))*exp(-4.2*u):
 type===1?(sin(p)+.36*sin(2*p)+.44*sin(p*1.005))*(1-exp(-5*s))*exp(-1.1*u):
 (sin(p)+.22*sin(2.756*p)+.31*sin(4.05*p))*(1-exp(-680*s))*exp(-6*u);
 return g*a*E(u,1,.74)
 })
 }
 function pluck(t,k,v=.11,len=1.35,mode=0){key(t,k,v,len,mode);key(t+.375,k,v*.23,len,mode);key(t+.75,k,v*.11,len,mode)}
 function hit(t,v){voice(t,.45,(s,u)=>v*sin(T*(49*s+2.8*(1-exp(-32*s))))*exp(-11*s)*E(u,1,.7))}
 function tick(t,v,k){voice(t,.115,(s,u)=>v*(.56*sin(T*k*s)+.44*(random()*2-1))*exp(-65*s))}
 let chords=[[50,57,64,66],[47,54,61,62],[43,50,59,66],[45,52,59,61],[47,54,61,62],[42,49,57,64],[43,50,59,62],[45,52,57,64],[43,50,59,66],[50,57,61,64],[45,52,59,61],[50,57,62,66]];
 for(let i=0;i<12;i++){
 let t=i*4,L=chords[i],gears=i>=4&&i<8,night=i>=8;
 for(let j=0;j<L.length;j++)key(t+j*.045,L[j],j===0?.086:.048,5,1);
 key(t,L[0]-12,.085,4.7,1);
 if(!night){
 for(let j=0;j<8;j++){
 if(j%4===0||gears&&j%2===0)hit(t+j*.5,gears?.19:.12);
 if(gears)key(t+j*.5,L[j%4]-12,.088,.45);
 pluck(t+j*.5,L[[0,1,2,1,3,2,1,2][j]]+(gears?0:12),gears?.061:.074,.87);
 if(j%2===1)tick(t+j*.5+.25,.049,gears?1300:2300)
 }}
 let tune=[[78,81,76,74],[73,74,78,81],[83,81,78,74],[76,81,85,88],[83,78,74,73],[76,73,69,76],[78,79,83,86],[85,81,76,73],[71,74,78,81],[78,76,73,69],[71,73,76,81],[78,76,74,86]][i];
 tune.forEach((k,j)=>pluck(t+[0,.75,1.5,2.75][j],k,night?.085:.094,night?3.6:1.7,gears?2:0))
 }
 for(let i=0;i<65;i++)tick(8.1+3.25*sqrt(i/65),.05,900+i*25);
 for(let [a,b,n] of [[16,19,18],[19.38,22.7,18],[23.3,29.55,36]]){
 for(let i=1;i<=n;i++){
 let u=.5-sin(Math.asin(1-2*i/n)/3);
 tick(mix(a,b,u),.14,i%2?1372:1964)
 }}
 for(let t of [8,16,32]){
 let lp=0;
 voice(t-1,1.7,(s,u)=>{lp+=.14*(2*random()-1-lp);return .28*lp*E(s,0,1)*E(s,1.7,1)});
 hit(t,.21)
 }
 for(let i=0;i<m.length;i++)m[i]=.84*Math.tanh(1.55*m[i])*E(i,0,550)*E(i,m.length,m.length-42500);
 return m
}
