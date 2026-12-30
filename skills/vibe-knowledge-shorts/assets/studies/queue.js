{
// One batch arrives at the start of each step. No transit time. FIFO.
function simulate(n,capacity){
 let waiting=[],done=0;
 for(let i=0;i<n;i++){
   waiting.push(i*3+1,i*3+2,i*3+3);
   done+=waiting.splice(0,capacity).length
 }
 return {waiting,done}
}
function verify(){
 return [1,2,3,4].map(v=>{
  const s=simulate(10,v);
  return {case:'每秒最多处理 '+v+' 箱',ok:s.waiting.length===Math.max(0,30-10*v)&&s.done+s.waiting.length===30&&s.waiting.every((id,i)=>id===s.done+1+i)}
 })
}
function crate(id,x,y,s){
 group(()=>{
 path('M-43 -39 H43 V40 H-43 Z',lin(0,-39,0,40,'#ffda85','#cc7434'),'#592c1b',2);
 path('M-43 -39 L-27 -52 H56 L43 -39Z','#fff0b3','#60391c',2);
 path('M43 -39 L56 -52 V28 L43 40Z','#965025','#60391c',2);
 box(-9,-39,18,25,'#98602a');box(-29,-4,58,34,'#fff7dd');
 txt(String(id).padStart(2,'0'),0,13,28,'#462813',mono,700,'center')
 },x,y,0,s)
}
scene({name:'分拣线',duration:16,cuts:[2,12],label:'每秒最多处理',min:1,max:4,step:1,initial:2,presets:[['慢一箱',2],['刚好',3],['有余量',4]],format:v=>v+' 箱',verify,
 draw(t,v){
 const n=v==null?Math.floor(clamp((t-2)/10)*10+1e-6):10,cap=v??2,s=simulate(n,cap);
 const {ink,focus,alt}=studio.set('drafting',t);
 txt('箱子为什么越积越多？',85,104,64,ink,sans,700);
 txt('第 '+n+' 秒末',1500,98,40,focus,sans,700,'right');
 line(87,171,1510,171,ink+'66');
 txt('到货   3 箱 / 秒',95,239,38,ink);
 txt('最多处理   '+cap+' 箱 / 秒',1510,239,38,ink,sans,600,'right');
 box(82,569,1419,66,'#0c1b28');
 for(let i=0;i<35;i++)group(()=>{
 dot(0,0,16,'#5b8199',ink,2);line(-9,0,9,0,'#1a374d',5)
 },114+40*i,599,t*2);
 box(1233,318,230,251,'#0c2239');box(1260,406,176,161,'#061624');
 txt('分拣',1348,366,37,alt,sans,700,'center');
 for(let i=0;i<s.waiting.length;i++)crate(s.waiting[i],1159-(i%10)*109,525-105*Math.floor(i/10),1);
 if(!s.waiting.length)txt('无积压',680,465,47,alt,sans,700,'center');
 txt('累计到货  '+n*3,98,695,38,ink);txt('已处理  '+s.done,623,695,38,alt);txt('待处理  '+s.waiting.length,1498,695,41,focus,sans,700,'right');
 studio.fit(cap===2?'每秒多来一箱。十秒后，正好积压十箱。':cap===1?'每秒多来两箱。十秒后，积压二十箱。':'处理能力跟得上到货，每秒结束时都能清空。',800,800,1450,39,ink,{align:'center'});
 txt('简化模型  ·  初始为空，每秒先到货再处理，忽略运输时间',800,861,23,ink,sans,500,'center')
 }})
}
