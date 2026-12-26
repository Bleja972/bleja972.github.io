(()=>{
const cv=document.getElementById('stream'),c=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:6/5)');
let scale,left,top,last=-100;
function resize(){
 let d=Math.min(devicePixelRatio,2),w=innerWidth,h=innerHeight;
 cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);
 if(portrait.matches){
 let available=document.querySelector("main section:not([hidden])").getBoundingClientRect().top;
 scale=Math.max(w/1360,(available+10)/790);left=(w-1672*scale)*.27;top=Math.min(0,available-755*scale);
 const bg=document.getElementById("cave");
 bg.style.setProperty("--width",1672*scale+"px");bg.style.setProperty("--height",941*scale+"px");bg.style.setProperty("--y",top+"px");bg.style.setProperty("--cut",available+"px");
 return
 }
 scale=Math.max(w/1672,h/941);left=(w-1672*scale)*(portrait.matches?.34:.42);top=portrait.matches?0:(h-941*scale)/2
}
addEventListener('resize',resize);resize();const observer=new ResizeObserver(resize);document.querySelectorAll('main section').forEach(el=>observer.observe(el));
const drops=Array.from({length:165},()=>Array.from({length:4},Math.random));
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function face(color,...points){
 c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill()
}
function cloud(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 function block(x,y,w,h){
 face('#acc8ed',x,y+h,x+w,y+h,x+w+24,y+h+11,x+24,y+h+11);
 face('#deebff',x+w,y,x+w+24,y+11,x+w+24,y+h+11,x+w,y+h);
 rect(x,y,w,h,'#fafcff');rect(x,y+h-5,w,5,'#e1ebff')
 }
 block(0,20,142,24);block(34,0,49,26);block(83,10,31,16);c.restore()
}
function sky(t){
 c.save();c.beginPath();
 for(let [x,y] of [[288,0],[1672,0],[1672,308],[1430,308],[1320,388],[1220,377],[1125,325],[1030,350],[910,241],[860,232],[760,261],[682,265],[670,209],[550,215],[500,211],[492,157],[462,155],[442,134],[407,115],[405,95],[391,90],[391,18],[368,13],[332,15],[312,55]])c.lineTo(x,y);
 c.clip();
 let g=c.createLinearGradient(0,0,0,380);
 ['#0062f4','#0581fd','#69cafa'].forEach((a,i)=>g.addColorStop(i/2,a));
 c.fillStyle=g;c.fillRect(280,0,1400,390);
 const sun=c.createRadialGradient(1407,120,35,1407,120,212);
 sun.addColorStop(0,'#fff5b9');sun.addColorStop(.4,'#ffecb96b');sun.addColorStop(1,'#fff3cd00');c.fillStyle=sun;c.fillRect(1190,0,450,350);
 face('white',1362,87,1448,75,1448,155,1362,166);
 for(const [x,y,s,v,gap] of [[370,19,.78,11,460],[549,130,.94,18,492],[763,58,1.27,14,710],[940,210,.67,8,325],[1190,274,.46,6,340]]){
 for(let a=(x+t*v)%gap-gap;a<1672;a+=gap){c.globalAlpha=y<200?1:Math.max(0,Math.min(1,(a-905)/85));cloud(a,y,s)}
 }
 c.restore()
}
function mill(t){
 c.save();c.translate(479,176);c.transform(.83,.09,0,1,0,0);c.rotate(.66+t*.47);
 for(let i=0;i<4;i++){
 c.rotate(Math.PI/2);
 rect(-11,-150,22,153,'#402215');rect(-8,-149,13,150,'#995122');rect(-7,-148,4,144,'#de944d');
 rect(-13,-152,42,112,'#693e22');
 for(let row=0;row<6;row++)for(let j=0;j<2;j++){
 let x=-11+j*20,y=-150+row*18;
 rect(x,y,20,18,'#c7aa83');rect(x,y,18,16,(row+j)%3?'#fffbed':'#f1e7d4');rect(x,y,18,3,'white')
 }
 rect(-16,-152,5,116,'#58301b');rect(-15,-152,2,114,'#d3904f')
 }
 rect(-20,-20,40,40,'#45230e');rect(-17,-18,33,33,'#bb6727');rect(-17,-18,33,5,'#ffa848');rect(-9,-10,18,18,'#542a10');rect(-6,-7,11,11,'#eb9f40');c.restore()
}
function draw(ms){
 requestAnimationFrame(draw);if(ms-last<32)return;last=ms;c.clearRect(0,0,innerWidth,innerHeight);
 let t=reduce.matches?0:ms/1000;c.save();c.translate(left,top);c.scale(scale,scale);sky(t);mill(t);
 for(const [a,b,d,f] of drops){
  let u=(a+t*(.85+.33*d))%1,x=567+Math.floor(b*16)*6,y=384+290*u*(.28+.72*u);
  c.fillStyle=f<.22?'#005dc5':'#bcffff';c.globalAlpha=.62*Math.sin(Math.PI*u);c.fillRect(x,y,4+d*6,7+u*36);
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
