(()=>{
const canvas=document.getElementById('stream'),c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:6/5)');
let scale,left,top,last=-100;
function resize(){
 let d=Math.min(devicePixelRatio,2),w=innerWidth,h=innerHeight;
 canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);
 scale=Math.max(w/1672,h/941);left=(w-1672*scale)*(portrait.matches?.34:.42);top=portrait.matches?0:(h-941*scale)/2
}
addEventListener('resize',resize);resize();
const rand=()=>Math.random(),drops=Array.from({length:400},()=>[rand(),rand(),rand(),rand()]);
function glow(x,y,r,color,a){c.globalAlpha=a;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function fall(x,y,w,h,t){
 c.save();c.translate(x,y);c.scale(w/30,h/210);
 c.lineCap='round';
 for(let [a,b,d,f] of drops){
  const u=(t*(.55+d*.25)+a)%1,v=.16*u+.84*u*u,by=v*210,bx=(b-.5)*(24+15*v)+Math.sin(a*230+v*9)*1.8+3*Math.sin(v*4);
  c.globalAlpha=(.08+.36*f)*Math.min(1,u*22,(1-u)*5);c.lineWidth=.55+d*2;c.strokeStyle=f>.3?'#dafaff':'#8ad6ff';
  c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+.6,by+3,bx+(b-.5)*1.5,by+2+v*19*d);c.stroke()
 }
 c.restore()
}
function draw(ms){
 requestAnimationFrame(draw);if(ms-last<32)return;last=ms;c.clearRect(0,0,innerWidth,innerHeight);if(reduce.matches)return;
 let t=ms/1000;c.save();c.translate(left,top);c.scale(scale,scale);c.globalCompositeOperation='screen';
 fall(709,202,29,177,t);fall(1112,328,25,118,t+.3);fall(1001,292,10,89,t+.1);
 for(let [a,b,d,f] of drops.slice(0,85)){
  let u=(a+t*.23)%1;c.save();c.translate(700+(b-.5)*(40+u*100),373-29*u);c.scale(1,.55);glow(0,0,14+23*u,'#c0f1ff',Math.sin(u*Math.PI)*.085);c.restore();
  let q=(f+t*.3)%1;c.save();c.translate(859+(b-.5)*310,619-56*q);c.scale(1,.48);glow(0,0,27+q*58,'#bdeeff',.055*Math.sin(q*Math.PI));c.restore()
 }
 for(let [a,b,d,f] of drops){
  let x=738+a*397,y=633+b*107;
  if(x<775&&y<650||y>720&&x<920)continue;
  c.globalAlpha=.4*Math.pow(.5+.5*Math.sin(t*(2+3*d)+f*50),3);c.fillStyle=Math.abs(x-944)<13?'#ffe099':'#88ffff';c.fillRect(x+Math.cos(t+f*10)*6,y+Math.sin(2*t+b*17)*2,2+14*f,.6+d)
 }
 glow(136,632,80+7*Math.sin(t*7),'#ffb938',.48+.12*Math.sin(t*13));glow(323,397,105,'#11f9ff',.35+.19*Math.sin(2*t));
 for(let [a,b,d,f] of drops.slice(0,70)){let x=160+a*920+15*Math.sin(t*.7+d*6),y=760-(b*620+t*(6+f*12))%620;glow(x,y,1+d*4,'#ffe690',.5+.45*Math.sin(2*t+a*20))}
 c.restore()
}
requestAnimationFrame(draw)
})();
