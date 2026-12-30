{
const amber='#ffb54e',cold='#bfe4f6',bone='#ebf5f9',R=108;
function metal(x,y,warm){
 let g=c.createConicGradient(-.7,x,y);
 return grad(g,warm?['#6c3615','#eea851','#ffe1a0','#b96528','#723318','#e9a448','#fff1c1','#af5621','#faba65','#6c3615']:['#31455a','#98b3c7','#eaf9ff','#728ba4','#344659','#9bb4c1','#f2ffff','#57718c','#9bb2c2','#31455a'])
}
// Involute flanks. Pitch radius = module * tooth count / 2.
function wheel(n){
 const p=new Path2D(),r=n*6,rb=r*cos(PI/9),root=r-15,tip=r+12;
 const inv=u=>{let a=Math.acos(Math.min(1,rb/u));return Math.tan(a)-a};
 const w=u=>PI/(2*n)+inv(r)-inv(u)-.22/r;
 const P=(u,a)=>p.lineTo(u*cos(a),u*sin(a));
 for(let j=0;j<n;j++){
 let a=j*T/n,base=Math.max(root,rb);
 P(root,a-w(base));for(let k=0;k<=8;k++){let u=mix(base,tip,k/8);P(u,a-w(u))}
 p.arc(0,0,tip,a-w(tip),a+w(tip));
 for(let k=8;k>=0;k--){let u=mix(base,tip,k/8);P(u,a+w(u))}
 P(root,a+w(base));p.arc(0,0,root,a+w(base),a+T/n-w(base))
 }p.closePath();
 if(n>18)for(let j=0;j<6;j++){
 let a=j*T/6+.128,b=(j+1)*T/6-.128;
 p.moveTo(.75*r*cos(a),.75*r*sin(a));p.arc(0,0,.75*r,a,b);p.arc(0,0,.32*r,b-.12,a+.12,true);p.closePath()}
 return p
}
const shapes=new Map();
function gear(n,x,y,ang,turns){
 if(!shapes.has(n))shapes.set(n,wheel(n));
 const p=shapes.get(n),r=6*n,warm=n===18,color=warm?amber:cold;
 group(()=>{
 let fill=metal(0,0,warm),dark=warm?'#5e2a0d':'#182638',light=warm?'#ffe5a0':'#e2fcff';
 c.save();c.shadowColor='#03080f';c.shadowOffsetY=14;c.shadowBlur=20;
 group(()=>paint(dark,null,0,p),0,11,ang);
 c.restore();
 group(()=>paint(dark,light+'77',1,p),0,7,ang);
 group(()=>{
 paint(fill,dark,3,p);paint(null,light,1.6,p);
 c.save();c.clip(p,'evenodd');
 for(let i=1;i<r+12;i+=1.7)dot(0,0,i,null,i%3<1?'#ffffff33':'#00000025',.65);
 c.restore();
 for(let u of [r-21,r-26,r*.783]){dot(0,0,u,null,dark,2);dot(0,-1,u-2,null,light,1)}
 for(let j=0;j<n;j++){
 const a=j*T/n;
 line((r-32)*cos(a),(r-32)*sin(a),(r-38)*cos(a),(r-38)*sin(a),dark,1.4)
 }
 if(!warm)for(let j=0;j<6;j++)group(()=>{
 dot(.598*r,0,r*.05,dark,light,1.5);dot(.598*r,-1,r*.039,fill);
 line(.57*r,0,.626*r,0,dark,3);
 },0,0,j*T/6)
 },0,0,ang);
 const h=warm?62:r*.28;
 dot(0,0,h+5,dark,light,2);dot(0,-3,h,fill,dark,2);dot(0,-3,h*.75,dark,light,1.6);
 dot(0,-3,h*.55,fill,'#080d15',3);
 group(()=>{line(-h*.39,0,h*.39,0,'#101826',7);line(-h*.39,3,h*.39,3,light,1)},0,-3,ang+.5);
 group(()=>{
 dot(0,-r+27,11,'#ff4f1a','#391c12',3);dot(0,-r+27,5,'#fff2c4')
 },0,0,turns*T);
 dot(0,0,r-28,null,color+'44',1.5);
 let q=abs(turns)%1;if(q<.0001&&turns)q=1;
 if(turns>0)arc(0,0,r-28,-PI/2,-PI/2+q*T,color,5);
 if(turns<0)arc(0,0,r-28,-PI/2-q*T,-PI/2,color,5);
 },x,y);
}
scene({name:'齿轮',duration:16,label:'从动轮齿数',min:24,max:60,step:2,initial:54,presets:[['36 齿',36],['54 齿',54]],format:v=>v+' 齿',
 draw(t,v){
 if(v!=null)t=6.9;
 const lab=v!=null,N=v||54,x=622,y=447,B=x+R+6*N,ratio=18/N;
 const a=lab?1:t<3?E(t,0,3)-1:E(t,3.38,6.7)+2*E(t,7.3,13.55);
 const b=-a*ratio,z=1+.95*(1-E(t,0,2.6))+.42*E(t,13.9,16);
 box(0,0,W,H,rad(890,390,980,'#20364a','#102032','#07111d'));
 group(()=>{
 for(let i=-40;i<85;i++){let l=i%5?'#6ebdfa10':'#73caff23';line(32*i,-600,32*i,1400,l);line(-600,32*i,2400,32*i,l)}
 c.setLineDash([6,7]);line(320,y,1480,y,'#84a5ba',1);line(x+R,60,x+R,813,'#ffcc7b99',1);c.setLineDash([]);
 gear(18,x,y,a*T,a);gear(N,B,y,PI/N+b*T,b);
 },(1-z)*(x+R)+292*E(t,2.9,.1),(1-z)*y,0,z);
 fade(E(t,2.99,3.38),()=>{
 txt('02   /   机械传动',76,79,23,amber,sans,700,0,3);
 txt('GEAR  TRAIN',77,121,18,'#92b4c7',mono,500,0,4);
 line(77,172,380,172,'#678295');
 txt('主动轮   18 齿',78,249,27,amber,sans,700);
 txt(a.toFixed(2),74,316,81,bone,mono,700);txt('圈  ↻',283,331,24,amber);
 txt('从动轮   '+N+' 齿',78,460,27,cold,sans,700);
 txt(abs(b).toFixed(2),74,527,81,bone,mono,700);txt('圈  ↺',283,542,24,cold);
 txt('转速比    '+(N===54?'3 ∶ 1':N+' ∶ 18'),78,680,27,bone,sans,500);
 });
 if(t<2.98)fade(E(t,2.98,2.52),()=>{
 box(0,0,W,H,lin(0,0,760,0,'#06111ff7','#06111f00'));
 txt('为什么',74,310,68,bone,sans,800);txt('大轮更慢？',74,406,68,amber,sans,800)
 });
 box(0,778,W,122,lin(0,778,0,900,'#08142200','#07101bef','#07101b'));
 txt(lab?'小轮转一圈，大轮反转约 '+(18/N).toFixed(2)+' 圈。':t<3?'咬合处，两边通过的齿数相同。':t<7.3?'小轮转一圈，带过大轮的 18 个齿。':t<13.2?'大轮有 54 个齿，要等小轮转满三圈。':'小轮三圈，大轮反向转一圈。',800,840,35,bone,sans,600,'center');
 texture(.048)
}})
}
