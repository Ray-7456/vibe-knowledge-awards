{
const gold=180*(3-sqrt(5)),ink='#173e31',rust='#b74719',paper='#fff3cf',N=610;
function leaf(x,y,r,s){
 group(()=>{
 const d='M0 0 C-46 -72 22 -176 128 -147 Q240 -143 300 -190 C247 -95 247 61 103 71 Q43 77 0 0Z';
 path(d,lin(0,-160,40,70,'#638248','#335d36','#153d30'),ink,1.5);
 c.clip(new Path2D(d));path('M-5 0 Q154 -30 300 -190',null,'#b8bf64',3);
 for(let i=0;i<45;i++){
 let u=i/45,X=308*u,Y=-60*u-130*u*u;
 path('M'+X+' '+Y+' q20 -62 -46 -176 M'+X+' '+Y+' q80 9 154 108',null,i%5?'#bdce6b55':'#d4d472a0',i%5?.85:2.4)}
 },x,y,r,s)
}
function florets(k){
 let R=rng(k*300+74);
 return layer(1100,1100,()=>group(()=>{
 for(let i=0;i<29;i++)group(()=>{
 let a=153+R()*24, len=270+R()*70, bend=R()*54-27;
 group(()=>{
 let tip=len*.95;
 let d='M0 0 C38 -36 79 -58 '+(tip*.71)+' -32 Q'+(tip-9)+' -10 '+len+' '+bend+' Q'+(len-24)+' '+(bend+7)+' '+(tip-22)+' 25 Q105 84 0 0 Z';
 path(d,lin(0,0,len,0,...(k?['#a33309','#e86b00','#ffb309','#ffdb4d']:['#bd4704','#ff9a03','#ffcc16','#ffea6e'])),'#b9590b',1.4);
 c.clip(new Path2D(d));
 for(let j=-18;j<19;j++){
 const h=j*3.7;
 path('M0 0 Q130 '+h+' '+(len+3)+' '+(bend+h*.25),null,j<0?'#fff79570':'#a9480a50',j%5?.85:2)
 }
 for(let j=0;j<130;j++){let x=R()*len;dot(x,R()*80-40,R()*1.5,'#90280644')}
 },a,0,R()*.13-.065,1,k?1.07:.92)
 },0,0,(i+.48*k+R()*.24)*T/29)
 },550,550),1.35)
}
let back=florets(1),front=florets(0);
const seeds=Array.from({length:8},(_,i)=>layer(32,32,()=>{
 const p=['#5a341b','#6c3614','#693413','#814110','#824007','#864909','#b66308','#be7607'][i];
 oval(16,16,14.8,12.4,rad(13,10,18,i>4?'#ffdb43':'#f9b83d',p,'#28170c'),'#351b0a',1.5);
 oval(16,17,7.5,6.5,'#2a160d');arc(16,15,8,3.7,5.5,'#ffe082',1.4);
},2));
function coord(i,A){let r=239*sqrt((i+.5)/N),a=i*A*PI/180;return [cos(a)*r,sin(a)*r]}
function bloom(t,A,n,h){
 let z=1.01+.038*sin(t*.7)+.38*E(t,2.5,4)-.34*E(t,13.5,16);
 let x=1112+13*sin(t*.3)+95*E(t,2.4,4)*E(t,16,13.5),y=427+10*cos(t*.5);
 group(()=>{
 path('M-9 80 Q-15 293 83 627',null,lin(0,200,100,190,'#254327','#798444','#203824'),38);
 leaf(52,426,.06+sin(t*.86)*.038,1.42); leaf(65,466,3.9+.026*cos(t),1.4);
 },x,y);
 group(()=>{
 group(()=>c.drawImage(back,-550,-550,1100,1100),0,0,.028*sin(t*.6),.83+.15*E(t,0,2.2));
 group(()=>c.drawImage(front,-550,-550,1100,1100),0,0,-.03*sin(t*.65),.85+.14*E(t,0,1.8));
 dot(0,0,258,rad(-28,-54,300,'#613519','#3c1e0c','#75300d'),'#dc6a0a',5);
 const R=rng(412);
 for(let i=0;i<760;i++){let a=i*2.4,r=239+16*R();dot(r*cos(a),r*sin(a),1+R()*3,i%3?'#f69a04':'#ffd852')}
 fade(h,()=>{for(let i=1;i<=5;i++)dot(0,0,i*46,null,'#ffe29677',.8);for(let i=0;i<3;i++)line(0,0,239*cos(T*i/3),239*sin(T*i/3),'#fff5b9',2)});
 for(let i=0;i<n;i++){
 let [x,y]=coord(i,A),a=i*A*PI/180,sz=(10+.6*sin(i*9))*Math.min(1,(n-i)/8+.15);
 group(()=>c.drawImage(seeds[Math.floor(2+4*i/N+R()*2)],-sz,-sz,sz*2,sz*2),x,y,a)
 }
 if(abs(A-gold)<.0001&&t>11.35){
 for(let j=0;j<7;j++)fade(E(t,11.35+j*.12,11.8+j*.12)*E(t,15.94,15.4),()=>{
 c.beginPath();for(let i=31+j*3;i<Math.min(N,31+j*3+620*E(t,11.35+j*.12,12.98+j*.12));i+=21)c.lineTo(...coord(i,A));paint(null,'#ffe77e',2.8)
 })}
 },x,y,0,z);
}
scene({name:'花盘',duration:16,label:'相邻夹角',min:115,max:150,step:.01,initial:137.51,presets:[['三列',120],['黄金角',137.51]],format:v=>(v===137.51?gold:v).toFixed(2)+'°',
 draw(t,v){
 let lab=v!=null;
 if(lab)t=12.85;
 box(0,0,W,H,lin(0,0,W,H,'#f8f4dc','#f6edce','#e4dba9'));
 
 let A=lab?(v===137.51?gold:v):t<3.24||t>=8?gold:120;
 let n=lab?N: N*E(t,3.23,2.55)+(6+604*E(t,3.8,7.25))*E(t,3.24,3.65)*E(t,8,7.3)+N*E(t,8.01,11.6);
 bloom(t,A,n,abs(A-120)<.01?1:0);box(0,0,740,H,lin(354,0,732,0,'#f8f1d7','#f8f1d700'));
 txt('转 一 转    /    VIBE 知识大赏',92,77,21,ink,sans,700,0,2);
 line(92,110,493,110,ink,1.3);
 txt('01     植 物 学     /     BOTANY',92,147,19,rust,sans,700,0,2);
 fade(E(t,3.25,2.62),()=>group(()=>{
 txt('向日葵的',88,336,101,ink,serif,800);
 txt('螺旋从哪来？',84,468,93,ink,serif,800);
 txt('从花盘中心开始，试着排一排。',95,604,33,ink);
 },0,-16*E(t,0,2)));
 fade(E(t,3.23,3.65),()=>{
 txt('每放一粒，就转过',94,277,38,ink,serif,700);
 txt(A.toFixed(2)+'°',87,402,115,rust,'Georgia,serif',500);
 line(94,503,540,503,ink);
 const a=abs(A-120)<.01,b=abs(A-gold)<.0001;
 const copy=lab&&!a&&!b?['同样的 610 粒，','换个角度，空隙就变了。']:t<8||a?['三步正好转满一圈，','种子挤在三条线上。']:t<11.5?['试试黄金角。','种子错开，填进空隙。']:['接近黄金角时，','就能看见交错的螺旋。'];
 txt(copy[0],94,574,39,ink,serif,700);txt(copy[1],94,633,36,ink,serif,700);
 txt('平面排列模型   ·   非实际生长顺序',96,793,21,ink);
 });
 fade(E(t,3.1,2.65),()=>txt('Helianthus annuus',96,788,30,rust,'Georgia,serif',400,0,1));
 texture(.105)
}})
}
