const sea=false;
const $=id=>document.getElementById(id),cv=$('sky'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,X,Y,L,art,road=0,aim=0,pos=0,speed=1,pulse=0,paused=false;
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function gradient(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');rect(x-r,y-r,2*r,2*r,g)}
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
const bg=new Image();bg.src='https://bleja972-github-io.pages.dev/jeux/volcano/scene.webp';
let bw,bh,bx,by,clock=0;
function landscape(){
 W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
 X=W*.5;L=Math.min(W*.31,H*.33);
 bw=Math.max(W,H*1.05);bh=bw*9/16;bx=X-bw/2;by=H<bh?(H-bh)*.43:(H-bh)*.31;
 Y=by+bh*(sea?.533:.372);
}
addEventListener('resize',landscape);landscape();
function world(t){
 rect(0,0,W,H,gradient(0,H,sea?'#00617a':'#471e1c','#09081a'));
 if(bg.naturalWidth){
 c.drawImage(bg,bx,by,bw,bh);
 if(by>0){
 rect(0,by-1,W,bh*.17,gradient(by,bh*.17,sea?'#00526a':'#38191c','#00000000'));
 rect(0,by+bh*.76,W,bh*.24+2,gradient(by+bh*.76,bh*.24,'#00000000','#0a1021'))
 }
 }
 if(by+bh<H){
 let yy=by+bh*.70,span=H-yy;
 rect(0,yy,W,span,gradient(yy,span,'#06081900',sea?'#063846':'#441e16','#070b12'));
 for(let s of [-1,1]){
 let k=s*.46,u=(yy-Y)/(H-Y),x1=X+L*k*u,x2=X+L*k;
 let side=sea?'#28e5ff':'#ff660a';
 let g=gradient(yy,span,side+'00',side,side+'ab');
 poly(g,x1,yy,x1+2,yy,x2+3,H,x2,H);
 for(let j=0;j<20;j++){
 let a=k*(2+j*.045),b=X+L*a;
 poly(gradient(yy,span,side+'00',side+'20',side+'05'),X+L*a*u,yy,X+L*a*u+2,yy,b+9,H,b,H)
 }
 }
 }
 c.save();c.translate(bx,by);c.scale(bw/550,bh/310);
 if(sea){
 for(let i=0;i<38;i++){
 let k=i%13,u=((t*(12+Math.floor(i/13)*2)+k*17+Math.floor(i/13)*225)%690)-60,v=96+Math.floor(i/13)*21+8*Math.sin(i*17+t)+5*Math.cos(t+u*.06);
 c.save();c.translate(u,v);c.scale(.7+.24*Math.sin(i),.7);
 let a=3*Math.cos(t*7+i);poly('#0b5771',-3,0,-6,a,-6,-a);c.fillStyle='#063c56';c.beginPath();c.ellipse(0,0,4,1.7,0,0,7);c.fill();rect(-2,-1.4,4,.6,'#ffffa8');c.restore()
 }
 for(let i=1;i<110;i++){
 let u=(i*173)%550+5*Math.sin(i+t),v=176-((i*71+t*(9+i%15))%180),r=.4+i%5*.42;
 c.beginPath();c.arc(u,v,r,0,7);c.strokeStyle='#a5ffff99';c.lineWidth=.45;c.stroke();rect(u-r*.5,v-r,.85,.85,'white')
 }
 }else{
 c.globalCompositeOperation='lighter';c.globalAlpha=.48+.2*Math.sin(t*5);glow(130,38,64,'#ff6300');
 for(let i=0;i<145;i++){
 let p=(t*.59+i*.618)%1;
 c.globalAlpha=1-p;rect(130+Math.sin(i*34)*p*75,38-(28+i%35)*4*p*(1-p)+p*24,1,1.6,'#ffab3a');
 let f=(t*(.44+i%6*.12)+i*.371)%1,dx=(i%11-5);
 c.globalAlpha=.48*Math.sin(f*3.14);rect(510+dx*.84-25*f,48+f*f*79,.8,4+f*10,'#ffad38');rect(213+dx+f*4,87+f*f*26,.6,3,'#ffb844')
 }
 }
 c.restore();
 const x=(s,z)=>X+s*z*Math.max(W*.32,L*1.1),y=z=>Y+z*(H-Y);
 for(let i=1;i<175;i++){
 let s=i%2===0?1:-1,z=1/(1+((i*.834-road%1+1)%1)*22),b=.15+(i*13%81)*.017;
 let xx=x(s*b,z),yy=y(z),w=s*z*z*L*.17*b;
 c.globalAlpha=.17+.26*Math.sin(i)**2;poly(sea?'#99ffff':'#ffb951',xx,yy,xx+z*2,yy,xx+z*2+w,yy+z*z*H*.095,xx+w,yy+z*z*H*.095)
 }
 c.globalAlpha=1;
 for(let s of [-1,1]){
 for(let i=0;i<18;i++){
 let z=1/(1+(i+1-road%1)*.52),a=z/(1+.24*z);
 let k=sea?.48:.5;
 poly(sea?'#bbffffbd':'#ffbd67cc',x(k*s-.008,a),y(a),x(k*s+.008,a),y(a),x(k*s+.008,z),y(z),x(k*s-.008,z),y(z))
 }
 }
 rect(0,0,W,H,gradient(0,H,'#020720ad','#08112944','#03061a12','#050a153d'));
}
function frame(ms){
 requestAnimationFrame(frame);let dt=Math.min(.06,(ms-lastFrame)/1000);if(dt<.015||paused)return;lastFrame=ms;
 if(!still.matches){clock+=dt;road+=dt*speed*(sea?.83:1.55)}
 pos+=(aim-pos)*Math.min(1,dt*13);pulse*=Math.exp(-dt*3.6);
 world(clock);
 craft(X+pos*L*.92,H*.831+Math.sin(clock*3)*3,clock)
}
requestAnimationFrame(frame)
