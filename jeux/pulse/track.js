const $=id=>document.getElementById(id),cv=$('sky'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,X,Y,L,art,road=0,aim=0,pos=0,speed=1,pulse=0,paused=false;
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function gradient(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');rect(x-r,y-r,2*r,2*r,g)}
const city=new Image();city.src='https://bleja972-github-io.pages.dev/jeux/pulse/tokyo.webp';
let mist=[],clock=0,wet;
function landscape(){
 W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio,Math.max(1,3840/W));cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
 X=$('race').hidden&&W>760&&H>620?W*.29:W*.5;Y=H*.49;L=Math.min(W*.31,H*.33);
 rect(0,0,W,H,gradient(0,H,'#080726','#513064','#0c1133'));
 if(city.naturalWidth){
 let w=Math.max(W+Math.abs(W-2*X),H*city.naturalWidth/city.naturalHeight),h=w*city.naturalHeight/city.naturalWidth;
 c.drawImage(city,X-w/2,H*.5-h/2,w,h)
 }
 rect(0,0,W,H,gradient(0,H,'#05061be0','#05061b40','#060a1400','#060a1455'));
 glow(X,Y,H*.27,'#689dff85');
 art=document.createElement('canvas');art.width=cv.width;art.height=cv.height;art.getContext('2d').drawImage(cv,0,0);
 mist=Array.from({length:Math.min(500,W*.42)},()=>[Math.random(),Math.random(),Math.random()]);
 wet=document.createElement('canvas');wet.width=1024;wet.height=512;let ctx=wet.getContext('2d');
 for(let i=0;i<22000;i++){
 let x=Math.random()*1024,y=Math.random()*512;
 ctx.fillStyle=x<512?'#6fdcff':'#ff79be';ctx.globalAlpha=Math.random()**3*.22;ctx.fillRect(x,y,Math.random()*17,1.4)
 }
}
city.onload=landscape;addEventListener('resize',landscape);landscape();
function backup(x,y,t){
 c.save();c.translate(x,y);let s=L/300;c.scale(s,s);c.rotate((aim-pos)*.12);glow(0,20,107,'#2bfaff66');
 for(let side of [1,-1]){
 c.save();c.scale(side,1);
 poly('#100d29',0,-68,34,-26,83,-43,104,14,62,29,0,25);
 poly('#9bc9fb',0,-68,35,-19,80,-38,55,6,0,19);
 poly('#3b4184',0,-44,46,-7,84,-41,101,11,45,21,0,13);
 poly('#141336',0,-47,27,-11,0,3);
 poly('#52f7ff',0,-44,26,-11,22,-11,0,-36);
 poly('#fff4ec',34,1,80,-36,94,5,56,11);
 poly('#fb2889',62,4,80,-36,84,-23,76,5);
 poly('#0c0a23',17,12,95,5,85,21,26,28);
 rect(30,14,48,4,'#ff4691');rect(32,14,44,2,'white');
 let len=(62+14*Math.sin(t*37))*(1+pulse);
 poly(gradient(23,len,'#ffffff','#41eaffaa','#5a4aff00'),31,23,61,23,42,23+len,32,23+len);
 c.restore()
 }
 rect(-10,14,20,4,'#53fbff');c.restore()
}
let lastFrame=0;
const ion=new Image();ion.src='https://bleja972-github-io.pages.dev/jeux/pulse/ion.webp';
function craft(x,y,t){
 if(!ion.naturalWidth)return backup(x,y,t);
 const bank=still.matches?0:(aim-pos)*.098,boost=still.matches?0:pulse;
 const size=Math.min(L*.86,H*.255)/1000;
 c.save();c.translate(x,y);c.scale(size,size);
 c.save();c.translate(0,231);c.scale(1,.17);glow(0,0,495,'#000000fc');glow(0,0,360,'#126eff88');c.restore();
 c.rotate(bank);
 c.drawImage(ion,-500,-250,1000,500);
 c.globalCompositeOperation='lighter';
 for(let side of [-1,1]){
 c.save();c.translate(side*235,148);
 glow(0,-122,85,'#ff0b2a47');
 let length=250+speed*24+boost*370+22*Math.sin(42*t+side);
 c.rotate(bank*.6-side*.074);
 glow(0,20,127+boost*60,'#00aaffcc');
 for(let [w,f,col] of [[61,1,'#156aff'],[37,.78,'#0ebeff'],[21,.54,'#ecffff']]){
 let h=length*f;
 let g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,col);g.addColorStop(.48,col+'93');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.beginPath();c.moveTo(-w,0);
 c.bezierCurveTo(-w*1.12,h*.32,-w*.22,h*.65,0,h);
 c.bezierCurveTo(w*.22,h*.65,w*1.12,h*.32,w,0);c.fill()
 }
 for(let i=0;i<20;i++){
 let k=(i*.397+t*(1.9+i*.035))%1;
 c.globalAlpha=(1-k)*.9;rect(Math.sin(i*72+side)*(46+65*k),k*length,3,7+24*k,'#7aeaff')
 }
 c.restore()
 }
 c.restore()
}
function frame(ms){
 requestAnimationFrame(frame);let dt=Math.min(.06,(ms-lastFrame)/1000);if(dt<.015||paused)return;lastFrame=ms;
 if(!still.matches){clock+=dt;road+=dt*speed*1.95}
 let t=clock;pos+=(aim-pos)*Math.min(1,dt*13);pulse*=Math.exp(-dt*3.6);
 c.drawImage(art,0,0,W,H);
 for(let i=0;i<7;i++){
 let dir=i%2?1:-1,u=(t*(.024+.006*i)+i*.381)%1;
 c.save();c.translate((dir<0?1-u:u)*W,H*(.21+.047*i+.016*Math.sin(t+i)));c.scale(dir*H/850,H/850);
 poly('#13203c',-18,0,-6,-6,9,-3,19,1,7,5,-12,4);rect(-10,-2,18,1,'#bdfaff');rect(-17,1,6,2,'#ff4979');glow(-16,2,12,'#ff2062');poly('#ff659975',-17,1,-17,3,-90,1);c.restore()
 }
 let bend=Math.sin(t*.41)*L*.64, y=z=>Y+z*(H-Y),x=(z,k)=>X+bend*(1-z)**3+L*1.49*z*k;
 function band(k,b,a,z,col){poly(col,x(a,k-b),y(a),x(a,k+b),y(a),x(z,k+b),y(z),x(z,k-b),y(z))}
 let asphalt=gradient(Y,H-Y,'#6e75a2','#283050','#111729','#060915');
 let n=46;
 for(let i=0;i<n;i++){
 let a=i/n,z=(i+1)/n;
 band(0,1.58,a,z+.002,asphalt);
 for(let s of [-1,1]){
 let color=s<0?'#29dbff':'#ff2789';
 for(let j=1;j<=6;j++)band(s*1.31,j*.057,a,z,color+'13');
 band(s*.5,.035,a,z,'#97dfff21');band(s*1.35,.009,a,z,'#d7eaff');
 let u=x(a,1.53*s),v=x(z,1.53*s);
 poly('#081023',u,y(a),v,y(z)+1,v,y(z)-H*.128*z,u,y(a)-H*.128*a);
 for(let [b,l,col] of [[.013,.018,color],[.095,.035,color],[.109,.008,'#fff']]){
 poly(col,u,y(a)-H*b*a,v,y(z)-H*b*z+.6,v,y(z)-H*(b+l)*z,u,y(a)-H*(b+l)*a)
 }
 }
 let row=((Math.log(1/z)*220+road*28)%490+490)%490;
 c.drawImage(wet,0,row,1024,22,x(z,-1.45),y(a),L*4.32*z,(H-Y)/n+1)
 }
 for(let i=32;i>=0;i--){
 let z=1/(1+(i+1-road%1)*.52);
 for(let s of [-1,1]){
 band(s*.5,.011,z/(1+.24*z),z,'#e3efff');
 let u=x(z,s*1.53),v=y(z)-.12*H*z;
 rect(u-5*z,v,10*z,H*.12*z,'#182039');rect(u-3*z,v,6*z,H*.088*z,'white');glow(u,v,35*z,s<0?'#36e8ffbb':'#ff4794bb')
 }
 }
 glow(x(0,0),Y,H*.102,'#bbedffbc');
 for(let i=18;i>=-1;i--){
 let distance=i+1-road%1;if((i-Math.floor(road)+40000)%40>7)continue;
 let z=1/(1+.48*distance),v=y(z),w=L*2.35*z,h=H*.76*z;
 c.save();c.translate(x(z,0),v);c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h*.72);c.lineTo(-w*.76,-h);c.lineTo(w*.76,-h);c.lineTo(w,-h*.72);c.lineTo(w,0);
 for(let [b,col] of [[.095,'#101735'],[.047,'#3453bb'],[.017,'#75faff']]){c.lineWidth=H*z*b;c.strokeStyle=col;c.stroke()}c.restore()
 }
 for(let [a,b,f] of mist){
 let u=(a-.06*t%1+1)%1*W,v=(b+t*(.62+f*.79))%1*H;
 c.globalAlpha=.12+.21*f;poly('#cceeff',u,v,u+1,v,u+3*f,v-H*.033*f);
 if(v>Y&&Math.abs(u-X)<L*(v-Y)/H*4)rect(u,v,6*f,1,'#b9daff')
 }
 c.globalAlpha=1;
 let car=X+pos*L*.92;
 for(let [a,b,f] of mist.slice(0,75)){
 let p=(a+t*3)%1;
 c.globalAlpha=.48*(1-p);rect(car+(b>.5?1:-1)*L*(.22+p*f*.26),H*(.864+p*.135-.07*f*Math.sin(p*3)),2+f*3,2,'#a4edff')
 }
 c.globalAlpha=1;craft(car,H*.849+Math.sin(t*3)*4,t)
}
requestAnimationFrame(frame)
