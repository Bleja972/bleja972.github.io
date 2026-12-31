(()=>{
const el=id=>document.getElementById(id),root=document.documentElement;
const [onText,offText,exitText,fullText,resumeText,pauseText]=({
en:['Sound on','Sound off','Exit full screen','Full screen','Resume','Pause'],
es:['Con sonido','Sin sonido','Salir','Pantalla completa','Animar','Pausa'],
zh:['声音开','声音关','退出全屏','全屏','播放','暂停']
})[root.lang]||['Son activé','Son coupé','Réduire','Plein écran','Animer','Pause'];
const full=el('fullscreen'),motion=el('motion'),sound=document.createElement('button');
sound.textContent=onText;sound.setAttribute('aria-pressed','true');motion.before(sound,' ');
function changeFull(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else root.requestFullscreen?.().catch(()=>{})}
full.onclick=changeFull;full.hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?exitText:fullText);
document.addEventListener('click',e=>{if(e.target.closest('[data-level],[data-mode]')&&!document.fullscreenElement&&!tried){tried=true;changeFull()}},true);
let tried=false;
for(const id of ['sheets','ranking'])if(el(id))el(id).onclick=()=>{el('board').hidden=id==='sheets';el('pdf').hidden=id!=='sheets';el('bonus').showModal()};
el('close').onclick=()=>el('bonus').close();
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sync(){document.body.classList.toggle('calm',reduced);motion.setAttribute('aria-pressed',String(!reduced));motion.textContent=reduced?resumeText:pauseText}
motion.onclick=()=>{reduced=!reduced;sync()};sync();
const beach=new Image(),birds=new Image(),surf=el('surf'),sky=el('sky'),c=surf.getContext('2d'),g=sky.getContext('2d');
beach.src='https://bleja972-github-io.pages.dev/jeux/crabes-des-salines/salines-hd.webp';birds.src='https://bleja972-github-io.pages.dev/assets/tombolo-ce2/oiseaux.webp';
let W=0,H=0,h=0,X=0,w=0,base=document.createElement('canvas'),time=0,last=0;
const coast=[[0,.925],[.13,.862],[.25,.796],[.36,.754],[.45,.714],[.52,.68],[.57,.651],[.61,.64],[.636,.621],[.596,.607]];
function resize(){
 let rect=el('scenery').getBoundingClientRect(),k=Math.min(devicePixelRatio,3840/rect.width,2160/rect.height);
 base.width=sky.width=surf.width=W=Math.round(rect.width*k);base.height=sky.height=surf.height=H=Math.round(rect.height*k);
 let portrait=W<H;h=H*(portrait?.62:.77);w=Math.max(W,h*1.35);X=(W-w)*(portrait?.72:.5);
 if(!beach.naturalWidth)return;
 let bg=base.getContext('2d');bg.imageSmoothingQuality="high";bg.drawImage(beach,X,0,w,h);
 bg.drawImage(beach,0,1015,1536,9,X,h-1,w,H-h+1);
 let grad=bg.createLinearGradient(0,h*.885,0,H);grad.addColorStop(0,'#ffdb9400');grad.addColorStop(.38,'#ffd891');grad.addColorStop(1,'#edb265');bg.fillStyle=grad;bg.fillRect(0,h*.88,W,H*.13+H-h);
 let seed=684;function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<13000;i++){bg.fillStyle=i%2?'#783c101c':'#fff4c34d';bg.fillRect(random()*W,h*.95+random()*(H-.95*h),random()*2.2,random()*1.7)}
 draw()
}
new ResizeObserver(resize).observe(el('scenery'));beach.onload=resize;birds.onload=resize;resize();

