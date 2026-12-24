/* Local light, mist and spray. Coordinates follow each original photograph. */
(()=>{
const poster=document.querySelector('#cine .cposter');
if(!poster||poster.querySelector('canvas'))return;
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
if(!ctx)return;
canvas.setAttribute('aria-hidden','true');
canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI,pow,exp}=Math,frac=x=>x-Math.floor(x),rand=i=>frac(sin(i*234.71+11)*43758.54);
function sprite(rgb){
 const el=document.createElement('canvas');el.width=el.height=96;
 const c=el.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
 for(let j=0;j<=16;j++)g.addColorStop(j/16,'rgba('+rgb+','+(exp(-j*j/39)*(1-j/16))+')');
 c.fillStyle=g;c.fillRect(0,0,96,96);return el
}
const gold=sprite('255,172,67'),white=sprite('255,250,231'),ice=sprite('193,225,255'),green=sprite('83,255,190');
function light(c,x,y,w,h,a){
 if(a<.003)return;
 ctx.globalAlpha=Math.min(1,a);ctx.drawImage(c,x-w,y-h,2*w,2*h)
}
let t=0,scene,art,visible=false,raf=0,last=0;
function candle(x,y,r,i){
 const a=.42+.17*sin(2.4*t+i)+.09*sin(5.3*t+3*i)+.055*cos(10*t+i);
 light(gold,x,y,3*r,3*r,a*.69);light(white,x,y,r,r*1.6,a)
}
function haze(x,y,w,h,a,period){
 for(let k=0;k<14;k++){
  const p=frac(t/period+k/14),f=sin(PI*p);
  light(ice,x+w*(p-.5),y+h*(rand(k)-.5)+h*.13*sin(t*.4+k),w*.26,h*(.6+rand(k+5)),a*f)
 }
}
function glints(x,y,width,depth,c,n){
 for(let i=0;i<n;i++){
  const z=rand(i+44),p=frac(t*(.34+rand(i+18)*.4)+rand(i+7)),a=pow(sin(PI*p),4);
  const u=x+(rand(i)-.5)*width*(.55+z*.45)+sin(t*.72+i)*2.1;
  const v=y+depth*z+sin(t*1.65+u*.14+i)*(.2+z);
  light(c,u,v,(1+z*6)*(.4+a),.43+z*.75,a*(.35+.6*rand(5*i)))
 }
}
function breaker(x,y,w,h,s){
 const p=frac(t*.23+s),a=pow(sin(PI*p),3);
 for(let i=0;i<80;i++){
  const u=rand(i+2),q=frac(p*2.6+rand(i+26)),v=(.24+rand(i+49)*.76)*h;
  const px=x+w*(u-.5)+q*v*.48,py=y-v*4*q*(1-q)+2*sin(u*8+t);
  light(ice,px,py,.55+rand(i)*1.4,.62+rand(i)*1.6,a*sin(q*PI)*.83)
 }
 light(ice,x+3*p,y-2,w*.87,h*1.65,.35*a)
}
function crest(x,y,len,depth,delay){
 for(let i=0;i<60;i++){
  const u=i/60,p=frac(t*.155+delay),k=sin(PI*p)*sin(PI*u);
  const yy=y+depth*p+sin(u*6+t*.7)*.65+rand(i)*1.5;
  light(ice,x+len*u,yy,3+rand(i+34)*5,.9+rand(i+3)*1.8,k*k*(.19+.23*rand(i)))
 }
}
function dust(x,y,w,h){
 for(let i=0;i<46;i++){
  const f=rand(i+555),p=frac(t*(.016+.022*f)+rand(i+9)),z=.38+f*f*1.65;
  light(white,x+w*p+sin(t*.61+i)*4,y+h*rand(i)+cos(t*.45+i)*3,z,z,.62*sin(PI*p)*(.52+.48*sin(t*1.2+i)))
 }
}
const effects={
 castle(){
  [[206,91],[213,90],[230,79],[248,86],[260,85],[274,85],[297,82],[306,80],[247,61],[260,61],[273,60],[296,62],[315,64],[230,60]].forEach(([x,y],i)=>candle(x,y,2.4,i*1.77));
  light(ice,99,24,52,48,.15+.069*sin(.57*t));haze(110,44,171,13,.065,31);haze(151,153,172,21,.046,46)
 },
 mer(){
  [[490,39],[534,13],[523,21],[578,55],[508,68],[534,61],[548,62],[562,63]].forEach(([x,y],i)=>candle(x,y,i<4?4:6,i*2.3));
  glints(321,146,34,11,white,60);glints(552,151,47,29,gold,67);
  breaker(492,146,32,12,.1);breaker(562,144,31,16,.47);breaker(430,175,40,8,.75);
  crest(360,165,83,15,.1);crest(455,156,98,15,.64)
 },
 ile(){
  glints(199,99,36,14,gold,80);glints(286,111,97,23,ice,47);
  crest(265,131,84,15,0);crest(266,131,82,15,.5);crest(316,113,80,10,.21);
  breaker(328,145,24,5,.24);breaker(381,129,28,4,.72);
  light(gold,199,84,54,23,.19+.1*sin(t*.52));haze(308,86,185,10,.036,45)
 },
 rome(){
  dust(332,18,238,156);
  const p=frac(t/8+.17),angle=3.35+p*2.26,a=pow(sin(PI*p),12);
  const x=396+8.9*cos(angle),y=58.6+9.4*sin(angle);
  light(gold,x,y,12,10,.56*a);light(white,x,y,2.8,2.8,a);light(white,x,y,8,.73,.68*a);
  light(gold,464,24,108,62,.1+.048*sin(t*.52));
 },
 factory(){
  dust(99,5,234,140);
  [[246,137,23],[302,121,20],[335,93,15],[138,201,36],[250,67,10]].forEach(([x,y,r],i)=>{
   const p=frac(t/6.4+i*.29),a=pow(sin(PI*p),5),u=x+r*(.04+p*.49),v=y-r*Math.sqrt(.33-(.04+p*.49)**2);
   light(green,x-r*.22,y+r*.49,r*.86,r*.38,.48*a);
   light(white,u,v,r*.37,r*.29,a);light(white,u,v,r*.15,r*.15,.96*a);
   if(!i)light(gold,185+p*89,203-p*51,9,3,.23*a)
  });
  light(gold,352,12,32,34,.18+.07*sin(1.7*t))
 },
 bay(){glints(105,131,45,29,white,71);crest(63,149,54,13,0);crest(73,154,83,14,.5)},
 train(){
  for(let i=0;i<30;i++){
   const p=frac(t/6+i/30),r=5+23*p;
   light(white,173+123*p,74-62*p+70*p*p+5*rand(i),r,r*.83,.14*sin(PI*p))
  }
 }
};
function fit(){
 const w=scene.clientWidth,h=scene.clientHeight;
 if(!w||!h)return;
 const scale=Math.min(devicePixelRatio||1,2,1920/w);
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const style=getComputedStyle(scene),pos=style.backgroundPosition.split(' ').map(v=>parseFloat(v)/100);
 if(['factory','castle','bay','train'].includes(art)){
  const sx=canvas.width*1.005,sy=canvas.height*1.01;
  ctx.setTransform(sx/400,0,0,sy/225,(canvas.width-sx)*pos[0],(canvas.height-sy)*pos[1])
 }else{
  const k=Math.max(canvas.width/600,canvas.height/200);
  ctx.setTransform(k,0,0,k,(canvas.width-600*k)*pos[0],(canvas.height-200*k)*pos[1])
 }
}
function draw(now){
 raf=requestAnimationFrame(draw);
 if(now-last<32)return;
 t+=Math.min(.08,(now-last)/1000);last=now;
 ctx.save();ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
 effects[art]()
}
function sync(){
 cancelAnimationFrame(raf);canvas.hidden=true;
 if(!visible||document.hidden||reduced.matches)return;
 scene=poster.querySelector('.cscene.on');if(!scene)return;
 art=Object.keys(effects).find(a=>scene.classList.contains(a))||({'left top':'factory','right top':'bay','left bottom':'train','right bottom':'castle'}[scene.style.getPropertyValue('--p').trim()])||'mer';
 if(canvas.parentNode!==scene)scene.append(canvas);
 canvas.hidden=false;fit();last=performance.now();raf=requestAnimationFrame(draw)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(poster);
const resize=new ResizeObserver(()=>{if(scene&&!canvas.hidden)fit()});
poster.querySelectorAll('.cscene').forEach(el=>resize.observe(el));
new MutationObserver(sync).observe(poster,{subtree:true,attributes:true,attributeFilter:['class']});
reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
})();
