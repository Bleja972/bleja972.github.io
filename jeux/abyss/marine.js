let seaStart=0,lastCue=-1;
const fauna={};
for(const name of ['nail','oak','hammer','whale','manta','wrasse']){const img=new Image();img.src='https://bleja972-github-io.pages.dev/jeux/abyss/'+name+'.webp';fauna[name]=img}
function knock(i){
 if(!playing||paused||!sound||!audio||document.hidden)return;
 let t=audio.currentTime;
 for(let [hz,v,d] of [[315,.16,.048],[687,.08,.037],[2270,.046,.09],[3540,.016,.105]]){
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz*(1+.055*i);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.00001,t+d);
 o.connect(g).connect(master);o.start();o.stop(t+d)
 }
}
function jelly(x,y,r,t){
 c.save();c.translate(x,y+3*Math.sin(t));c.scale(r,r);
 let a=1+.14*Math.sin(t*2.6);
 glow(0,0,2.1,'#da9cff55');
 for(let k=0;k<12;k++){
 c.beginPath();for(let i=0;i<25;i++){
 let z=i/24;c.lineTo((k-5.5)*.136*(1-z*.46)+z*.29*Math.sin(t*2-6*z+k*.42)+z*z*.34,(1.6+.58*Math.sin(k*21))*z)
 }
 c.strokeStyle=k%3?'#d8cbffd6':'#ffbaffda';c.lineWidth=k%3?.025:.068;c.stroke()
 }
 c.scale(a,1/a);c.beginPath();c.ellipse(0,0,1,.87,0,Math.PI,2*Math.PI);
 let g=gradient(-.88,.96,'#ffffff','#92eaffbf','#af78ff91','#ffbdffee');c.fillStyle=g;c.fill();
 c.lineWidth=.055;c.strokeStyle='#e7ffff';c.stroke();
 for(let i=-1;i<=1;i+=.25){c.beginPath();c.moveTo(0,-.84);c.quadraticCurveTo(i,-.69,i,0);c.lineWidth=.017;c.stroke()}
 c.beginPath();c.ellipse(0,0,1,.14,0,0,7);c.strokeStyle='#ffdaff';c.lineWidth=.06;c.stroke();c.restore()
}
// Project the articulated spine and wing joints onto the aquarium camera.
function swim(name,x,y,w,t,roll=0,flip=1){
 const img=fauna[name];if(!img.naturalWidth)return;
 const h=w*img.naturalHeight/img.naturalWidth,ray=name==='manta',fish=name==='wrasse',whale=name==='whale';
 c.save();c.translate(x,y);c.rotate(roll);c.scale(flip,1);
 let n=34,angle=t*(whale?1.45:fish?4.7:2.1);
 let joint=u=>{
 let f=ray?Math.abs(2*u-1):fish?u:1-u;
 let e=Math.max(0,(f-.32)/.68)**2;
 let phase=angle-2*f,z=e*Math.cos(phase)*(whale?.012:.12);
 return [(u-.5)*w*(1+z*.35),h*e*Math.sin(phase)*(ray?.55:whale?.31:.083),h*(1+z)]
 };
 for(let i=0;i<n;i++){
 let [x0,y0,h0]=joint(i/n),[x1,y1,h1]=joint((i+1)/n);
 c.save();c.transform(1,(y1-y0)/(x1-x0),0,1,x0,y0);
 c.drawImage(img,i*img.width/n,0,img.width/n,img.height,0,-h0*.5,x1-x0+.4,h0);c.restore()
 }
 c.restore()
}
let previous=-1;
function gag(t,left,span){
 const u=t%24,hits=[4.4,5.55,6.7];
 if(u>12){previous=-1;return}
 const x=left+span*.235,y=134,k=Math.min(1,span/320);
 const count=hits.filter(h=>u>=h).length;
 if(previous>=0&&hits.some(h=>previous<h&&u>=h))knock(count);
 previous=u;
 const p=u-(hits[count-1]??-10);
 const ease=v=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,v)));
 const depth=10*(count-(count?1-ease(p/.085):0));
 const top=-36+depth;
 const lift=Math.min(count?ease((p-.085)/.42):1,count<3?ease((hits[count]-u)/.34):1);
 c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha=Math.min(1,u,12-u);
 if(fauna.oak.naturalWidth)c.drawImage(fauna.oak,-36,-4,72,17);
 c.fillStyle='#160b04bc';c.beginPath();c.ellipse(0,0,6,1.3,0,0,7);c.fill();
 c.save();c.beginPath();c.rect(-12,-44,24,44.5);c.clip();
 if(fauna.nail.naturalWidth)c.drawImage(fauna.nail,-9,top,18,49.4);
 c.restore();
 const px=-59-Math.max(0,3.8-u)*48+Math.max(0,u-7.45)*76;
 const py=top-13-(59+depth+Math.sin(t*2)*3)*lift;
 swim('hammer',px,py,128,t,.13-.22*lift);
 if(p<.44){
 c.globalAlpha=1-p/.44;glow(0,top,12,'#ffc73c9c');
 for(let i=0;i<7;i++){let a=i*2.4,r=10+p*51;rect(Math.cos(a)*r,top+Math.sin(a)*r,2,2,'#ffdf67')}
 c.fillStyle='#ffe786';c.font='italic 900 12px Arial';c.fillText(['TOC !','TAP!','¡TOC!','咚！'][locale]||'TOC !',11,top-5-p*22)
 }
 c.restore()
}
function marine(t){
 const span=550*W/bw,left=(550-span)/2,k=Math.min(1,span/400),s=playing?t-seaStart:t+14;
 let slot=Math.floor(s/32)*4+(s%32>=24?3:s%32>=14?2:s%32>=1.2?1:0);
 if(playing&&slot!==lastCue){
 lastCue=slot;
 if(slot%4===1)fx('whale',.46,.98,-.28);
 if(slot%4===2)fx('dolphin',.37,1,.38);
 if(slot%4===3)fx('dolphin',.26,.83,-.44)
 }
 swim('whale',left+((t*.023+.47)%1)*(span+230*k)-115*k,54+5*Math.sin(t*.51),203*k,t,-.08);
 swim('manta',left+span+78*k-((t*.036+.28)%1)*(span+156*k),100+17*Math.sin(t*.58),121*k,t,.08*Math.sin(t));
 for(let j=0;j<4;j++)jelly(left+span*[.09,.19,.82,.92][j]+7*Math.sin(t*.5+j),147-(t*4+j*43)%137,(6+j%2*4)*k,t+j*2);
 for(let i=0;i<4;i++){
 let xx=left+span+38*k-((t*(.043+i*.009)+i*.24+.1)%1)*(span+76*k);
 swim('wrasse',xx,117+i*10+6*Math.sin(t+i),k*(38+i*6),t+i,.06*Math.sin(t*2+i))
 }
 if(!still.matches)gag(s,left,span)
}
