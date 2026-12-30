const $=s=>document.querySelector(s),D=scenes.reduce((d,s)=>d+s.duration,0);
const nav=$('nav'),play=$('#play'),timeline=$('#timeline'),lab=$('#lab'),knob=$('#knob'),experiment=$('#experiment');
document.documentElement.style.setProperty('--aspect',W/H);
timeline.max=D;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let t=0,playing=false,origin=0,frame=0,ac,src,buf,mute=false,active;
function render(s,u,v){
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);s.draw(u,v);c.restore()
}
function paintTime(time,v=null){
 const s=scenes.filter(i=>time>=i.start).pop(),u=time-s.start,idx=scenes.indexOf(s);
 const next=scenes[idx+1],wipe=film.wipe||0;
 render(s,u,v);
 if(next&&v==null&&wipe>0&&u>s.duration-wipe){
 c.save();c.beginPath();c.arc(canvas.width*.63,canvas.height*.46,Math.hypot(canvas.width*.64,canvas.height*.56)*E(u,s.duration-wipe,s.duration),0,T);c.clip();
 render(next,0,null);c.restore()
 }
 return s
}
function sync(){
 active=paintTime(t,lab.hidden?null:+knob.value);
 timeline.value=t;$('time').textContent=clock(t)+' / '+clock(D);
 Array.from(nav.children).forEach((b,i)=>b.setAttribute('aria-current',scenes[i]===active));
 experiment.hidden=!active.label
}
function silence(){if(src){src.stop();src.disconnect();src=null}}
function pause(){playing=false;cancelAnimationFrame(frame);silence();play.textContent=t>=D?'↻ 重播':'▶ 播放'}
function step(now){if(!playing)return;t=Math.min(D,Math.max(0,(now-origin)/1000));sync();if(t>=D)pause();else frame=requestAnimationFrame(step)}
function listen(){
 silence();if(mute||!playing||!film.score)return;
 ac=ac||new AudioContext();ac.resume();
 if(!buf){let pcm=film.score(D);buf=ac.createBuffer(1,pcm.length,24000);buf.copyToChannel(pcm,0)}
 src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start(0,t)
}
function closeLab(){lab.hidden=true;experiment.textContent='动手试试'}
function toggle(){
 if(playing){pause();return}
 closeLab();if(t>=D)t=0;playing=true;play.textContent='Ⅱ 暂停';listen();origin=performance.now()-t*1000;frame=requestAnimationFrame(step)
}
function seek(q){pause();closeLab();t=Math.max(0,Math.min(q,D));sync();pause()}
for(let s of scenes){
 let b=document.createElement('button');b.textContent=s.name;nav.append(b);
 b.onclick=()=>{let was=playing;seek(s.start);if(was)toggle()}
}
play.onclick=canvas.onclick=toggle;
timeline.oninput=()=>seek(+timeline.value);
$('#sound').hidden=!film.score;
$('#sound').onclick=()=>{mute=!mute;$('#sound').textContent=mute?'音乐 关':'音乐 开';listen()};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('main').requestFullscreen();
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,button'))return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')seek(t+(e.key==='ArrowRight'?1:-1))
});
experiment.onclick=()=>{
 pause();if(!lab.hidden){closeLab();sync();return}
 lab.hidden=false;experiment.textContent='退出实验';
 const s=active;
 $('label').textContent=s.label;Object.assign(knob,{min:s.min,max:s.max,step:s.step,value:s.pick?s.pick(t-s.start):s.initial});
 $('#presets').replaceChildren();
 for(let [name,q] of s.presets||[]){let b=document.createElement('button');b.textContent=name;b.onclick=()=>{knob.value=q;knob.oninput()};$('#presets').append(b)}
 knob.oninput=()=>{$('#val').textContent=s.format(+knob.value);sync()};knob.oninput()
};
window.study={scenes:scenes.map(s=>({name:s.name,start:s.start,duration:s.duration,cuts:s.cuts||[],label:s.label,min:s.min,max:s.max,initial:s.initial})),
 check(){return scenes.map(s=>({name:s.name,tests:s.verify?s.verify():[]}))}};
window.seek=seek;window.duration=D;
window.frameAt=q=>{paintTime(q);return canvas.toDataURL('image/jpeg',.964).split(',')[1]};
window.pcm=()=>{
 if(!film.score)return null;
 let a=film.score(D),out=new Int16Array(a.length);
 for(let i=0;i<a.length;i++)out[i]=Math.round(Math.max(-1,Math.min(1,a[i]))*32767);
 let b=new Uint8Array(out.buffer),s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)
};
sync();