function ripples(t){
 // Perspective projection of a moving sea surface with a sunlit crest.
 const horizon=.600*h,eye=.25*h,focal=.68*h;
 for(let row=0;row<36;row++){
 let distance=1.44+row*.27-(t*.22)%.27;
 let y=horizon+eye*focal/(distance*h);
 let u=(y-horizon)/h,limit=.63-2.67*u;
 if(limit<=0)continue;
 c.beginPath();
 for(let i=0;i<80;i++){
 let x=i*limit/80,Z=distance+.04*Math.sin(18*x+row),X3=(x-.37)*w*Z/focal;
 let height=.007*Math.sin(8*Z-t*2+3*X3)+.011*Math.cos(23*X3+Z*5+t);
 let py=horizon+(eye-height*h)*focal/(Z*h);
 c.lineTo(X+x*w,py)
 }
 c.strokeStyle='rgba(216,255,255,'+(.10+.07*Math.sin(row*71+t*2))+')';c.lineWidth=.48+u*5;c.stroke()
 }
}
function draw(){
 if(!beach.naturalWidth||!W)return;
 c.drawImage(base,0,0);let t=time/1000;
 c.save();c.scale(w,h);c.translate(X/w,0);
 c.beginPath();c.moveTo(0,.60);c.lineTo(.59,.60);for(let p of [...coast].reverse())c.lineTo(...p);c.closePath();c.clip();c.setTransform(1,0,0,1,0,0);
 for(let y=Math.floor(h*.60);y<h*.91;y+=2){
 let f=(y/h-.6)*3.2;
 c.drawImage(base,0,y,W,2,Math.sin(y*.19-t*3)*f*5,y,W,2.1)}
 ripples(t);c.restore();
 c.save();c.translate(X,0);
 function edge(a,b){let j=Math.min(8,Math.floor(a)),p=coast[j],q=coast[j+1],f=a-j;return [w*(p[0]+(q[0]-p[0])*f),h*(p[1]+(q[1]-p[1])*f+b*(1-a/9))]}
 for(let k=0;k<4;k++){
 let phase=(t/6.4+k*.25)%1,off=-.158+.176*phase,opacity=Math.sin(Math.PI*phase)*.7;
 c.beginPath();
 for(let i=0;i<=300;i++){let a=i*.03;let p=edge(a,off+.005*Math.sin(a*7-t)+.003*Math.cos(a*35+t)+.0016*Math.sin(a*193+t*4));c.lineTo(...p)}
 c.strokeStyle='rgba(255,255,255,'+opacity+')';c.lineWidth=1+phase*2;c.stroke();c.strokeStyle='rgba(230,255,255,'+opacity*.21+')';c.lineWidth=phase*12;c.stroke()
 }
 for(let i=0;i<460;i++){let x=(i*.618034)%1,y=.607+.18*((i*.323)%1),a=Math.max(0,Math.sin(i*18+t*3.4))**12;if(x<.6-(y-.60)*2.65){c.fillStyle='rgba(255,255,246,'+a*.87+')';c.fillRect(x*w,y*h,1+a*4,1.3)}}c.restore();
 if(!birds.naturalWidth)return;
 g.clearRect(0,0,W,H);
 const cuts=[[0,0,115,106,82],[115,0,132,110,81],[247,0,113,118,78],[0,113,111,113,193],[111,135,137,90,195],[248,114,112,123,192],[0,235,118,125,302],[118,234,124,125,294],[242,240,118,120,295]];
 for(const [type,delay,period,alt,span,dir] of [[0,.21,35,.29,.12,1],[0,.145,35,.23,.082,1],[1,.79,29,.46,.149,-1],[1,.70,29,.49,.108,-1],[2,.45,24,.14,.112,1],[2,.39,24,.19,.09,1]]){
 let p=(t/period+delay)%1,x=(dir===1?p:1-p) *1.32-.16,y=alt+.037*Math.sin(t*.68+delay*40)+.045*Math.sin(p*6.28),sz=Math.max(W,H*.64)*span;
 let a=(t+delay*11)%4.8,frame=a>2.6?1:[0,1,2,1][Math.floor(a*(type===1?5:7))%4], [sx,sy,sw,sh,by]=cuts[3*type+frame],k=birds.width/360;
 g.save();g.translate(x*W,y*h);g.scale(dir,1);g.rotate(.07*Math.sin(t+delay*5));g.drawImage(birds,sx*k,sy*k,sw*k,sh*k,-sz/2,(sy-by)*sz/sw,sz,sz*sh/sw);g.restore()
 }
}
function tick(t){requestAnimationFrame(tick);if(t-last<42)return;if(!document.hidden&&!reduced){time+=Math.min(80,t-last);draw()}last=t}
requestAnimationFrame(tick);
let ac,master,on=true,foam=[],next=0;
function init(){
 if(!on||document.hidden||!window.AudioContext)return;
 if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
 ac=new AudioContext();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);
 for(let i=0;i<3;i++){
 let n=ac.createBuffer(1,ac.sampleRate*(7+i),ac.sampleRate),d=n.getChannelData(0);
 for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),p=ac.createStereoPanner();
 s.buffer=n;s.loop=true;f.type=i===0?'lowpass':'bandpass';f.Q.value=.52;f.frequency.value=[265,970,3600][i];p.pan.value=[-.42,.32,-.18][i];v.gain.value=.001;s.connect(f).connect(v).connect(p).connect(master);s.start();foam.push({f,v})
 }
 next=ac.currentTime+1;mix()
}
function call(t,pan,hz){
 let dur=.59+Math.random()*.38;
 for(let h of [1,2,3,4]){
 let o=ac.createOscillator(),v=ac.createGain(),st=ac.createStereoPanner();st.pan.value=pan;
 o.frequency.setValueAtTime(hz*h*.68,t);o.frequency.exponentialRampToValueAtTime(hz*h*1.17,t+.11);o.frequency.exponentialRampToValueAtTime(hz*h,t+dur*.56);o.frequency.exponentialRampToValueAtTime(hz*h*.59,t+dur);
 let wobble=ac.createOscillator(),amp=ac.createGain();amp.gain.value=16*h;wobble.frequency.value=18;wobble.connect(amp).connect(o.frequency);wobble.start(t);wobble.stop(t+dur);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.037/(h*h),t+.075);v.gain.exponentialRampToValueAtTime(.018/(h*h),t+dur*.62);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(v).connect(st).connect(master);o.start(t);o.stop(t+dur)
 }
}
function mix(){if(!ac||!on||document.hidden)return;let t=ac.currentTime;
 foam.forEach(({f,v},i)=>{let strength=(.5+.5*Math.sin(t*.982-i*.54+.35*Math.sin(t*.51)))**1.65;v.gain.setTargetAtTime([.43,.067,.017][i]*(.29+strength),t,.18);f.frequency.setTargetAtTime([180,760,2900][i]*(.85+strength*.68),t,.23)});
 if(t>next){let pan=Math.random()*1.6-.8,hz=620+Math.random()*440;call(t+.04,pan,hz);if(Math.random()<.67)call(t+1,pan*.85,hz*.92);next=t+8+Math.random()*12}}
setInterval(mix,110);
document.addEventListener('pointerdown',init);document.addEventListener('keydown',init);
sound.onclick=()=>{on=!on;sound.textContent=on?'Son activé':'Son coupé';sound.setAttribute('aria-pressed',String(on));if(on)init();else ac?.suspend()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else if(ac&&on)init()});
})();