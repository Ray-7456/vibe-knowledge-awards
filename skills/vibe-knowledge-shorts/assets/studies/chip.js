{
// A deliberately small throughput model: one input per compute unit per step.
const tall=H>W,ivory='#f5f5df',mint='#59efc0',amber='#ffbd67',gray='#a2bbca';
function state(t,v){
 const n=v??(t<5?2:t<9?5:8);
 return {n,busy:Math.min(n,8),idle:8-Math.min(n,8)}
}
function verify(){return [0,2,5,8].map(n=>({case:'每拍供给 '+n,ok:state(0,n).idle===8-n}))}
function body(x,y,w,h,r,f,l,lw=2){
 c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,lw)
}
const bg=layer(W,H,()=>{
 box(0,0,W,H,rad(W*.43,H*.52,W,'#143755','#08192c','#040f1d'));
 const r=rng(29);
 for(let i=0;i<88;i++){
  let x=Math.floor(r()*W/25)*25,y=Math.floor(r()*H/25)*25;
  let dx=r()>.5?1:-1,dy=r()>.5?1:-1;
  path('M'+x+' '+y+'h'+dx*90+'l'+dx*45+' '+dy*45+'v'+dy*120,null,'#6095ad16',1.65);
  dot(x,y,3.3,'#89d3ea24')
 }
 texture(.05)
});
function unit(x,y,lit,packet){
 group(()=>{
 let a=lit?mint:'#7a95a3';
 body(-35,-35,70,70,10,'#071726','#132937',3);
 if(lit){c.shadowBlur=14;c.shadowColor='#40c89f88'}
 body(-32,-33,64,63,7,lit?lin(-33,-32,40,33,'#b6ffe7','#3be7b8','#0cab97'):'#1b3549',lit?'#adffe6':'#587289',1.7);
 c.shadowBlur=0;
 if(!tall)c.rotate(PI/2);
 if(packet){
  for(let j=-1;j<=1;j++)line(-14,j*9,14,j*9,lit?'#064d48':'#5b7488',4)
 }else if(lit){
  path('M-13 -9 L-3 0 L-13 9 M3 9 H15',null,'#144a45',4)
 }else{
  line(-6,-10,-6,10,a,4);line(6,-10,6,10,a,4)
 }
 },x,y)
}
function wire(x,y,x2,y2,on,t){
 line(x,y,x2,y2,'#031321',10);
 line(x,y,x2,y2,on?'#268b88':'#293e52',4);
 if(!on)return;
 {
  let k=t%1;
  group(()=>{c.shadowColor=mint;c.shadowBlur=12;body(-6,-15,12,30,5,'#abffe6')},mix(x,x2,k),mix(y,y2,k),tall?0:PI/2)
 }
}
function bank(x,y,t,n,pkt){
 group(()=>{
 let w=708,h=pkt?122:172;
 for(let i=0;i<58;i++){
  const u=-337+i*11.8;
  for(let j of [-1,1])box(u,j*(h/2+7)-7,5,14,'#c49e61')
 }
 body(-w/2,-h/2+9,w,h,18,'#020c18','#091525',3);
 body(-w/2,-h/2,w,h,18,lin(-300,-88,350,97,'#325267','#10283b','#173f4b'),'#78949e',2.3);
 body(-w/2+9,-h/2+9,w-18,h-18,10,'#0a1f30','#34596b');
 for(let i=0;i<8;i++)unit((i-3.5)*83,0,i<n,pkt);
 },x,y,tall?0:-PI/2,tall?1:.78)
}
scene({name:'供给与计算',duration:14,cuts:[5,9],label:'每拍送入的数据',min:0,max:8,step:1,initial:2,pick:t=>state(t).n,format:v=>v+' 份',presets:[['供给少',2],['供给足',8]],verify,
 draw(t,v){
 const {busy:n,idle}=state(t,v),cx=tall?413:800;
 c.drawImage(bg,0,0);
 const title='芯片为什么会等数据？';
 if(tall){
  txt('芯片原理   /   简化模型',66,144,28,amber,sans,600);
  txt(title,58,237,70,ivory,sans,800);
  txt('每拍送入 '+n+' 份数据',64,376,40,mint,sans,700);
  bank(cx,496,t,n,true);
  for(let i=0;i<8;i++){let x=cx+(i-3.5)*83;wire(x,571,x,820,i<n,t)}
  bank(cx,920,t,n,false);
  txt('正在计算',69,1093,33,gray);txt(n+' / 8',252,1095,54,mint,mono,700);
  txt('等待',541,1093,33,gray);txt(idle+' 个',640,1095,46,amber,sans,700);
  line(66,1156,762,1156,'#5c819b');
 }else{
  txt(title,88,90,63,ivory,sans,800);
  txt('芯片原理   /   简化模型',1500,95,28,amber,sans,600,'right');
  txt('每拍送入 '+n+' 份数据',83,461,34,mint,sans,700);
  bank(446,460,t,n,true);
  for(let i=0;i<8;i++){let y=460-(i-3.5)*83*.78;wire(503,y,1008,y,i<n,t)}
  bank(1086,460,t,n,false);
  txt('正在计算',1234,312,33,gray);txt(n+' / 8',1228,397,79,mint,mono,700);
  txt('等待',1234,518,33,gray);txt(idle+' 个',1230,600,64,amber,sans,700)
 }
 let sentence=n===8?['供给跟上了，','8 个单元都能开工。']:['每个单元每拍需要 1 份数据。','只送来 '+n+' 份，就有 '+idle+' 个在等。'];
 if(tall)sentence.forEach((s,i)=>studio.fit(s,65,1230+68*i,701,46,ivory,{min:35,weight:700}));
 else studio.fit(sentence.join(''),800,829,1430,40,ivory,{align:'center'})
 }})
}
