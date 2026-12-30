let callDino;
(()=>{
const cv=$('life'),g=cv.getContext('2d'),imgs={},pi=Math.PI;
let W,H,t=0,last=0,roar=-10,celebrate=-10,view='',frozen=false;
for(const f of ['rex','tri','vol','vallee']){let im=imgs[f]=new Image();im.onload=()=>{frozen=false};im.src='https://bleja972-github-io.pages.dev/jeux/droite-numerique-t-rex-ce1/'+f+'.webp'}
function resize(){let k=Math.min(devicePixelRatio,1900/innerWidth,1500/innerHeight);W=cv.width=Math.round(k*innerWidth);H=cv.height=Math.round(k*innerHeight);frozen=false}
addEventListener('resize',resize);resize();
const drops=Array.from({length:165},()=>[Math.random(),Math.random(),Math.random()]);
function waterfall(){
 g.save();g.beginPath();g.moveTo(159,239);g.lineTo(191,247);g.lineTo(210,431);g.lineTo(159,412);g.closePath();g.clip();
 let bg=imgs.vallee;
 if(bg.naturalWidth)for(let y=244;y<425;y+=3){
 let k=(y-244)/182,dy=2*Math.sin(y*.19-t*12)+1.4*Math.cos(y*.3-t*15);
 g.drawImage(bg,154,y+dy,64,3,154+Math.sin(y*.27-t*11)*k,y,64,3.2)}
 g.globalCompositeOperation='screen';
 for(let [a,b,c] of drops){
 let u=(a+t*(.58+.52*c))%1,k=u*(.32+.68*u),x=161+b*28+10*Math.sin(1.7*k)+(b-.5)*k*18,y=242+b*6+k*179;
 g.strokeStyle='rgba(236,250,255,'+(.2+.55*c)*Math.sin(pi*u)+')';g.lineWidth=.6+1.6*c;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.9,y+6,x+1+Math.sin(9*t+a*30)*k*2,y+7+15*k);g.stroke()
 }
 g.restore();g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<32;i++){
 let [a,b,c]=drops[i],u=(a+t*(.17+c*.12))%1,x=187+u*(b*155-56),y=433-u*(20+42*c),r=9+u*39;
 let mist=g.createRadialGradient(x,y,0,x,y,r);mist.addColorStop(0,'rgba(230,239,237,'+.19*Math.sin(u*pi)+')');mist.addColorStop(1,'rgba(235,245,245,0)');g.fillStyle=mist;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let [a,b,c] of drops){let u=(a+t*1.35)%1;g.fillStyle='rgba(255,255,255,'+.54*(1-u)+')';g.fillRect(190+(b-.46)*u*93,422-4*u*(1-u)*30*c+17*u,1.8,2.1)}
 g.restore()
}
const cuts=[[27,4,451,419,347],[478,224,538,188,336],[1085,233,430,298,327],[4,528,494,397,800],[471,695,556,233,780],[1028,692,508,331,780]];
function air(){
 if(!imgs.vol.naturalWidth)return;
 for(let [species,phase,period,dir,depth,y] of [[0,.23,28,1,.135,.26],[0,.15,28,1,.085,.31],[1,.17,35,-1,.19,.285],[1,.04,35,-1,.08,.23]]){
 let p=(t/period+phase)%1,a=(t+phase*12)%5,flap=a>2.7?1:[0,1,2,1][Math.floor(a*(species?4:6))%4], [x0,y0,w,h,body]=cuts[species*3+flap];
 let x=((dir>0?p:1-p)*1.48-.24)*W,z=Math.min(W,H*2.35)*depth*(.94+.08*Math.sin(6.28*p)),yy=(y+.035*Math.sin(p*13+phase*36)+.012*Math.cos(2*t))*H;
 if(W<H){z*=1.24;yy*=.83}
 g.save();g.translate(x,yy);g.scale(dir,1);g.rotate(.085*Math.sin(1.1*t+phase*18));g.drawImage(imgs.vol,x0,y0,w,h,-z/2,(y0-body)*z/w,z,h*z/w);g.restore()
 }
}
function creature(id,foot,scale,phase){
 let im=imgs[id];if(!im.naturalWidth)return;
 const rex=id==='rex',game=view==='game',sgn=rex?1:-1;
 let cycle=(t+phase)%16,walk=cycle<3.4||cycle>12.6,step=cycle<3.4?cycle/3.4:cycle<12.6?1:1-(cycle-12.6)/3.4;
 let width=Math.min(W*scale,H*(game?.485:.69));if(W<H)width=W*scale*1.14;
 let xc=W*(rex?.238:.78)+sgn*(step-.5)*Math.min(.135*W,width*.45);
 let f=walk?Math.floor(t*(rex?6:5))%9:rex?2:0;
 if(rex&&t-roar<1.6)f=[3,4,5,5,5,4,3,2][Math.floor((t-roar)*5)]||2;
 if(!rex&&t-celebrate<1.6)f=[0,3,5,7,8,7,5,3][Math.floor((t-celebrate)*5)]||0;
 let bottom=(rex?[275,590,904]:[271,588,910])[Math.floor(f/3)],y=H*foot;
 let sx=(f%3)*557,sy=bottom-265,sh=270,sw=556;
 g.save();g.translate(xc,y);if(cycle>=8&&cycle<15.95)g.scale(-1,1);
 let shad=g.createRadialGradient(0,0,0,0,0,width*.49);shad.addColorStop(0,'#1c1007bb');shad.addColorStop(.6,'#2615017a');shad.addColorStop(1,'#12090300');g.save();g.scale(1,.103);g.fillStyle=shad;g.fillRect(-width*.5,-width*.5,width,width);g.restore();
 let height=sh/sw*width;
 g.drawImage(im,sx,sy,sw,sh,-width/2,-265/270*height,width,height);g.restore()
}
function draw(){
 g.clearRect(0,0,W,H);
 let game=view==='game',short=W/H>1.7;
 let skyHeight=game?(short&&innerHeight<=590?.59:.704):.91;
 if(W<H)skyHeight=game?.61:.82;
 let bw=W,bh=H*skyHeight;
 if(imgs.vallee.naturalWidth){g.save();g.scale(bw/1672,bh/941);g.drawImage(imgs.vallee,0,0);waterfall();g.restore();
 g.drawImage(imgs.vallee,0,812,1672,129,0,bh-1,W,H-bh+1);
 let grad=g.createLinearGradient(0,bh*.76,0,bh+12);grad.addColorStop(0,'#130d0400');grad.addColorStop(.97,'#160e06ed');grad.addColorStop(1,'#160e06ed');g.fillStyle=grad;g.fillRect(0,bh*.76,W,H)}
 air();
 let ground=game?(short&&innerHeight<=590?.395:W<H?.423:.466):W<H?.503:.565;
 creature('tri',ground-.013,.319,1.3);creature('rex',ground,.392,0)
}
function tick(now){
 requestAnimationFrame(tick);if(document.hidden||now-last<42)return;
 let paused=document.body.classList.contains('paused'),v=document.body.dataset.view||'menu';
 if(!paused)t+=Math.min(.1,(now-last)/1000);last=now;
 if(paused&&frozen&&v===view)return;
 view=v;frozen=paused;draw()
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)$('animation').click();
requestAnimationFrame(tick);
const full=$('full');full.hidden=!document.fullscreenEnabled;full.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{})};
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Réduire':'Plein écran');
let ac,master,noise,enabled=true,nextCall=0;
function ready(){
 if(!enabled||!window.AudioContext||document.hidden)return false;
 if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return true}
 ac=new AudioContext();master=ac.createGain();master.gain.value=.5;let limiter=ac.createDynamicsCompressor();master.connect(limiter).connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 let src=ac.createBufferSource(),bp=ac.createBiquadFilter(),v=ac.createGain();bp.type='lowpass';bp.frequency.value=1050;src.buffer=noise;src.loop=true;v.gain.value=.055;src.connect(bp).connect(v).connect(master);src.start();nextCall=ac.currentTime+9;return true
}
function note(freq,end,len,gain,delay=0,kind='sine',pan=0){
 let st=ac.currentTime+delay,amp=ac.createGain(),p=ac.createStereoPanner(),o,filter;
 p.pan.value=pan;
 if(kind==='noise'){o=ac.createBufferSource();o.buffer=noise;filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.1;o.connect(filter)}
 else{o=ac.createOscillator();o.type=kind;filter=o}
 filter.frequency.setValueAtTime(freq,st);filter.frequency.exponentialRampToValueAtTime(end,st+len);amp.gain.setValueAtTime(.0001,st);amp.gain.linearRampToValueAtTime(gain,st+Math.min(.025,len*.13));amp.gain.exponentialRampToValueAtTime(.0001,st+len);filter.connect(amp).connect(p).connect(master);o.start(st);o.stop(st+len+.01)
}
function growl(big,dist=1){
 const n=ac.currentTime,pitch=(big?48:79)*(.87+Math.random()*.24),len=big?1.92:1.04;
 let mix=ac.createGain(),volume=ac.createGain(),p=ac.createStereoPanner();p.pan.value=big?-.34:.36;p.connect(master);volume.connect(p);
 for(let ratio of [1,.512,1.018]){
 let o=ac.createOscillator();o.type='sawtooth';
 for(let [at,f] of [[0,.82],[.14,1.69],[.24,1.54],[.47,1.28],[.71,1.08],[1,.53]])o.frequency.exponentialRampToValueAtTime(f*pitch*ratio,n+at*len);
 let vib=ac.createOscillator(),v=ac.createGain();vib.frequency.value=19+Math.random()*11;v.gain.value=pitch*.12*ratio;vib.connect(v).connect(o.frequency);vib.start(n);vib.stop(n+len);o.connect(mix);o.start(n);o.stop(n+len)
 }
 let rough=ac.createBufferSource(),g=ac.createGain();rough.buffer=noise;g.gain.value=.9;rough.connect(g).connect(mix);rough.start(n,.65);rough.stop(n+len);
 for(let [hz,q,w] of [[125,2,.48],[345,3,.32],[760,4,.23],[1670,3,.07]]){
 let bp=ac.createBiquadFilter(),weight=ac.createGain();bp.type='bandpass';bp.Q.value=q;bp.frequency.setValueAtTime(hz*pitch/52,n);bp.frequency.exponentialRampToValueAtTime(hz*1.6*pitch/52,n+len*.22);bp.frequency.exponentialRampToValueAtTime(hz*.65,n+len);
 weight.gain.value=w;mix.connect(bp).connect(weight).connect(volume)}
 for(let [at,v] of [[0,.001],[.09,.22],[.17,.53],[.31,.37],[.49,.28],[.65,.32],[.78,.14],[1,.0001]])volume.gain.linearRampToValueAtTime(v*dist,n+at*len)
 let echo=ac.createDelay(),decay=ac.createGain();echo.delayTime.value=.21;decay.gain.value=.18;volume.connect(echo).connect(decay).connect(master)
}
callDino=kind=>{
 if(kind==='win')celebrate=t;if(kind==='start'||kind==='end')roar=t;
 if(!ready())return;
 if(kind==='start'||kind==='end')growl(true);
 if(kind==='miss'){note(138,68,.44,.17,0,'triangle');note(580,126,.38,.16,0,'noise')}
 if(kind==='win'){growl(false,.72);note(640,750,.38,.13,.06);note(960,990,.46,.12,.19)}
 if(kind==='end')[330,494,660,988].forEach((f,i)=>note(f,f,.7,.13,.62+i*.17))
};
$('sound').onclick=()=>{enabled=!enabled;$('sound').textContent=enabled?'Son activé':'Son coupé';$('sound').setAttribute('aria-pressed',String(enabled));if(enabled)callDino('start');else ac?.suspend()};
setInterval(()=>{if(!enabled||!ac||document.hidden||ac.state!=='running'||document.body.classList.contains('paused'))return;
 if(ac.currentTime>nextCall){nextCall=ac.currentTime+11+Math.random()*10;roar=t;growl(true,.42)}
 if(t%16<3.4||t%16>12.6){note(88,31,.38,.16,0,'sine',-.3);note(310,73,.27,.25,0,'noise',-.35)}
},730);
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend();else if(enabled&&ac)ready()})
})();