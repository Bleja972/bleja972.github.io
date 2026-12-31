(()=>{'use strict';
const $=x=>document.getElementById(x), rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
let i=0;
const names={mn1:'MN1 • Contar cristales',mn2:'MN2 • Comparar',mn3:'MN3 • Ordenar',mn4:'MN4 • Leer y escribir',mn5:'MN5 • Dictado',mn6:'MN6 • Contar a saltos',mn7:'MN7 • Componer y descomponer',mn8:'MN8 • Pares e impares',mn9:'MN9 • Series numéricas'};
function fr(n){
 const L=document.documentElement.lang;
 if(L==='zh'){
  if(n===10000)return '一万';
  const a='零一二三四五六七八九';let out='',zero=false;
  for(let i=3;i>=0;i--){let d=Math.floor(n/10**i)%10;if(!d){if(out)zero=true;continue}
  if(zero)out+='零';zero=false;
  if(!(i===1&&d===1&&!out))out+=a[d];out+=['','十','百','千'][i]}
  return out||'零'
 }
 let r=n%1000,m=Math.floor(n/1000),h=Math.floor(n/100),u=n%100,t=Math.floor(n/10),d=n%10;
 if(L==='es'){
  if(m)return (m===1?'':fr(m)+' ')+'mil'+(r?' '+fr(r):'');
  if(n===100)return 'cien';
  if(h)return ['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'][h]+(u?' '+fr(u):'');
  if(n<30)return 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ')[n];
  return ['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'][t]+(d?' y '+fr(d):'')
 }
 if(m)return fr(m)+' thousand'+(r?(r<100?' and ':' ')+fr(r):'');
 if(h)return fr(h)+' hundred'+(u?' and '+fr(u):'');
 if(n<20)return 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')[n];
 return ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'][t]+(d?'-'+fr(d):'')
}
let audioCtx, muted = false;
function audioStart(){if(muted)return null;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}catch{return null}}

let noiseBuffer,master,echo,tones=0;
function sound(kind){
 let a=audioStart();if(!a)return;let t=a.currentTime;
 if(!master){
 master=a.createDynamicsCompressor();master.connect(a.destination);
 noiseBuffer=a.createBuffer(1,a.sampleRate*2,a.sampleRate);let v=noiseBuffer.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
 echo=a.createConvolver();let ir=a.createBuffer(2,Math.floor(a.sampleRate*.52),a.sampleRate);
 for(let c=0;c<2;c++){let d=ir.getChannelData(c);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*(1-j/d.length)**4}
 echo.buffer=ir;let wet=a.createGain();wet.gain.value=.14;echo.connect(wet).connect(master)
 }
 const layer=(start,end,duration,volume,delay=0,type='noise')=>{
 let source,filter,freq,g=a.createGain(),at=t+delay;
 if(type==='noise'){source=a.createBufferSource();source.buffer=noiseBuffer;filter=a.createBiquadFilter();filter.type='bandpass';filter.Q.value=.75;source.connect(filter).connect(g);freq=filter.frequency}
 else{source=a.createOscillator();source.type=type;source.connect(g);freq=source.frequency}
 freq.setValueAtTime(start,at);freq.exponentialRampToValueAtTime(end,at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+Math.min(duration*.12,.085));g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 g.connect(master);g.connect(echo);source.start(at);source.stop(at+duration+.01)
 };
 let f=.93+Math.random()*.14;
 if(kind==='launch'){
 layer(1200,85,1.45,.64);layer(75,380,1.2,.65,.1);layer(48,130,1.1,.17,.08,'triangle');layer(340,1280,.86,.055,.17,'sine');layer(2400,290,.57,.26,.7);layer(180,45,.4,.32,.94);return}
 if(kind==='tap'){layer(2800*f,880,.067,.21);layer(340*f,125,.09,.08,0,'triangle');layer(4100,1300,.059,.13,.045);return}
 if(kind==='bad'){layer(800,160,.34,.15);layer(220*f,128,.32,.07,0,'triangle');layer(180,105,.26,.07,.17,'sine');return}
 if(kind==='hint'){layer(1600,3700,.17,.09);layer(420,820,.2,.05,0,'sine');return}
 let seq=kind==='end'?[1,1.25,1.5,2,2.5,3]:[[1,1.5,2],[1,1.25,1.5],[1.5,2,2.5]][tones++%3];
 seq.forEach((v,j)=>{let p=392*v,at=j*.105;layer(p,p,.69,.095,at,'sine');layer(p*2.71,p*2.7,.26,.017,at,'sine');layer(p*4,p*2,.048,.045,at)});
}
const canvas=$('stars'),ctx=canvas.getContext('2d');if(ctx&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){let stars=[],w=0,h=0;function resize(){w=canvas.width=window.innerWidth;h=canvas.height=window.innerHeight;stars=Array.from({length:Math.min(95,Math.max(25,Math.floor(w*h/11000)))},()=>({x:Math.random()*w,y:Math.random()*h,r:.4+Math.random()*1.25,s:.15+Math.random()*.45,p:Math.random()*6.28}))}window.addEventListener('resize',resize,{passive:true});resize();function draw(now){ctx.clearRect(0,0,w,h);stars.forEach(s=>{s.y+=s.s;if(s.y>h+3)s.y=-3;const alpha=.18+.35*(1+Math.sin(now*.001+s.p))/2;ctx.fillStyle=`rgba(118,232,255,${alpha})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});requestAnimationFrame(draw)}requestAnimationFrame(draw)} 

const reduced=matchMedia('(prefers-reduced-motion: reduce)'),buttons=Array.from(document.querySelectorAll('#bridge button')),traffic=$('traffic'),pilot=$('pilot');
let travelling=false,worldIndex=0,departure=null,lastFrame=-100,texture;
const atlas=new Image(),size=176,r=size/2,TAU=Math.PI*2;
const shades=['#36e9ff','#fd61c4','#ffcb4b','#70f59b','#ac93ff','#ff8758','#f2ef57','#59abff','#4afad8','#ffcb53'];
buttons.forEach((b,j)=>b.style.setProperty('--glow',shades[j]));
const worlds=buttons.slice(0,9).map((b,j)=>{
 const ring=j===5,cv=b.querySelector('canvas'),w=cv.width=ring?360:size;cv.height=size;
 const ctx=cv.getContext('2d'),out=ctx.createImageData(w,size),p=[],tilt=[.05,.08,.41,.42,.06,.37,1.42,.51,-.25][j];
 for(let y=0;y<size;y++)for(let x=0;x<w;x++){
 let X=(x+.5-w/2)/(ring?73:87),Y=(y+.5-r)/(ring?73:87),u=X*Math.cos(tilt)-Y*Math.sin(tilt),v=X*Math.sin(tilt)+Y*Math.cos(tilt),z2=1-X*X-Y*Y,k=(y*w+x)*4;
 if(ring){let d=Math.hypot(u,v/.28);if(d>1.18&&d<2.32&&(v>0||z2<0)){
 let l=(.75+.12*Math.sin(144*d)+.08*Math.sin(36*d))*(d>1.93&&d<2.01?.15:1)*(d<1.38?.5:1);
 out.data.set([244*l,215*l,177*l,232],k);continue}}
 if(z2<0)continue;
 let z=Math.sqrt(z2),light=.14+.9*Math.pow(Math.max(0,-.55*X-.48*Y+.68*z),.67);
 p.push(k,Math.floor((.5+Math.atan2(u,z)/TAU)*500),Math.floor((.5+Math.asin(Math.max(-1,Math.min(1,v)))/Math.PI)*316)*1536,light,Math.pow(1-z,3)*35)
 }
 let positions=new Float32Array(p),base=(j%3)*512+6+1536*(12+Math.round(Math.floor(j/3)*1024/3));
 return {cv,paint(t){let offset=Math.floor(t*[.013,-.009,.021,.016,.027,.02,-.018,.025,.014][j]),a=out.data;
 for(let h=0;h<positions.length;h+=5){let k=positions[h],f=(base+positions[h+2]+((positions[h+1]-offset)%500+500)%500)*4,L=positions[h+3],edge=positions[h+4];a[k]=texture[f]*L+edge*.65;a[k+1]=texture[f+1]*L+edge*.85;a[k+2]=texture[f+2]*L+edge;a[k+3]=255}
 ctx.putImageData(out,0,0)}}
});
atlas.onload=()=>{let img=document.createElement('canvas');img.width=1536;img.height=1024;let c=img.getContext('2d');c.drawImage(atlas,0,0);texture=c.getImageData(0,0,1536,1024).data;worlds.forEach(w=>w.paint(0))};atlas.crossOrigin='anonymous';atlas.src='https://bleja972-github-io.pages.dev/assets/espace-ce2/mondes.webp';
const fleet=[1,2,3,4,5,3].map((id,j)=>{
 let el=document.createElement('i');traffic.append(el);el.style.backgroundPosition=(id%2*100)+'% '+(Math.floor(id/2)*50)+'%';
 return {el,j,period:[31000,41000,15000,23000,19000,28000][j],phase:[.12,.06,.65,.3,.85,.18][j]}});
function place(el,x,y,angle,scale=1){el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+angle+'rad) scale('+scale+')'}
function homePoint(){return [Math.max(40,innerWidth*.068),innerWidth<850?90:Math.max(110,innerHeight*.23)]}
function travel(b){
 if(travelling)return;let key=b.dataset.s;
 if(reduced.matches){launch(key);return}
 let goal=(b.querySelector('canvas')||b).getBoundingClientRect(),box=$('menu').getBoundingClientRect(),origin=pilot.getBoundingClientRect();
 departure={key,start:performance.now(),x:origin.left+origin.width/2-box.left,y:origin.top+origin.height/2-box.top,tx:goal.left+goal.width/2-box.left,ty:goal.top+goal.height/2-box.top};
 travelling=true;pilot.classList.add('flying');sound('launch')
}
function tick(t){
 requestAnimationFrame(tick);
 if(document.hidden)return;
 let home=!$('menu').hidden;
 if(home&&travelling){
 let {key,start,x,y,tx,ty}=departure,f=Math.min(1,(t-start)/1250),s=f*f*(3-2*f),arc=Math.min(100,ty*.36);
 place(pilot,x+(tx-x)*s,y+(ty-y)*s-arc*Math.sin(Math.PI*s),Math.atan2(ty-y-arc*Math.PI*Math.cos(Math.PI*s),tx-x),1-.76*s);
 if(f===1){travelling=false;pilot.classList.remove('flying');launch(key);return}
 }
 if(t-lastFrame<46)return;lastFrame=t;
 if(texture){if(home){if(!reduced.matches)worlds.forEach(w=>w.paint(t))}
 else{let badge=$('world').querySelector('canvas');if(badge){let w=worlds[worldIndex];if(!reduced.matches)w.paint(t);badge.getContext('2d').drawImage(w.cv,0,0)}}}
 if(home&&!travelling){let [x,y]=homePoint();place(pilot,x,y+(reduced.matches?0:Math.sin(t/1100)*6),-.15)}
 let W=innerWidth,H=innerHeight;
 for(let {el,j,period,phase} of fleet){
 let a=((reduced.matches?0:t/period)+phase)%1,ship=j<2,width=ship?Math.min(200,W*.15):Math.min(90,W*(.032+j*.006)),rev=j%2;
 el.style.width=width+'px';el.style.height=width*2/3+'px';
 let x=(rev?1-a:a)*(W+width*2)-width,y=H*([.79,.25,.12,.65,.58,.9][j]+(a-.5)*[.19,-.27,.33,-.52,.62,-.48][j]);
 if(!home)y=j%2?H*.92:H*.09;
 place(el,x,y,ship?(rev?Math.PI+.12:.12):a*TAU*(j-1));el.style.opacity='1'
 }
}
requestAnimationFrame(tick);

const planets=['Mercurio','Venus','Tierra','Marte','Júpiter','Saturno','Urano','Neptuno','Plutón'];
const q=s=>[...$('exercise').querySelectorAll(s)],mix=a=>{a=[...a];for(let j=a.length-1;j;j--){let k=rnd(0,j);[a[j],a[k]]=[a[k],a[j]]}return a};
const list=(n,f)=>Array.from({length:n},(_,j)=>f(j)),pick=a=>a[rnd(0,a.length-1)],digits=n=>[Math.floor(n/1000),Math.floor(n/100)%10,Math.floor(n/10)%10,n%10];
const labels=['unidades de millar','centenas','decenas','unidades'];
const grid=n=>n===10000?'10 × 1000':digits(n).map((v,j)=>v+' × '+[1000,100,10,1][j]).join(' + ');
let tasks,history,attempt,helped,closed,active,original;
function stop(){window.speechSynthesis?.cancel()}
$('sound').onclick=()=>{muted=!muted;if(master)muted?master.disconnect():master.connect(audioCtx.destination);$('sound').textContent=muted?'♫ Sin sonido':'♫ Con sonido';$('sound').setAttribute('aria-pressed',String(!muted));sound('tap')};
function menu(){stop();$('menu').prepend(traffic);$('flight').hidden=true;$('menu').hidden=false;document.querySelector('[data-s="'+original+'"]')?.focus({preventScroll:true});window.scrollTo(0,0)}
$('back').onclick=menu;
function launch(key){
original=key;let n=Number(key.slice(2)),len=n===7?18:8;
let seeds=mix([rnd(1001,1099),rnd(2,9)*1000,rnd(2,9)*1000+rnd(1,9),rnd(110,999)*10,rnd(2001,4999),rnd(5001,7999),rnd(9001,9999),10000]);
tasks=key==='eval'?mix(list(9,j=>({n:j+1,k:j===6?rnd(0,17):rnd(0,7),value:seeds[j%8]}))):list(len,k=>({n,k,value:seeds[k%8]}));
begin(tasks)}
function begin(a){document.body.insertBefore(traffic,document.querySelector('.wrap'));tasks=a;i=0;history=[];$('menu').hidden=true;$('flight').hidden=false;sound('tap');render()}
buttons.forEach(b=>b.onclick=()=>travel(b));
const input=(j=0,label='Tu respuesta')=>'<input type="text" inputmode="numeric" autocomplete="off" maxlength="5" aria-label="'+label+'" placeholder="?" data-index="'+j+'">';
const big=t=>'<div class="big'+(typeof t==='number'?' rock':'')+'">'+t+'</div>';
function numeric(t,h,answers,hint,why){
return {t,h:h+(answers.length===1?input():''),hint,why,solution:answers.join(' · '),read(){
let a=q('input');if(a.some(e=>!/^\d+$/.test(e.value.trim())))return null;
let ok=true;a.forEach((e,j)=>{let hit=+e.value===answers[j];e.classList.toggle('exact',hit);e.classList.toggle('miss',!hit);ok=ok&&hit});return ok}}}
function choose(t,h,choices,correct,hint,why){
let value;return {t,h:h+'<div class="pick">'+choices.map((x,j)=>'<button class="'+(typeof x==='number'?'rock':'words')+'" data-pick="'+j+'" aria-pressed="false">'+x+'</button>').join('')+'</div>',hint,why,solution:correct,setup(){value=undefined;q('[data-pick]').forEach((b,j)=>b.onclick=()=>{value=choices[j];q('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sound('tap')})},read:()=>value===undefined?null:value===correct}}
function crystal(j){
 const cols=j===0?10:1,rows=j===2?1:10,w=cols*14,h=rows*14;
 const cells=list(rows,y=>list(cols,x=>'<g transform="translate('+14*x+' '+14*y+')"><path d="M1 3L3 1H12L13 2V11L11 13H2L1 12Z" fill="currentColor"/><path d="M2 10V3L4 2H12L10 4H4Z" fill="#efffff" opacity=".8"/><path d="M2 12H11L12 11V4L9 9Z" fill="#051d34" opacity=".5"/><path d="M5 6H9V8H5Z" fill="white" opacity=".6"/></g>').join('')).join('');
 return '<svg aria-hidden="true" viewBox="0 0 '+(w+5)+' '+(h+5)+'"><path d="M0 5L5 0H'+(w+5)+'L'+w+' 5Z" fill="currentColor"/><path d="M'+w+' 5L'+(w+5)+' 0V'+h+'L'+w+' '+(h+5)+'Z" fill="currentColor" opacity=".56"/><g transform="translate(0 5)"><rect width="'+w+'" height="'+h+'" fill="#071325"/>'+cells+'</g></svg>'
}
function exercise({n,k,value:v}){
if(n===1){
let num=pick([rnd(1,6)*100+rnd(1,9),rnd(11,69)*10,rnd(121,699),rnd(301,799)]);
let m=rnd(1,9),total=m*1000+num,parts=digits(num).slice(1),blocks=mix(parts.flatMap((count,j)=>list(count,()=>'<button class="block t'+j+'" aria-label="'+['Placa de 100','Barra de 10','Cubo de una unidad'][j]+'" aria-pressed="false">'+crystal(j)+'</button>')));
let x=numeric('Suma los cristales a '+(m*1000)+'. ¿Cuánto obtienes?', '<div class="material">'+blocks.join('')+'</div><p>Toca las piezas que ya has contado.</p>',[total],'Una placa vale 100, una barra vale 10 y un cubo vale 1.',grid(total)+' = '+total);
x.setup=()=>q('.block').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));sound('tap')});return x
}
if(n===2){
let a=rnd(1000,9999),j=k%4,d=digits(a),e=[...d];e[j]=d[j]===9?8:d[j]+1;
if(j<3)e[3]=9-d[3];let b=+e.join(''),correct=Math.max(a,b);
return choose('Elige el número mayor.','',mix([a,b]),correct,'Compara de izquierda a derecha hasta encontrar la primera cifra distinta.','Compara las '+labels[j]+', '+Math.max(d[j],e[j])+' es mayor que '+Math.min(d[j],e[j])+'. Por tanto, '+correct+' > '+Math.min(a,b)+'.')
}
if(n===3){
let asc=k%2===0,base=rnd(10,99)*100,nums=mix([base+9,base+90,base+19,base+91,base+100]),target=[...nums].sort((a,b)=>asc?a-b:b-a),order=[];
return {t:'Ordena de '+(asc?'menor a mayor.':'mayor a menor.'),h:'<div class="pick">'+nums.map(x=>'<button class="rock" data-num="'+x+'">'+x+'</button>').join('')+'</div><div id="docks"></div><button id="undo">Deshacer la última elección</button>',setup(){order.length=0;let draw=()=>{$('docks').innerHTML=target.map((_,j)=>'<b>'+ (order[j]??'·')+'</b>').join(asc?' ‹ ':' › ');q('[data-num]').forEach(b=>b.disabled=order.includes(+b.dataset.num))};q('[data-num]').forEach(b=>b.onclick=()=>{order.push(+b.dataset.num);draw();sound('tap')});$('undo').onclick=()=>{order.pop();draw()};draw()},read:()=>order.length<5?null:order.join()===target.join(),hint:'Empieza por '+target[0]+'. Compara las cifras de izquierda a derecha.',solution:target.join(asc?' < ':' > '),why:'Si coinciden los millares y las centenas, compara las decenas y luego las unidades.'}
}
if(n===4){
if(k%2===0)return numeric('Escribe este número con cifras.',big(fr(v)),[v],'Identifica los millares y las centenas. Escribe 0 en cada posición vacía.',grid(v));
let others=[v===10000?1000:v+1,v-10];return choose('Elige cómo se escribe este número.',big(v),mix([v,...others].map(fr)),fr(v),grid(v),v+' se escribe '+fr(v)+'.')
}
if(n===5){
let x=numeric('Escribe el número que escuchas.','<div class="pick"><button id="say">▶ Escuchar</button><button id="slow">Escuchar despacio</button></div><p id="radio"></p>',[v],'Escucha despacio. Escribe un cero en cada posición vacía.',fr(v)+' = '+v);
x.setup=()=>{let fallback=()=>{if($('radio'))$('radio').textContent='Versión escrita · '+fr(v)};
function say(rate){stop();if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();let u=new SpeechSynthesisUtterance(fr(v).replaceAll('-',' '));u.lang='es-ES';u.rate=rate;u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)&&active===x)fallback()};speechSynthesis.speak(u)}
$('say').onclick=()=>say(.9);$('slow').onclick=()=>say(.58);say(.9)};return x
}

if(n===6||n===9){
let step=(n===6?[1,10,100,1000,1,10,100,1000]:[2,5,25,50,5,25,50,100])[k%8],dir=k<4?1:-1,start=rnd(1000,10000-step*7),vals=list(8,j=>start+(dir===1?j:7-j)*step),holes=n===6?[2,3,5,6]:[2,4,5,7];
let op=(dir>0?'Suma ':'Resta ')+step,seq='<div class="track">'+vals.map((a,j)=>holes.includes(j)?input(j,'Casilla '+(j+1)):'<b>'+a+'</b>').join('')+'</div>';
return numeric(n===6?'Observa los números y completa las casillas.':'Descubre la regla y completa la serie.',seq,holes.map(j=>vals[j]),'Compara los dos primeros números. ¿Cuál es la diferencia? ¿La serie sube o baja?',op+' en cada paso. '+vals.join(' → '))
}
if(n===7){
if(k<8){
let a=rnd(1000,9999),parts=digits(a).map((d,j)=>d*[1000,100,10,1][j]);
return numeric('Descompón el número en una suma.',big(a)+'<div class="columns">'+labels.map((l,j)=>'<label>'+input(j,l)+'</label>').join(' + ')+'</div>',parts,'Escribe el valor de cada cifra. Ejemplo: 4352 = 4000 + 300 + 50 + 2.',a+' = '+parts.join(' + '))
}
let m=rnd(1,9),h=rnd(1,6),d=k%2?rnd(11,29):rnd(2,9),u=rnd(2,9),a=m*1000+h*100+d*10+u;
return numeric('¿Qué número se forma?',big([m,h,d,u].map((v,j)=>v+' '+(v===1?['unidad de millar','centena','decena','unidad'][j]:labels[j])).join(' · ')),[a],'10 decenas forman 1 centena. Agrupa las decenas de 10 en 10.',m*1000+' + '+h*100+' + '+d*10+' + '+u+' = '+a)
}
let a=rnd(1000,10000),last=a%10;
let x=choose('¿Es par o impar?',big(a)+'<div id="pairs"></div>',['Par','Impar'],last%2?'Impar':'Par','Mira la última cifra y agrupa las unidades de dos en dos.',last+(last===1?' unidad':' unidades')+' : '+(last%2?'sobra una unidad.':'no sobra ninguna unidad.'));
x.show=()=>{$('pairs').innerHTML=last?list(Math.ceil(last/2),j=>'<b>'+(2*j+1<last?'● ●':'●')+'</b>').join(''):'0 unidades'};return x
}
const notice=(msg,cls='')=>{$('notice').className=cls;$('notice').textContent=msg};
const pad=document.createElement('div');
pad.id='pave';pad.hidden=true;pad.setAttribute('role','group');pad.setAttribute('aria-label','Teclado numérico');
$('notice').before(pad);
let current;
function selectBox(box){
 current=box;
 q('input').forEach(x=>x.classList.toggle('selected',x===box));
}
function keypad(){
 const boxes=q('input');
 pad.hidden=!boxes.length;
 boxes.forEach(box=>{
  box.inputMode='none';
  box.addEventListener('focus',()=>selectBox(box));
  box.addEventListener('click',()=>selectBox(box));
 });
 selectBox(boxes[0]);
 pad.lastElementChild.hidden=boxes.length<2;
}
for(const [i,key] of [...'12345⌫67890➜'].entries()){
 const b=document.createElement('button');b.type='button';b.textContent=key;
 b.style.setProperty('--tilt',((i*7)%13-6)+'deg');
 if(key==='⌫'||key==='➜'){
  b.title=key==='⌫'?'Borrar la última cifra':'Casilla siguiente';
  b.setAttribute('aria-label',b.title);
 }
 b.onmousedown=e=>e.preventDefault();
 b.onclick=()=>{
  if(!current||closed||pad.hidden)return;
  sound('tap');
  if(key==='➜'){
   let boxes=q('input');
   selectBox(boxes[(boxes.indexOf(current)+1)%boxes.length]);
  }else{
   if(key==='⌫')current.value=current.value.slice(0,-1);
   else if(current.value.length<current.maxLength)current.value+=key;
   current.dispatchEvent(new Event('input',{bubbles:true}));
  }
  current.focus({preventScroll:true});current.setSelectionRange(current.value.length,current.value.length);
 };
 pad.append(b);
}

function render(){
stop();$('world').classList.remove('returning');let data=tasks[i],n=data.n;active=data.x||exercise(data);data.x=active;attempt=0;helped=false;closed=false;
$('station').textContent=names['mn'+n].slice(6);$('world').style.setProperty('--pos', [24,50,76][(n-1)%3]+'% '+[13,43,73][Math.floor((n-1)/3)]+'%');
$('world').textContent=planets[n-1];worldIndex=n-1;let badge=document.createElement('canvas');badge.width=worlds[worldIndex].cv.width;badge.height=size;badge.setAttribute('aria-hidden','true');$('world').prepend(badge);$('counter').textContent='Ejercicio '+(i+1)+' de '+tasks.length;
$('score').textContent='Aciertos · '+history.filter(h=>h.ok).length;
$('route').innerHTML=tasks.map((_,j)=>'<i class="'+(j<i?(history[j].ok?history[j].help?'aided':'won':'lost'):j===i?'now':'')+'"></i>').join('');
$('task').textContent=active.t;$('exercise').innerHTML=active.h;$('exercise').inert=false;
$('controls').hidden=false;$('verify').hidden=$('hint').hidden=false;$('next').hidden=true;$('verify').textContent='Comprobar';
notice('');active.setup?.();q('input').forEach(e=>{e.oninput=()=>{e.value=e.value.replace(/\D/g,'');e.classList.remove('exact','miss')};e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();let next=q('input').find(x=>!x.value);if(next)next.focus();else $('verify').click()}}});
keypad();$('task').focus({preventScroll:true});window.scrollTo(0,0)
}
$('hint').onclick=()=>{sound('hint');helped=true;active.show?.();notice(active.hint,'clue')};
$('verify').onclick=()=>{
if(closed)return;let ok=active.read();if(ok===null){notice('Completa tu respuesta antes de comprobar.','clue');return}
if(!ok&&attempt++===0){helped=true;sound('bad');active.show?.();notice('Inténtalo de nuevo. '+active.hint,'clue');$('verify').textContent='Volver a comprobar';return}
closed=true;pad.hidden=true;selectBox(null);stop();history.push({ok,help:helped,data:tasks[i]});$('exercise').inert=true;
$('score').textContent='Aciertos · '+history.filter(h=>h.ok).length;
$('route').children[i].className=ok?(helped?'aided':'won'):'lost';
active.show?.();notice((ok?'¡Muy bien! ':'Respuesta correcta: '+active.solution+'. ')+active.why,ok?'success':'review');
sound(ok?'good':'bad');$('verify').hidden=$('hint').hidden=true;$('next').hidden=false;$('next').textContent=i+1===tasks.length?'Resultados':'Siguiente →';$('next').focus({preventScroll:true})
};
$('next').onclick=()=>{if(++i<tasks.length)return render();sound('end');$('exercise').inert=false;$('controls').hidden=true;notice('');
let alone=history.filter(h=>h.ok&&!h.help).length,assisted=history.filter(h=>h.ok&&h.help).length,missed=history.length-alone-assisted;
$('task').textContent='Resultados de la misión';$('counter').textContent='Recorrido terminado';$('world').classList.add('returning');$('world').textContent='Regreso a la Tierra';
$('exercise').innerHTML='<div class="report">'+[alone,assisted,missed].map((v,j)=>'<div><strong>'+v+'</strong>'+['Sin ayuda','Con ayuda','Para repasar'][j]+'</div>').join('')+'</div><div class="log">'+history.map((h,j)=>'<p><span>'+(j+1)+' · '+names['mn'+h.data.n].slice(6)+'</span><b>'+(h.ok?h.help?'Con ayuda':'Sin ayuda':'Para repasar')+'</b></p>').join('')+'</div><div class="pick">'+(assisted+missed?'<button id="review">Repetir los ejercicios difíciles</button>':'')+'<button id="again">Nueva serie</button></div>';
$('again').onclick=()=>launch(original);if($('review'))$('review').onclick=()=>begin(history.filter(h=>h.help||!h.ok).map(h=>h.data));window.scrollTo(0,0)
}
})();