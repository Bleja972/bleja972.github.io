'use strict'
const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let sound=true,ctx,items,answers,at,deadline,ended,locked,delay,help=false,particles=[]
function tone(ok=false){
 if(!sound)return
 try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
 o.connect(v);v.connect(ctx.destination);o.frequency.value=ok?395:530;o.frequency.exponentialRampToValueAtTime(ok?1150:260,t+(ok?.25:.065))
 v.gain.setValueAtTime(.043,t);v.gain.exponentialRampToValueAtTime(.0001,t+(ok?.42:.09));o.start();o.stop(t+.45)}catch{}
}
const sky=$('sky'),g=sky.getContext('2d'),stars=Array.from({length:160},()=>[Math.random(),Math.random(),Math.random()*1.45,Math.random()*7])
function resize(){sky.width=innerWidth;sky.height=innerHeight}
resize();window.addEventListener('resize',resize)
function draw(t){
 g.clearRect(0,0,sky.width,sky.height)
 for(let [x,y,r,p] of stars){g.fillStyle='rgba(215,246,255,'+(.35+.3*Math.sin(p+t*.0015))+')';g.beginPath();g.arc(x*sky.width,(y*sky.height+t*.001*r)%sky.height,r,0,Math.PI*2);g.fill()}
 let phase=t%8000/1200
 if(phase<1){const x=sky.width*(.1+phase*.75),y=sky.height*(.03+.26*phase),c=g.createLinearGradient(x-105,y-36,x,y);c.addColorStop(0,'#ffd9a000');c.addColorStop(1,'#ffecbc');g.strokeStyle=c;g.beginPath();g.moveTo(x-105,y-36);g.lineTo(x,y);g.stroke()}
 for(const s of particles){const age=(t-s.t)/850;if(age<0||age>1)continue;g.globalAlpha=1-age;g.fillStyle=s.c;g.fillRect(s.x+s.dx*age,s.y+s.dy*age+110*age*age,4,3)}
 g.globalAlpha=1;if(!reduce)requestAnimationFrame(draw)
}
draw(0)
function burst(){if(reduce)return;const r=$('answer').getBoundingClientRect();particles=Array.from({length:55},()=>({x:r.x+r.width/2,y:r.y+r.height/2,t:performance.now(),dx:Math.random()*310-155,dy:Math.random()*300-210,c:Math.random()<.5?'#ffcd73':'#74efff'}))}
function shuffled(a){for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function start(){
 clearTimeout(delay);locked=false;ended=false;deadline=0;at=0;answers=Array(15).fill('');items=[]
 let pool=shuffled([1,2,3,4,5,6,7,8,9])
 const first=pool.findIndex(n=>n>=4&&n<=7);[pool[first],pool[0]]=[pool[0],pool[first]]
 for(let j=0;j<15;j++){
  const n=pool[j%9],rev=(pool.indexOf(n)%2===0)!==(j>=9),a=rev?n+1:n,b=rev?n:n+1
  items.push({n,a,b,text:a+' + '+b+' = _',answer:a+b})
 }
 $('end').hidden=true;$('flight').hidden=false;document.querySelector('footer').hidden=false
 $('time').textContent='◷　3:00';$('time').style.color='';render()
}
function fleet(){
 const {a,b,n}=items[at]
 $('fleet').style.setProperty('--n',n+1)
 $('fleet').innerHTML=[a,b].map((total,row)=>Array.from({length:total},(_,k)=>'<div class="sat '+(k===n?'extra':'')+'" style="--r:'+row+';--j:'+k+';grid-column:'+(k+1)+';grid-row:'+(row+1)+'"><span class="jewel"><img alt="" draggable="false" src="https://bleja972-github-io.pages.dev/assets/orbites-jumelles/'+(k===n?'soleil':'glace')+'.webp"></span></div>').join('')).join('')
 $('fleet').setAttribute('aria-label',a+' diamantes y luego '+b+' diamantes')
}
function rows(){
 const batch=Math.floor(at/5)
 $('series').textContent='Serie '+(batch+1)+' / 3'
 $('steps').textContent=['◆ ◇ ◇','◆ ◆ ◇','◆ ◆ ◆'][batch]
 $('rows').innerHTML=items.slice(batch*5,batch*5+5).map((q,j)=>{
 const k=batch*5+j,ok=answers[k]===String(q.answer)
 return '<button data-id="'+k+'" class="'+(k===at?'active':ok?'done':'')+'"><small>'+String(k+1).padStart(2,'0')+'</small><span>'+q.a+' + '+q.b+'</span><span>= '+(answers[k]||'…')+'</span></button>'
 }).join('')
 $('skip').textContent=batch===2?'Terminar →':'Siguiente serie →'
 $('status').textContent=deadline?answers.filter(Boolean).length+' / 15 respuestas　·　'+items.filter((q,j)=>String(q.answer)===answers[j]).length+' aciertos':'El tiempo empieza al escribir la primera cifra.'
}
function render(){
 locked=false;help=false
 $('scene').classList.remove('ok');$('hint').textContent='✧ Ver el doble'
 const q=items[at]
 $('count').textContent='Cálculo '+(at+1)+' / 15'
 $('sum').innerHTML=q.a+' <i>+</i> '+q.b+' <i>=</i> <span id="answer">'+(answers[at]||'?')+'</span>'
 $('tip').textContent='Calcula el doble y suma 1.'
 rows();fleet()
}
function hint(){
 if(ended||locked)return
 help=!help;const n=items[at].n
 document.querySelectorAll('#fleet .sat').forEach((el,k)=>el.classList.toggle('pair',help&&k<n))
 $('tip').innerHTML=help?'<strong>'+n+' + '+n+' <em>+ 1</em></strong>':'Calcula el doble y suma 1.'
 $('hint').textContent=help?'Ocultar ayuda':'✧ Ver el doble'
}
function enter(key){
 if(ended||locked)return
 if(key==='ok'){check();return}
 if(key==='erase'||key==='clear')answers[at]=key==='erase'?answers[at].slice(0,-1):''
 else{
  if(!deadline)deadline=Date.now()+180000
  const old=answers[at];answers[at]=(old==='1'&&items[at].answer>=10?old:'')+key
 }
 $('answer').textContent=answers[at]||'?';rows()
 if(answers[at]===String(items[at].answer))check()
 else {tone();if(answers[at]&&!String(items[at].answer).startsWith(answers[at]))$('tip').textContent='Inténtalo de nuevo. Fíjate en el doble.';else if(!help)$('tip').textContent='Calcula el doble y suma 1.';else{help=false;hint()}}
}
function check(){
 if(ended||locked)return
 if(!answers[at]){$('tip').textContent='Escribe el resultado.';return}
 if(answers[at]!==String(items[at].answer)){$('tip').textContent='Fíjate en las parejas y añade el diamante dorado.';answers[at]='';$('answer').textContent='?';rows();return}
 locked=true;const q=items[at];$('scene').classList.add('ok');$('tip').innerHTML='<strong>'+q.n+' + '+q.n+' <em>+ 1</em> = '+q.answer+'</strong>';tone(true);burst()
 delay=setTimeout(()=>{
  if(ended)return
  let next=-1
  for(let offset=1;offset<=15;offset++){const j=(at+offset)%15;if(answers[j]!==String(items[j].answer)){next=j;break}}
  if(next<0)finish(false);else{at=next;render()}
 },850)
}
function finish(timeout){
 clearTimeout(delay);ended=true;deadline=0;locked=false;$('flight').hidden=true;document.querySelector('footer').hidden=true;$('end').hidden=false
 const score=items.filter((q,j)=>String(q.answer)===answers[j]).length
 document.querySelector('#end h2').textContent=(timeout?'Se acabó el tiempo':score===15?'¡Misión cumplida!':'Resultados de la misión')+'　'+score+' / 15'
 document.querySelector('#end p').textContent=score===15?'¡Muy bien! Has resuelto los 15 casi dobles.':'Aquí tienes las soluciones. Usa los dobles para comprobar tus respuestas.'
 $('report').innerHTML=items.map((q,j)=>'<div>'+q.a+' + '+q.b+' = '+q.answer+(String(q.answer)===answers[j]?' ✓':'<small>Tu respuesta: '+(answers[j]||'—')+'<br>'+q.n+' + '+q.n+' + 1</small>')+'</div>').join('')
}
setInterval(()=>{if(!deadline||ended)return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('time').textContent='◷　'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s<=15)$('time').style.color='#ffa491';if(!s)finish(true)},200)
$('rows').onclick=e=>{const b=e.target.closest('button');if(!b||locked||ended)return;at=Number(b.dataset.id);render()}
$('skip').onclick=()=>{if(locked||ended)return;if(at>=10)finish(false);else{at=5*(Math.floor(at/5)+1);render()}}
$('hint').onclick=hint;$('repeat').onclick=()=>{if(!locked){fleet();if(help){help=false;hint()}}}
$('again').onclick=$('restart').onclick=start
$('ok').onclick=check
$('pdf').onclick=()=>$('docs').showModal();$('closePDF').onclick=()=>$('docs').close();$('printSet').onclick=()=>window.exportCalculCE1('Los casi dobles',items)
$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'Sonido activo':'Sin sonido';tone()}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'}
const small=matchMedia('(max-width:850px)')
function keypad(){
 const ks=small.matches?['1','2','3','4','5','erase','6','7','8','9','0','clear']:['7','8','9','4','5','6','1','2','3','clear','0','erase']
 $('pad').innerHTML=ks.map(k=>'<button data-k="'+k+'" '+(k==='clear'?'class="action" aria-label="Borrar respuesta"':k==='erase'?'class="action" aria-label="Borrar la última cifra"':'')+'>'+(k==='clear'?'C':k==='erase'?'⌫':k)+'</button>').join('')
}
small.addEventListener('change',keypad);keypad()
$('pad').onclick=e=>{if(e.target.dataset.k)enter(e.target.dataset.k)}
document.onkeydown=e=>{
 if($('docs').open||e.ctrlKey||e.altKey||e.metaKey||e.repeat||ended)return
 let k=/^\d$/.test(e.key)?e.key:/^(Digit|Numpad)\d$/.test(e.code)?e.code.slice(-1):({Backspace:'erase',Delete:'clear',Enter:'ok'})[e.key]
 if(!k||k==='ok'&&e.target.closest('button,a')&&!e.target.closest('#pad')&&!answers[at])return
 e.preventDefault();enter(k)
}
start()
