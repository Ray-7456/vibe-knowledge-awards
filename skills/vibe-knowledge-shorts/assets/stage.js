// Scene tools. Keep the model independent of these presentation helpers.
const studio={
 looks:{
  atlas:['#081731','#f7edcf','#efbd66','#79d6e7','sky'],
  drafting:['#113354','#f0fbff','#ffb060','#73d9fc','grid'],
  kitchen:['#f7e4bc','#4e311c','#b23f1e','#266658','table'],
  field:['#f4eecb','#203a25','#a3451a','#0f7669','land'],
  archive:['#edd9ad','#482f24','#9b3123','#226357','paper'],
  ledger:['#f7f1df','#173539','#a03227','#225980','lines'],
  micro:['#17152e','#f4eddc','#f79871','#93dbd0','micro'],
  theatre:['#2c1622','#f6e8cd','#ffac7b','#87e0d8','spot']
 },
 set(name,t=0){
  const [base,ink,focus,alt,style]=this.looks[name];
  box(0,0,W,H,base);
  const r=rng(185);
  if(style==='grid'||style==='lines'){
   for(let j=0;j<H;j+=48)line(0,j,W,j,ink+'22');
   if(style==='grid')for(let i=0;i<W;i+=48)line(i,0,i,H,ink+'22');
   else line(W*.097,0,W*.097,H,focus+'99',2)
  }
  if(style==='paper'){c.strokeStyle=ink+'75';for(let k of [23,32])c.strokeRect(k,k,W-2*k,H-2*k)}
  if(style==='table'||style==='land'){
    box(0,H*.74,W,H*.26,lin(0,H*.74,0,H,ink+'77',ink));
    for(let i=-18;i<19;i++)line(W/2+i*60,H*.74,W/2+i*170,H,base+'44',2)
  }
  if(style==='spot')box(0,0,W,H,rad(W*.5,H*.56,W*.47,focus+'45',base+'00'));
  if(style==='sky'||style==='micro')for(let j=0;j<(style==='sky'?600:42);j++){
   let u=r()*W,v=r()*H,z=r();
   if(style==='sky')dot(u,v,.36+z*z*1.06,ink+'88');
   else dot(u,v+sin(t+u)*8,10+z*68,alt+'07',alt+'26')
  }
  texture(.042);return {base,ink,focus,alt}
 },
 fit(text,x,y,max,size,color,{font=sans,min=22,align='left',weight=600}={}){
  let k=size;
  c.save();c.letterSpacing='0px';
  while(true){
   c.font=weight+' '+k+'px '+font;
   if(c.measureText(text).width<=max)break;
   if(k<=min)throw Error('文字超出可用宽度，请拆句或改构图：'+text);
   k=Math.max(min,k-1)
  }
  c.restore();txt(text,x,y,k,color,font,weight,align);return k
 },
 // One global time can control both foley and motion. Use these for editorial cuts.
 cue(points,t){
   let i=points.findLastIndex(a=>a[0]<=t);if(i<0)return points[0][1];
   if(i===points.length-1)return points[i][1];
   return mix(points[i][1],points[i+1][1],E(t,points[i][0],points[i+1][0]))
 },
 mask(shape,fn){c.save();c.clip(shape);fn();c.restore()}
};
