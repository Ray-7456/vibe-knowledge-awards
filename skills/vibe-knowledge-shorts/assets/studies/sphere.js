{
 const R=5, scale=51, X=418,Y=411,Z=1175, radius=R*scale;
 const ink='#112f32', mute='#487073', sea='#0a7774', hot='#d05020', paper='#f8f6ee';
 const stops=[[0,3],[2,3],[5,5],[6,5],[10,0],[12,0],[15,-3],[17,-3],[19,-5],[20,-5],[23,0]];
 function state(t,v){
   let h=v;
   if(v==null){
     h=0;
     for(let i=1;i<stops.length;i++){
       const [a,b]=stops[i-1], [d,e]=stops[i];
       if(t<=d){ h=mix(b,e,E(t,a,d)); break }
     }
   }
   const area=R*R-h*h, r=sqrt(area);
   return {h,r,percent:100*area/(R*R),y:Y-scale*h,w:scale*r};
 }
 function label(s,x,y,n,color=ink){txt(s,x,y,n,color,sans,650,'center')}
 const summary=document.createElement('div');
 summary.style.cssText='line-height:1.65;color:#ebf1e6;margin-top:10px;font-size:15px';
 canvas.after(summary);
 const slim=matchMedia('(max-width:760px)');
 function fit(){summary.hidden=!slim.matches}
 fit();slim.addEventListener('change',fit);
 function draw(t,v){
   const {h,r,percent,y,w}=state(t,v);
   const note='距球心 '+abs(h).toFixed(1)+' cm，截面半径 '+r.toFixed(1)+' cm，面积为最大值的 '+percent.toFixed(1)+'%。离球心越远，截面越小。';
   if(summary.textContent!==note)summary.textContent=note;
   box(0,0,W,H,paper);
   label('侧看球体',X,74,44); label('俯看截面',Z,74,44);
   line(805,54,805,680,'#cadad4',2);
   dot(X,Y,radius,rad(X-90,Y-140,410,'#f4fffb','#bfe4dc','#7ebcb3'),sea,4);
   group(()=>{
     c.setLineDash([10,9]);
     line(X,Y-radius,X,Y+radius,mute,2);
     line(X-radius,Y,X+radius,Y,mute,2);
     dot(Z,Y,radius,'#e2eee8',mute,3);
   });
   for(let i=-5;i<=5;i++){
     const yy=Y-i*scale;
     line(125,yy,143,yy,mute,3);
     if(i%5===0)txt((i>0?'+':'')+i,102,yy,30,mute,mono,500,'right');
   }
   line(143,Y-radius,143,Y+radius,mute,2);
   path('M 129 '+y+' l -18 -10 v 20 z',hot);
   path('M '+X+' '+Y+' L '+(X+w)+' '+y+' L '+X+' '+y+' Z','#ffffff85');
   line(X,Y,X+w,y,ink,5);
   if(w>3&&abs(h)>.55)label('5',X+w*.56+13,Y+(y-Y)*.56+(h>0?24:-24),31);
   line(X,Y,X,y,sea,7);
   if(abs(h)>.9)label('d',X-26,(Y+y)/2,34,sea);
   line(149,y,722,y,'#ee945f',3); line(X-w,y,X+w,y,hot,10);
   if(w>59)label('r',X+w/2,y+(h>=0?-28:28),34,hot);
   dot(X,Y,8,ink); dot(X+w,y,8,hot);
   dot(729,y,24,hot);
   path('M719 '+(y-4)+' l10 -10 l10 10 M719 '+(y+4)+' l10 10 l10 -10',null,paper,4);
   if(w>0){
     dot(Z,Y,w,lin(Z,Y-w,Z,Y+w,'#ffcf83','#f29355'),hot,4);
     line(Z,Y,Z+w,Y,hot,7);
     if(w>59)label('r',Z+w/2,Y-28,34,ink);
   }
   dot(Z,Y,7,ink);
   label('距球心  '+abs(h).toFixed(1)+' cm     截面半径  '+r.toFixed(1)+' cm',X,729,35);
   label('截面积为最大值的 '+percent.toFixed(1)+'%',Z,729,40,hot);
   box(0,789,W,111,ink);
   label('r² + d² = 5²',241,843,43,'#ffce92');
   label(abs(h)===5?'切面刚好碰到球面，只剩一个点。':h===0?'切过球心，截面半径等于球半径，面积最大。':'上下拖动橙色横线。离球心越远，截面半径越小。',987,843,39,paper);
 }
 scene({name:'半径 5 cm',duration:25,label:'切面高度',min:-5,max:5,initial:3,step:.1,
   presets:[['上方 3',3],['球心',0],['下方 3',-3]],format:h=>h.toFixed(1)+' cm',draw});
 // Distinguish dragging the cutting plane from a regular click to play.
 let id=null, dragged=false;
 document.body.style.placeItems='start center';
 canvas.style.touchAction='pan-x pinch-zoom';
 function setHeight(e){
   const rect=canvas.getBoundingClientRect();
   if(lab.hidden)experiment.click();
   knob.value=String((Y-(e.clientY-rect.top)*H/rect.height)/scale);
   knob.oninput()
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,
     y=(e.clientY-rect.top)*H/rect.height;
   dragged=false;
   if(x<125||x>771||abs(y-state(t,lab.hidden?null:+knob.value).y)>44)return;
   id=e.pointerId;canvas.setPointerCapture(id);
 });
 canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==id)return;
   dragged=true;setHeight(e)
 });
 canvas.addEventListener('lostpointercapture',()=>{id=null});
 canvas.addEventListener('click',e=>{if(dragged){dragged=false;e.stopImmediatePropagation()}},true);
}


