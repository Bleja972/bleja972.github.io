const $=id=>document.getElementById(id),cv=$('sky'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,X,Y,L,art,road=0,aim=0,pos=0,speed=1,pulse=0,paused=false;
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function gradient(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');rect(x-r,y-r,2*r,2*r,g)}
function landscape(){
 W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
 X=$('race').hidden&&W>760&&H>620?W*.29:W*.5;Y=H*.49;L=Math.min(W*.31,H*.33);
 let seed=412,rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 rect(0,0,W,H,gradient(0,Y,'#070720','#1c1352','#631d84','#f45787','#ffb46d'));
 glow(X,Y*.85,H*.49,'#ff227494');
 for(let i=0;i<420;i++)rect(rnd()*W,rnd()*Y,1+rnd(),1,'#fff9');
 let R=Math.min(H*.158,W*.235);c.save();c.beginPath();c.arc(X,Y-R*.66,R,0,7);c.clip();let sun=gradient(Y-1.66*R,R*2,'#fff7b4','#ff8761','#ff2079');
 for(let k=0;k<32;k++)rect(X-R,Y-R*1.66+R*k/16,R*2,R/16*Math.min(1.05,1.42-k*.035),sun);c.restore();
 for(let side of [-1,1])for(let f=0;f<3;f++){
 let a=R*(.42+.2*f);while(a<W){
 let w=H*(.015+.044*rnd()),x=X+side*a-(side<0?w:0),h=H*(.02+(.08+Math.min(.33,a/H*.38))*rnd()**2),y=Y-h;
 rect(x,y,w,h+1,['#77346e','#38215c','#130f37'][f]);rect(x,y,w,.002*H,'#ff96b6aa');
 if(rnd()<.38){rect(x+w*.5,y-h*.18,1,h*.2,'#563366');rect(x+w*.5,y-h*.18,2,2,'#ff5491')}
 if(f>0){let color=rnd()<.5?'#5adfff':'#ff57be';rect(x,y,2,h,color+'88');for(let j=y+5;j<Y;j+=H*.009)if(rnd()<.67)rect(x+w*.18,j,w*.63,1.4,color+'88')}
 a+=w*.94
 }}
 rect(0,Y,W,H-Y,gradient(Y,H-Y,'#602871','#1b0e38','#070720'));glow(X,Y,H*.22,'#ff6eae9c');
 art=document.createElement('canvas');art.width=cv.width;art.height=cv.height;art.getContext('2d').drawImage(cv,0,0)
}
addEventListener('resize',landscape);landscape();
function craft(x,y,t){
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
function frame(ms){
 requestAnimationFrame(frame);let dt=Math.min(.06,(ms-lastFrame)/1000);if(dt<.015||paused)return;lastFrame=ms;
 let t=still.matches?0:ms/1000;road=(road+(still.matches?0:dt*speed*2.7))%1;pos+=(aim-pos)*Math.min(1,dt*13);pulse*=.9;
 c.drawImage(art,0,0,W,H);
 const y=z=>Y+z*(H-Y),x=(z,k)=>X+L*1.48*z*k;
 function band(k,b,a,z,col){poly(col,x(a,k-b),y(a),x(a,k+b),y(a),x(z,k+b),y(z),x(z,k-b),y(z))}
 for(let k=-15;k<=15;k++)band(k,.0018,0,1,'#d649b16a');
 for(let i=0;i<32;i++){let z=((i+road)/32)**3;rect(0,y(z),W,2*z,'#ff5bca77')}
 band(0,1.52,0,1,gradient(Y,H-Y,'#50204d','#171333','#0c0b22'));
 for(let side of [-1,1]){
 band(side*1.49,.045,0,1,'#ff2b96');band(side*1.49,.011,0,1,'#fff3fc');band(side*1.4,.005,0,1,'#38deff');
 for(let i=0;i<22;i++){
 let z=((i+road)/22)**3;if(z<.018)continue;
 band(side*.5,.009,z*.84,z,'#93ecffc9');band(side*1.6,.068,z*.89,z,'#67faff');
 let u=x(z,1.78*side),v=y(z),h=H*.56*z;
 rect(u,v-h,9*z,h,'#201334');rect(u,v-h,4*z,h,'#ff60c9');rect(u,v-h,3*z,h*.65,'white');glow(u,v-h,40*z,'#fa3efecc')
 }
 }
 craft(X+pos*L*.92,H*.849+Math.sin(t*3)*4,t)
}
requestAnimationFrame(frame)
