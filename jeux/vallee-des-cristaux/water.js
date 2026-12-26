(()=>{
const cv=document.getElementById('stream'),c=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:6/5)');
let scale,left,top,last=-100;
function resize(){
 let d=Math.min(devicePixelRatio,2),w=innerWidth,h=innerHeight;
 cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);
 if(portrait.matches){
 let available=document.querySelector("main section:not([hidden])").getBoundingClientRect().top;
 scale=Math.max(w/1100,(available+10)/790);left=(w-1672*scale)*.27;top=Math.min(0,available-755*scale);
 const bg=document.getElementById("cave");
 bg.style.setProperty("--width",1672*scale+"px");bg.style.setProperty("--height",941*scale+"px");bg.style.setProperty("--y",top+"px");bg.style.setProperty("--cut",available+"px");
 return
 }
 scale=Math.max(w/1672,h/941);left=(w-1672*scale)*(portrait.matches?.34:.42);top=portrait.matches?0:(h-941*scale)/2
}
addEventListener('resize',resize);resize();const observer=new ResizeObserver(resize);document.querySelectorAll('main section').forEach(el=>observer.observe(el));
const drops=Array.from({length:165},()=>Array.from({length:4},Math.random));
function draw(ms){
 requestAnimationFrame(draw);if(ms-last<32)return;last=ms;c.clearRect(0,0,innerWidth,innerHeight);if(reduce.matches)return;
 let t=ms/1000;c.save();c.translate(left,top);c.scale(scale,scale);
 for(const [a,b,d,f] of drops){
  let u=(a+t*(.56+.21*d))%1,x=567+Math.floor(b*16)*6,y=384+290*u*(.28+.72*u);
  c.fillStyle=f<.22?'#005dc5':'#bcffff';c.globalAlpha=.42*Math.sin(Math.PI*u);c.fillRect(x,y,3+d*5,4+u*24);
  let p=(a+t*(.8+f))%1;
  c.globalAlpha=.74*Math.sin(Math.PI*p);c.fillStyle=d<.5?'white':'#78eaff';
  c.fillRect(620+(b-.5)*(90+130*p),693+11*f-(32+45*d)*4*p*(1-p),3+d*6,3+d*6);
  c.globalAlpha=.65*Math.pow(.5+.5*Math.sin(4*t+f*62),3);c.fillRect(656+a*221+Math.sin(d+t)*10,731+b*57,3+d*21,2.4)
 }
 for(let [a,b,d,f] of drops.slice(0,26)){
  c.fillStyle='#fffd9a';c.globalAlpha=.76*Math.abs(Math.sin(t+f*12));c.fillRect((a*850+t*14)%850,330+b*430+25*Math.sin(t+d*7),4,4)
 }
 c.restore()
}
requestAnimationFrame(draw)
})();
