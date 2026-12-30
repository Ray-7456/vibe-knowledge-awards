{
const x=1000,y=335,white='#f5f4ec',ice='#94dbff',peach='#ffcf92',r=rng(433);
const stars=Array.from({length:1650},()=>[18+1140*sqrt(r()),T*r(),.5+pow(r(),6)*2.6, ['#8ddcff','#effbff','#93b2ff','#ffce94','#a6f5ff'][Math.floor(r()*5)]]);
stars.push([234,-.36,3.9,peach],[7,2.4,2.1,white]);
function pine(x,y,h,f){
 group(()=>{
 box(-.8,-100,1.6,100,f);
 for(let j=1;j<10;j++){
 let a=-100+j*9;
 path('M0 '+(a-10)+' l'+(-2-j*1.55)+' '+(10+j)+' l'+(2+j*1.55)+' -4 l'+(2+j*1.55)+' 4 Z',f)
 }
 },x,y,0,h/100)
}
let land=layer(1600,900,()=>{
 const R=rng(922);
 function ridge(points,f,highlight,trees){
 let d='M0 900',prev;
 for(let [a,b] of points){
 if(prev){
 let [u,v]=prev;
 for(let i=1;i<=a-u;i+=2){
 let j=i/(a-u),Y=mix(v,b,j)+(R()-.5)*8+6*sin((u+i)*.033)+1.7*cos(i*.53);
 d+=' L'+(u+i)+' '+Y;
 if(trees&&R()>.36)pine(u+i,Y+5,trees*(.22+.82*pow(R(),5)),f)
 }}
 else d+=' L'+a+' '+b;
 prev=[a,b]
 }
 path(d+' L1600 900 Z',f);
 if(highlight)for(let i=1;i<points.length-1;i++){
 let [a,b]=points[i],[u,v]=points[i-1],[m,n]=points[i+1];
 if(b>v||b>n)continue;
 for(let k=0;k<11;k++){
 let j=R()*.8;
 let X=mix(a,u,j),Y=mix(b,v,j);
 path('M'+a+' '+b+' L'+X+' '+Y+' l'+(-R()*30+18)+' '+(R()*48+7)+' Z',k%2?'#c4dfff33':'#efdaef29')
 }
 }}
 ridge([[0,489],[185,566],[351,485],[550,632],[715,531],[780,576],[899,500],[1015,612],[1220,456],[1320,534],[1437,410],[1600,506]],'#465284',true);
 ridge([[0,486],[163,602],[388,685],[580,595],[826,685],[1020,618],[1150,669],[1315,548],[1423,621],[1600,391]],'#25355e',true);
 ridge([[0,535],[240,648],[540,731],[762,708],[1010,728],[1235,681],[1432,648],[1600,569]],'#142747',false,35);
 box(0,734,1600,166,lin(0,734,0,900,'#837da0','#404e80','#122343'));
 for(let i=0;i<2600;i++){
 let x=R()*1600,y=R()*166+734;
 line(x,y,x+R()*70,y,abs(x-904)<(y-690)*1.7?'#fcb5a23d':'#040f2b4d',.5+R()*1.6)
 }
 ridge([[0,556],[154,678],[287,720],[498,754],[655,748],[790,810],[1110,868],[1284,776],[1600,647]],'#09172b',false,0);
 // Clear a channel of reflected light between the headlands.
 for(let i=0;i<145;i++)pine(R()*510,756,45+R()*150,'#09172b');
 for(let i=0;i<100;i++)pine(1370+R()*230,748,40+R()*200,'#09172b');
 path('M473 757 V703 L514 669 L555 701 L612 708 V765Z','#362538');
 path('M457 709 L514 660 L585 665 L633 713 L551 709 L514 675 L473 711Z','#080f23');
 for(let X of [490,513,564,584]){box(X,716,13,19,'#ffcb65');box(X+6,716,1,20,'#643322')}
 dot(529,723,124,rad(529,723,124,'#ff7a285a','#ff7a2800'));
 pine(119,799,453,'#050f20');pine(44,777,528,'#050f20');pine(1477,775,328,'#060e20');pine(1560,752,443,'#060e20');
 path('M0 810 Q210 725 433 775 T880 860 L1210 906 Q1520 713 1600 710 V900 H0Z','#050e1e')
},1.25);
const sky=layer(1600,900,()=>{
 box(0,0,W,H,lin(0,0,60,735,'#060d29','#112354','#263779','#8f78a2','#fcab83'));
 dot(1020,252,690,rad(1020,252,690,'#1470a768','#1099dd00'));
 let R=rng(188);
 for(let i=0;i<2300;i++){let a=R()*1600,b=568-a*.36+(R()+R()+R()-1.5)*170;
 dot(a,b,R()*.92,'#aae7ff22')}
});
scene({name:'星轨',duration:16,label:'累计曝光',min:0,max:8,step:.25,initial:4,presets:[['一小时',1],['四小时',4],['八小时',8]],format:v=>v+' 小时',
 draw(t,v){
 const lab=v!=null,h=lab?v:4*E(t,2,10)+4*E(t,10.6,15.3),span=T*h/23.93447;
 c.drawImage(sky,0,0,W,H);
 group(()=>{
 c.globalCompositeOperation='lighter';
 for(let [d,a,w,col] of stars){
 let X=x+d*cos(a-span),Y=y+d*sin(a-span);
 c.globalAlpha=.12+.17*w/3;
 if(span)arc(x,y,d,a-span,a,col,w*.55);
 c.globalAlpha=.28+w*.18;
 dot(X,Y,w*.86,col);
 if(w>2.94)dot(X,Y,w*5,rad(X,Y,w*5,col+'4f',col+'00'))
 }
 });
 c.drawImage(land,0,0,W,H);
 box(0,0,700,685,lin(0,0,700,0,'#060d29bd','#080f3488','#09123400'));
 txt('03     /     观 测 天 文',90,82,23,ice,sans,600,0,3);
 if(!lab)fade(E(t,3.66,3.1),()=>{
 txt('是谁让星星',88,242,79,white,serif,700);txt('转了起来？',88,347,79,white,serif,700);
 txt('北半球   ·   镜头固定，朝北拍摄',94,466,26,white)
 });
 fade(lab?1:E(t,3.25,3.83),()=>{
 txt('累计曝光',96,190,29,white);
 txt(h.toFixed(1),89,281,103,white,'Georgia,serif');txt('小时',275,299,34,ice);
 txt('绕北天极转过约 '+Math.round(span*180/PI)+'°',95,403,34,white);
 txt('绕北天极旋转示意   /   非实拍',96,479,20,'#d1dffa');
 });
 fade(lab?1:E(t,1.5,2.65),()=>{
 dot(x,y,18,null,'#fff9ddb0',1.4);line(x-7,y,x+7,y,white);line(x,y-7,x,y+7,white);
 path('M1015 324 L1066 272 H1145',null,white,1.35);txt('北天极',1072,244,25,white);
 });
 if(span>0)fade(lab?1:E(t,5.7,7)*E(t,14.8,13.4),()=>{
 arc(x,y,234,-.36-span,-.36,peach,3.5);
 for(let a of [-.36,-.36-span]){
 dot(x+234*cos(a),y+234*sin(a),6,peach);
 line(x+18*cos(a),y+18*sin(a),x+234*cos(a),y+234*sin(a),'#ffddaa96',1.5)
 }
 });
 box(0,758,W,142,lin(0,758,0,900,'#03081900','#040c20ef'));
 txt(lab?'曝光越久，记录下的星轨就越长。':t<4?'盯住山峰上方的一颗星。':t<9?'地球在自转，群星看起来就绕着北天极转。':t<13?'约每小时 15°，四小时就画出约 60°。':'星轨，记录了我们脚下的转动。',800,836,36,white,serif,700,'center');
 texture(.067)
}})
}
