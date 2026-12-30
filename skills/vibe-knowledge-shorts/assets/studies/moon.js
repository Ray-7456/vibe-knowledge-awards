{
const milk='#fff1d4',ochre='#ffbc74',aqua='#8fe3e7',deep='#07132a';
const orbit=[[0,48],[3.5,72],[5.8,90],[9.9,90],[13.2,180],[16.2,180],[19.8,270],[21.5,270],[24.5,360],[26.7,360],[30.4,405],[34,405]];
const angleAt=t=>studio.cue(orbit,t);
function phase(deg){
 const a=deg*PI/180,x=cos(a),y=-sin(a);
 const names=['新月','蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'];
 let i=(deg%360+360)%360;
 return {a,x,y,lit:(1-x)/2,brightRight:sin(a)>=0,name:names[i%90===0?i/45:2*Math.floor(i/90)+1]}
}
function verify(){
 return [0,45,90,180,270,360].map((v,i)=>{
  const p=phase(v);return {case:'轨道角 '+v+'°',ok:abs(p.lit-[0,.1464466094,.5,1,.5,0][i])<1e-6&&abs(p.x*p.x+p.y*p.y-1)<1e-7&&(v!==90||p.brightRight)&&(v!==270||!p.brightRight)}
 })
}
// Synthetic albedo: layered value noise, broad basalt-like markings and craters.
const R=rng(19121),field=Float32Array.from({length:65536},()=>R());
function fieldAt(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=ease(x-i),b=ease(y-j);
 const at=(u,v)=>field[(u&255)+256*(v&255)];
 return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b)
}
const face=layer(768,768,()=>{
 let pix=c.createImageData(768,768);
 for(let j=0;j<768;j++)for(let i=0;i<768;i++){
 let u=(i-384)/384,v=(j-384)/384,q=u*u+v*v;if(q>1)continue;
 let x=i+33*fieldAt(i/64,j/64),y=j+33*fieldAt(j/54,i/54);
 let n=0;
 for(let s of [140,54,27,12,5,2])n+=(fieldAt(x/s,y/s)-.5)*sqrt(s);
 let m=clamp(.78+.012*n+.16*sqrt(1-q)-.26*E(n,-1,-6)+.13*(R()-.5));
 let k=4*(i+j*768);pix.data[k]=255*m;pix.data[k+1]=232*m;pix.data[k+2]=194*m;pix.data[k+3]=255
 }
 c.putImageData(pix,0,0);
 for(let j=0;j<3300;j++){
 let a=R()*T,d=375*sqrt(R()),x=384+d*cos(a),y=384+d*sin(a),r=(1+20*R()**10)*(.36+d/475);
 group(()=>{dot(0,0,r,'#7f452029','#fff9d646',1);arc(0,0,r*.85,-2.4,-.05,'#55352950',r*.16);arc(0,0,r*.86,.36,2.4,'#fffada88',r*.16)},x,y,a,Math.max(.18,sqrt(1-(d/384)**2)),1)
 }
 for(let i=0;i<66;i++){
 let a=R()*T,d=34+R()*177;line(482,583,482+d*cos(a),583+d*sin(a),'#fff7dd4b',R()*2)
 }
 dot(482,583,14,'#e4c192','#fff2d6',4)
});
function lunar(x,y,r,degrees,glow=true){
 const p=phase(degrees);
 if(glow)fade(.26+.55*p.lit,()=>dot(x,y,2*r,rad(x,y,2*r,'#ffcf7988','#ffca7833','#ffb06000')));
 group(()=>{
 const orbitMask=new Path2D();orbitMask.arc(0,0,r,0,T);c.clip(orbitMask);
 dot(0,0,r+1,'#0f1b34');
 fade(.083,()=>c.drawImage(face,-r,-r,r*2,r*2));
 if(p.lit>.0000001){
  let mask=new Path2D(),dir=p.brightRight?1:-1;
  mask.arc(0,0,r,-PI/2,PI/2,dir<0);
  for(let j=0;j<=240;j++){let a=j*PI/240;mask.lineTo(dir*p.x*r*sin(a),r*cos(a))}
  mask.closePath();
  studio.mask(mask,()=>{
   c.drawImage(face,-r,-r,r*2,r*2);
   box(-r,-r,2*r,2*r,lin(-r*dir,0,r*dir,0,'#cd672c4a','#ffc57024','#fffada44'));
   dot(0,0,r,null,'#fff0becc',2.1)
  })
 }
 },x,y)
}
const stars=layer(W,H,()=>{
 let r=rng(672);
 for(let i=0;i<1700;i++){
 let x=r()*W,y=r()*H,k=r()**8;
 fade(.22+.75*r(),()=>dot(x,y,.32+1.45*k,i%3?milk:'#8acde7'));
 if(k>.96){line(x-6,y,x+6,y,'#a5d6fa89',.85);line(x,y-5,x,y+5,'#edfcff94',.9)}
 }
});
const shore=layer(W,H,()=>{
 let r=rng(427);
 function ridge(x,y,w,h,f){
 c.beginPath();c.moveTo(x,700);
 for(let i=0;i<480;i++){
 let p=i/479;
 c.lineTo(x+p*w,y+Math.max(0,676-y)*p**3-h*(1-p)*(.67+.17*cos(18*p)+.11*sin(p*37)+.035*sin(p*108)+r()*.035))
 }c.lineTo(x+w,702);c.closePath();paint(f)
 }
 ridge(0,644,995,128,'#5d4c71');ridge(1600,650,-388,108,'#604a69');
 ridge(0,666,790,161,'#38345b');ridge(1600,672,-290,185,'#363151');
 box(0,674,W,226,lin(0,674,0,900,'#b57679','#343865','#07182e'));
 for(let i=0;i<5400;i++){
 let x=W*r(),y=675+224*r(),len=3+r()*33;
 line(x,y,x+len,y,i%4?'#1716385f':'#f8bfa74a',r()*1.6)
 }
 ridge(0,691,533,207,'#171d38');
 for(let i=0;i<110;i++){
 let x=r()*390,y=590+.20*x+35*r();
 box(x,y,3+r()*5,4,'#ffc180')
 }
});
function ship(x,y,z){
 group(()=>{
 path('M-75 1 Q-10 5 73 -6 L52 14 H-54Z','#09152a');
 line(-5,-119,-5,0,'#081629',4);
 path('M-10 -115 Q-59 -80 -56 -6 L-10 -9Z','#101932','#efa07b',1.5);
 path('M1 -103 L51 -12 L1 -9Z','#18213c');
 line(-5,-115,72,-4,'#19213c',1.4);dot(21,-5,3,'#fff3c3');
 dot(21,-5,23,rad(21,-5,23,'#ff9a416f','#ffae4500'))
 },x,y,.023*sin(x*.18),z)
}
function coast(t,a,end){
 let k=phase(a),x=1149+18*sin(t*.37),y=331+18*cos(t*.41),r=225+24*E(t,0,5);
 box(0,0,W,H,lin(0,0,0,685,'#05132c','#182952','#584876','#b56371','#ffa972'));
 fade(.75,()=>c.drawImage(stars,0,0));
 lunar(x,y,r,a);c.drawImage(shore,0,0);
 let ran=rng(96);
 for(let i=0;i<740;i++){
 let d=ran()**1.7,u=676+d*225,v=x+(ran()+ran()-1)*(70+345*d)+15*sin(i+t);
 fade((.12+.6*ran())*(.48+.51*k.lit),()=>line(v,u,v+ran()*53,u,'#ffdd99',.45+2.2*ran()))
 }
 ship(884+5.6*t,780+2*sin(t*1.7),.78);ship(682+t*3,713+sin(t*2),.33);
 for(let i=0;i<6;i++)group(()=>path('M-12 0 Q-4 -3 0 4 Q5 -5 14 -4',null,'#221e39',2.4),755+i*35+t*10,392+29*sin(i*7-t*.52),-.12,.55+i*.078);
 box(0,0,899,628,lin(0,0,882,0,'#09132a88','#09132a00'));
 txt('V I B E    /    观 月 手 记',97,93,23,ochre,sans,600,'left',2);
 line(99,132,560,132,'#ffd09380',1.5);
 if(!end){
 txt('月亮缺的那一块，',86,266,82,milk,serif,800);
 txt('去哪儿了？',86,391,106,milk,serif,800);
 txt('是地球的影子吗？',98,517,37,milk);
 }else{
 txt('月亮没少。',90,275,96,milk,serif,800);
 txt('换了个角度，',93,407,57,milk,serif,700);
 txt('就看见不同的月相。',93,488,57,milk,serif,700)
 }
 texture(.075)
}
function overhead(t,a){
 const p=phase(a),x=378,y=436,r=232,mx=x+r*p.x,my=y+r*p.y;
 studio.set('atlas',t);
 box(0,0,W,H,lin(0,0,1600,710,'#03091b44','#26436466','#0a152cbb'));
 fade(.53,()=>c.drawImage(stars,0,0));
 txt('从上方看',79,85,38,milk,serif,700);
 txt('从地球看',928,85,38,milk,serif,700);
 line(798,65,798,746,'#6f9ba972',1.3);
 txt('轨道俯视示意   ·   比例已调整',77,735,21,'#b2c7d6');
 for(let i=-2;i<=2;i++){
 const y0=y+i*94;
 line(56,y0,762,y0,'#fec67741',1.15);
 let x0=752-(t*96+i*112+600)%661;
 group(()=>path('M0 0 L17 -6 L13 0 L17 6 Z','#ffcf74a6'),x0,y0)
 }
 txt('←  太阳光',740,125,24,ochre,sans,600,'right');
 dot(x,y,r,null,'#73b5cfaa',1.8);
 for(let j=0;j<72;j++){let q=T*j/72;dot(x+r*cos(q),y+r*sin(q),j%9===0?4:1.4,'#c4edfb')}
 group(()=>{
 path('M0 0 L232 -36 L232 36 Z','#94e6eb20');
 c.setLineDash([6,7]);line(45,0,193,0,aqua,2.4);
 },x,y,-p.a);
 dot(x,y,88,rad(x,y,88,'#0873b999','#7bcaf233','#8ee7ff00'));
 group(()=>{
 dot(0,0,50,lin(-51,0,51,0,'#0e2647','#10416a','#4daec3','#cdeac7'),'#89ccf0',1.9);
 let mask=new Path2D();mask.arc(0,0,50,0,T);
 studio.mask(mask,()=>{
 path('M-40 -40 L-17 -25 L-9 -28 L-2 -20 L-10 -7 L-5 6 L9 9 L17 18 L11 24 L-1 31 L-6 48 L-16 36 L-21 10 L-39 0Z','#4a8a7e');
 path('M26 -50 L11 -29 L19 -18 L33 -20 L31 -9 L15 -2 L19 9 L29 10 L35 23 L30 38 L49 28 L51 -24Z','#a4c884');
 for(let j=0;j<5;j++)oval(0,-37+16*j,50,3,'#faffff40',null,0,-.28);
 box(-50,-50,100,100,lin(-46,0,46,0,'#04112ceb','#071f3922','#bde9ff22'))
 })
 },x,y);
 txt('地球',x,y+77,21,milk,sans,600,'center');
 lunar(mx,my,35,90,false);dot(mx,my,41,null,ochre,1.8);
 txt('月球',mx+(my>606?80:0),my+(my>606?0:my<y?-62:62),22,ochre,sans,600,'center');
 let rr=211;
 lunar(1198,393,rr,a);dot(1198,393,rr+1,null,'#c0e6fa55',1);
 txt(p.name,1198,665,50,milk,serif,700,'center');
 txt('月盘亮区约占 '+(100*p.lit).toFixed(0)+'%',1198,727,27,ochre,sans,600,'center');
 texture(.05)
}
function eclipse(t){
 studio.set('atlas',t);
 c.drawImage(stars,0,0);
 txt('月食发生时',92,95,54,milk,serif,700);
 txt('侧视示意    /    大小与距离未按比例',1407,96,23,aqua,sans,500,'right');
 dot(1675,431,452,rad(1675,431,452,'#ffdf91','#ff8c3966','#ff661100'));
 dot(1675,431,217,'#ffda84');txt('太阳',1526,435,33,deep,serif,700,'center');
 for(let j=-2;j<=2;j++)group(()=>path('M0 0 H-331 M-308 -10 L-334 0 L-308 10',null,ochre,2),1424,430+73*j);
 path('M956 317 L30 372 L30 492 L956 547 Z',lin(31,0,948,0,'#110f1bc0','#0a070fff'),'#a96954aa',1.6);
 dot(957,432,116,rad(1030,396,181,'#78dad1','#28739a','#121939','#060d21'),'#95dbe6',1.3);
 group(()=>{let m=new Path2D();m.arc(0,0,115,0,T);c.clip(m);
 for(let j=0;j<10;j++)oval(68,j*24-94,70,3,'#b7ffe534',null,0,-.28);
 path('M51 -111 L34 -80 L68 -42 L43 -4 L78 24 L75 68 L119 5 L109 -97 Z','#84b3a2');
 box(-117,-117,234,234,lin(-100,0,90,0,'#070d24f7','#060d2122'))},957,432);
 txt('地球',957,613,30,milk,sans,600,'center');txt('地影',619,428,34,ochre,sans,700,'center');
 const y=mix(236,432,E(t,24.5,27.1));
 lunar(370,y,65,180,false);
 c.save();c.clip(new Path2D('M956 317 L30 372 L30 492 L956 547 Z'));
 dot(370,y,66,'#57200bda');c.restore();txt('月球',483,y,27,milk,sans,600,'center');
 txt('月球轨道有倾角，多数满月会避开地影。',800,704,31,aqua,sans,500,'center');
 line(77,778,1523,778,'#83afc655',1.5);
 studio.fit(captions.at(-2)[1],800,835,1460,38,milk,{font:serif,weight:700,align:'center'})
}
const captions=[[0,''],[5.6,'平常，太阳照亮月球的一半。'],[9.9,'月球绕地球走，我们看见的亮面渐渐变多。'],[13.2,'亮面正对我们，看起来就是满月。'],[16.2,'再走一段，亮面又慢慢转到背面。'],[19.8,'同样亮了一半，这回亮在左边。'],[21.5,'到新月时，朝向我们的一面几乎全暗。'],[24.5,'满月时，月球进入地影才会发生月食。'],[28.1,'']];
scene({name:'月相',duration:34,cuts:captions.slice(1).map(a=>a[0]),verify,label:'绕行角度',min:0,max:360,step:1,initial:90,
 pick:t=>t>=24.5&&t<28.1?180:Math.round(angleAt(t)%360),format:v=>v+'°',presets:[['新月',0],['上弦',90],['满月',180],['下弦',270]],
 draw(t,v){
 const a=v??angleAt(t),exp=v!=null;
 canvas.dataset.orbit=String(exp||t>=5.6&&t<24.5);
 if(!exp&&t>=24.5&&t<28.1){eclipse(t);return}
 if(!exp&&(t<5.6||t>=28.1)){
  coast(t<5.6?t:t-28.1,a,t>=28.1)
 }else{
  overhead(exp?6:t,a);
  let s=exp?'拖动左图轨道上的月球，比较同一个月球的两种视角。':captions.filter(([at])=>t>=at).pop()[1];
  line(77,778,1523,778,'#83afc655',1.5);
  studio.fit(s,800,835,1460,38,milk,{font:serif,weight:700,align:'center'})
 }
}})

let dragging=null,skipClick=false;
function position(e){
 let r=canvas.getBoundingClientRect();
 return [(e.clientX-r.left)*W/r.width-378,(e.clientY-r.top)*H/r.height-436]
}
function handle(e){
 const [x,y]=position(e);
 if(lab.hidden)experiment.click();
 knob.value=Math.round((360-Math.atan2(y,x)*180/PI)%360);knob.oninput()
}
canvas.style.touchAction='pinch-zoom';
canvas.addEventListener('pointerdown',e=>{
 skipClick=false;
 if(!e.isPrimary||e.button!==0||canvas.dataset.orbit!=='true'||abs(Math.hypot(...position(e))-232)>62)return;
 dragging=e.pointerId;canvas.setPointerCapture(dragging);skipClick=true;handle(e)
});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===dragging)handle(e)});
canvas.addEventListener('lostpointercapture',()=>{dragging=null});
canvas.addEventListener('click',e=>{if(skipClick){skipClick=false;e.stopImmediatePropagation()}},true);
}
