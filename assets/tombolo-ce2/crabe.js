import * as T from './three.module.min.js';
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.55,3.55,2.15,-2.15,.1,65);
camera.position.set(0,2.7,16);camera.lookAt(0,0,0);
const hd=document.getElementById('scenery')?.dataset.hd;
const ratio=hd?Math.min(2,Math.max(1,Math.ceil(innerWidth*devicePixelRatio/900)/2)):1;
const cw=480*ratio,ch=290*ratio;
const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setSize(cw,ch,false)}catch{}
const dome=new T.HemisphereLight(0xfffaff,0xffc483,1.68),sun=new T.DirectionalLight(0xfff3d9,2.54),rim=new T.DirectionalLight(0xffedbf,2);
sun.position.set(-5,7,4);rim.position.set(3,3,-4);scene.add(dome,sun,rim);
const shell=new T.SphereGeometry(1,28,18),materials={},parts=[];
function group(parent,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
function ball(parent,color,x,y,z,a,b,d){
 let mat=materials[color]??=new T.MeshPhongMaterial({color,specular:0x735443,shininess:37});
 let m=new T.Mesh(shell,mat);m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);parts.push(m);return m
}
const base=group(scene),body=group(base),red=0xe74710,coral=0xf96517,dark=0x9a280d,light=0xff9920,cream=0xffcf65,white=0xfffcef,black=0x26172a,legs=[],arms=[],eyes=[];
ball(body,red,0,0,0,1.56,.94,1.05);ball(body,coral,0,.19,.04,1.52,.83,1.05);
ball(body,light,0,-.22,.55,1.21,.66,.57);
ball(body,cream,0,-.43,.68,.9,.42,.49);
for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 let hip=group(base,s*(1.35-j*.19),-.35,-.85+j*.53),l=group(hip);
 hip.rotation.y=s*(.38-j*.43);legs.push({hip,l,j,s});
 ball(l,dark,s*.3,0,0,.45,.185,.16);
 ball(l,coral,s*.81,.095,0,.55,.16,.17).rotation.z=s*.27;
 let knee=group(l,1.24*s,.19,0);ball(knee,red,0,0,0,.2,.17,.18);
 ball(knee,coral,s*.29,-.34,0,.18,.53,.15).rotation.z=s*.64;
 ball(knee,dark,s*.6,-.91,0,.102,.41,.109).rotation.z=s*.21
 }
 let arm=group(body,s*1.14,-.09,.49);arms.push({arm,s});
 ball(arm,dark,s*.35,.02,0,.55,.18,.19);
 ball(arm,red,s*.63,.21,0,.22,.46,.22).rotation.z=-s*.62;
 let palm=group(arm,.92*s,.60,.05);
 ball(palm,red,0,0,0,.57,.55,.51);
 let finger=group(palm,-.25*s,.17,0);
 ball(finger,coral,0,.23,0,.235,.45,.29).rotation.z=s*.31;
 ball(finger,light,-.10*s,.53,0,.14,.23,.17).rotation.z=s*.18;
 ball(palm,coral,.3*s,.28,0,.315,.68,.37).rotation.z=-s*.23;
 ball(palm,coral,.31*s,.81,0,.21,.38,.24).rotation.z=s*.42;
 ball(palm,light,.17*s,1.07,0,.12,.19,.145).rotation.z=s*.64;
 arms.at(-1).finger=finger;
 let eye=group(body,s*.55,.95,.56);eyes.push(eye);
 ball(eye,red,0,-.2,0,.31,.52,.33);ball(eye,dark,0,.03,.02,.43,.49,.43);
 ball(eye,white,0,.07,.07,.405,.46,.43);ball(eye,black,-s*.052,.06,.36,.273,.342,.21);
 ball(eye,0xffffff,-s*.052-.081,.205,.543,.081,.093,.047);
 ball(eye,white,-s*.052+.065,.005,.562,.037,.039,.036);
 for(let i=0;i<3;i++)ball(body,cream,s*(.84+.13*i),.32-i*.064,.90-i*.09,.054,.047,.045);
 ball(body,0xf57442,.75*s,-.053,1,.21,.105,.055);
}
for(let j=-10;j<=10;j++){let x=j*.039;ball(body,black,x,-.32+1.04*x*x,1.157-.12*x*x,.047,.044,.042)}
const fallback=document.createElement('canvas');fallback.width=cw;fallback.height=ch;
function software(){
 let c=fallback.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,480,290);scene.updateMatrixWorld();camera.updateMatrixWorld();
 let items=parts.map(m=>{let e=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld).elements;
 let a=e[0]**2+e[4]**2+e[8]**2,b=e[1]**2+e[5]**2+e[9]**2,d=e[0]*e[1]+e[4]*e[5]+e[8]*e[9],v=Math.hypot(a-b,2*d);
 return {m,z:e[14]+Math.hypot(e[2],e[6],e[10])*.73,x:240+67*e[12],y:145-67*e[13],r:67*Math.sqrt((a+b+v)/2),s:67*Math.sqrt((a+b-v)/2),ang:-.5*Math.atan2(2*d,a-b)}}).sort((a,b)=>a.z-b.z);
 for(let {m,x,y,r,s,ang} of items){let col=m.material.color;c.save();c.translate(x,y);let grad=c.createRadialGradient(-r*.31,-s*.38,.01,0,0,r*1.09);grad.addColorStop(0,col.clone().lerp(new T.Color(0xffffff),.11).getStyle());grad.addColorStop(.4,col.getStyle());grad.addColorStop(1,col.clone().multiplyScalar(.31).getStyle());c.fillStyle=grad;c.beginPath();c.ellipse(0,0,r,s,ang,0,7);c.fill();c.restore()}return fallback
}
function pose(t,party,step){
 let beat=Math.sin(t*9),jump=party?Math.max(0,beat)*.48:0;
 base.position.set(party?.31*Math.sin(t*5):0,-.29+jump,0);
 body.rotation.set(.02,Math.sin(t*2)*(party?.41:.10),party?.19*Math.sin(t*5):.032*Math.sin(t*2));
 body.position.y=.044*Math.sin(t*3);
 for(let {s,j,l} of legs)l.rotation.z=s*((party?.26:step?.23:.024)*Math.sin(t*(party?14:step?21:3)+j*2+s));
 for(let {s,arm,finger} of arms){arm.rotation.z=s*(-.25+(party?.48*Math.sin(t*9+s):.115*Math.sin(t*3+s)));finger.rotation.z=s*(party?.45:.23)*Math.sin(t*(party?15:3))}
 for(let eye of eyes)eye.scale.y=1-.81*Math.pow(Math.max(0,Math.sin(t*1.61)),110);
 if(renderer){renderer.render(scene,camera);return canvas}return software()
}
let last=0,start=0,dancing=false;
const snapshots=Array.from({length:4},()=>{let a=document.createElement('canvas');a.width=cw;a.height=ch;return a});
function draw(t){
 requestAnimationFrame(draw);let lane=document.getElementById('lane'),party=!!document.querySelector('.traveler'),calm=document.body.classList.contains('calm');
 if(document.hidden||t-last<(calm?180:party?45:90))return;last=t;
 let list=[...document.querySelectorAll('canvas.animal,.mascot')].filter(a=>a.offsetWidth);
 if(!list.length)return;
 if(party&&!dancing)start=t;dancing=party;
 let seconds=calm?0:t/1000;party=party&&!calm&&(t-start<6200);
 let phases=new Map();
 list.forEach((a,i)=>{
 let dance=party&&(a.parentElement.classList.contains('correct')||a.parentElement.classList.contains('traveler'));let phase=i%2,step=a.parentElement.classList.contains('walk')&&!calm&&!party;
 if(a.width!==cw){a.width=cw;a.height=ch}
 let c=a.getContext('2d');c.clearRect(0,0,cw,ch);c.save();c.scale(ratio,ratio);
 c.translate(240,253);c.scale(1,.125);let grad=c.createRadialGradient(0,0,0,0,0,194);grad.addColorStop(0,'#651d00aa');grad.addColorStop(1,'#651d0000');c.fillStyle=grad;c.fillRect(-195,-195,390,390);c.restore();
 let k=phase+(dance?2:0);if(!phases.has(k)){let pic=pose(seconds+phase*(dance?.32:.93),dance,step),copy=snapshots[k];copy.getContext('2d').clearRect(0,0,cw,ch);copy.getContext('2d').drawImage(pic,0,0);phases.set(k,copy)}
 c.drawImage(phases.get(k),0,0)
 })
}
requestAnimationFrame(draw);
