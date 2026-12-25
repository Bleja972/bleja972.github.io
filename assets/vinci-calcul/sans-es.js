'use strict'
const $=id=>document.getElementById(id),names=['centena','decena','unidad'],rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),digits=n=>String(n).padStart(3,'0').split('').map(Number)
let a,b,A,B,n,done,removed,marked,i,entry,last,busy=false,slow=false,muted=false,idx,series,ctx
const unit=(j,k)=>k===1?names[j]:['centenas','decenas','unidades'][j];const gear='<svg viewBox="-50 -50 100 100">'+rep(16,k=>'<rect transform="rotate('+k*22.5+')" x="-5" y="-49" width="10" height="15" rx="1" fill="#c38a41" stroke="#ffe3a0"/>')+'<circle r="39" fill="#160d05" stroke="#7d451a" stroke-width="9"/><circle r="39" fill="none" stroke="#efbd67" stroke-width="5"/>'+rep(8,k=>'<path transform="rotate('+45*k+')" d="M-5 -35L-7 0H7L5 -35Z" fill="#ae6b2a" stroke="#face81"/>')+'<circle r="13" fill="#513012" stroke="#eec484" stroke-width="4"/><circle r="6" fill="#d9a24e"/></svg>'
document.querySelector('.wheels').innerHTML=gear+gear
function block(j){
 let w=j<2?60:j===2?10:21,h=j===3?21:60,d=[16,6,5,8][j],c=['#b76528','#eaa454','#f2bf6e','#ffe09b'][j]
 return '<svg viewBox="0 0 '+(w+d)+' '+(h+d)+'" aria-hidden="true"><g stroke="#582704" stroke-width=".7"><path fill="#ffe1a0" d="M0 '+d+'L'+d+' 0H'+(d+w)+'L'+w+' '+d+'Z"/><path fill="#99501e" d="M'+w+' '+d+'l'+d+' -'+d+'v'+h+'l-'+d+' '+d+'Z"/><rect y="'+d+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'+rep(j===3?0:9,k=>'<path d="M0 '+(d+6*(k+1))+'h'+w+'l'+d+' -'+d+'" fill="none"/>')+rep(j<2?9:0,k=>'<path d="M'+(6*(k+1))+' '+(h+d)+'v-60l'+d+' -'+d+'" fill="none"/>')+rep(j===0?9:0,k=>'<path d="M'+(1.6*(k+1))+' '+(d-1.6*(k+1))+'h60v60" fill="none"/>')+'</g></svg>'
}
const blocks=names.map((_,j)=>block(j+1))
function tap(k=1){
 if(muted)return
 try{ctx??=new AudioContext();ctx.resume();let t=ctx.currentTime
 for(let f of [270,723,1120]){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(.043,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(ctx.destination);o.start();o.stop(t+.1)}}catch{}
}
let first=1
function gen(level){
 const list=[],pick=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1))
 for(let m=0;m<10;m++){
  let a,b
  do{
   const h=level?pick(2,9):0,t=pick(2,9),u=pick(1,9)
   const topZero=m===3||m===8
   const x=!level?0:topZero?h:m%2?0:pick(1,h-1)
   const y=topZero?(level&&m===8?t:level?pick(1,t-1):t):level&&m===5?t:pick(1,t-1)
   const z=topZero?pick(0,u-1):m===6?u:pick(0,u)
   a=h*100+t*10+u;b=x*100+y*10+z
  }while(list.some(p=>p[0]===a&&p[1]===b))
  list.push([a,b])
 }
 return list
}
function start(){if(busy)return;first=1-$('level').selectedIndex;document.querySelector('main').classList.toggle('duo',first===1);series=gen(1-first);idx=0;load()}
function load(){
 ;[a,b]=series[idx];A=digits(a);B=digits(b);n=A.slice();done=Array(3).fill('');removed=Array(3).fill(null);i=2;entry='';marked=new Set;last=null;paint()
}
function say(s,cls=''){$('tip').textContent=s;$('tip').className=cls}
function op(){
 const row=(items,c='',sign='')=>'<span class="'+c+'">'+sign+'</span>'+items.slice(first).map((v,j)=>'<span class="'+c+(c==='result'&&j+first===i?' writing':'')+'">'+v+'</span>').join('')
 const result=done.map((x,j)=>j===i?entry||'?':i<0&&j<3-String(a-b).length?'':x)
 $('op').innerHTML=row(['C','D','U'],'tiny')+row(A.map((_,j)=>j===i?'▼':''),'ink')+row(A,'first')+row(B.map((v,j)=>j===0&&!v?'':v),'','−')+row(result,'result')
}
function guide(){
 let k=i<0?0:B[i]-marked.size
 if(i<0){
  const ans=String(a-b),raw=ans.padStart(3-first,'0')
  return say('¡Muy bien! '+a+' − '+b+' = '+ans+(raw!==ans?' · '+raw+' se escribe '+ans+' sin ceros a la izquierda.':'')+(idx===9?' · ¡Serie terminada!':''),'good')
 }
 if(entry!=='')return say('Has escrito '+entry+'. Comprueba o elige otra cifra.')
 if(!B[i])return say('No se quita nada. Escribe la cifra de la columna iluminada.')
 if(k>0)say('Escribe la cifra o tacha '+k+' '+unit(i,k)+(marked.size?' más':'')+'.')
 else say('¿Cuántas piezas quedan? Escribe la cifra y comprueba.')
}
function paint(){
 let ready=i>=0&&!busy
 $('count').textContent='Reto '+(idx+1)+' / 10'
 $('board').innerHTML=rep(3,k=>'<div class="col '+(i===k?'active':'')+'"><h2>'+['Centenas','Decenas','Unidades'][k]+'</h2><div class="bin '+(n[k]>9?'many':'')+'" id="bin'+k+'">'+rep(n[k],v=>'<button class="piece '+((i===k&&marked.has(v))||(k>i&&removed[k]?.has(v))?'cross':'')+'" data-v="'+v+'" aria-label="'+names[k]+' '+(v+1)+'" '+(k!==i||busy?'disabled':'')+'>'+blocks[k]+'</button>')+'</div><div class="expr">'+n[k]+' − '+B[k]+(k>i?' = '+done[k]:'')+'</div></div>')
 $('exchange').disabled=busy||i<0||marked.size===B[i]
 $('exchange').textContent=i<0?'Fin':!B[i]?'No se quita nada':marked.size===B[i]?'Piezas tachadas':'Tachar '+B[i]+' '+unit(i,B[i])
 $('again').disabled=busy||(!marked.size&&!last)
 $('level').disabled=$('reset').disabled=busy
 for(let e of $('pad').children)e.disabled=!ready
 $('validate').disabled=busy
 $('validate').textContent=i<0?idx===9?'Nueva serie':'Siguiente reto →':'Comprobar'
 op();guide()
}
$('board').onclick=e=>{
 let t=e.target.closest('button');if(!t||t.disabled||busy||i<0)return
 let v=+t.dataset.v
 if(marked.has(v))marked.delete(v)
 else if(marked.size<B[i])marked.add(v)
 else return say('Ya has tachado la cantidad indicada. Usa el teclado.')
 tap();paint()
}
function enter(v){
 if(busy||i<0)return
 entry=v==='⌫'?'':v;tap(.8);op();guide()
}
$('pad').innerHTML=Array.from('789456123⌫0').map(v=>'<button aria-label="'+(v==='⌫'?'Borrar':v)+'">'+v+'</button>').join('')+'<button>Pista</button>'
$('pad').onclick=e=>{if(busy||i<0||e.target.tagName!=='BUTTON')return;let v=e.target.textContent;if(v==='Pista'&&i>=0)say('Calcula '+A[i]+' − '+B[i]+'. Cuenta las piezas que quedan sin tachar.');else enter(v)}
$('validate').onclick=async()=>{
 if(busy)return
 if(i<0){if(idx===9)start();else{idx++;load()}return}
 if(!entry)return say('Escribe una cifra en la columna iluminada.')
 if(+entry!==n[i]-B[i]){tap(.5);say('Inténtalo de nuevo. Cuenta las piezas que quedan en la columna iluminada.','bad');entry='';op();return}
 if(marked.size<B[i])await run(false)
 if(marked.size)last={col:i,set:new Set(marked)}
 removed[i]=new Set(marked);done[i]=entry;entry='';i--;if(i<first)i=-1
 marked.clear();tap(1.5);if(i<0)setTimeout(()=>tap(2),135);paint()
}
async function run(replay){
 if(busy)return
 const prev=replay&&!marked.size
 const col=prev?last.col:i
 const set=prev?removed[col]:marked
 const order=replay?[...set]:Array.from({length:A[col]},(_,k)=>k).filter(k=>!set.has(k)).slice(0,B[col]-set.size)
 if(!order.length)return
 busy=true
 if(replay)set.clear()
 paint()
 const machine=document.querySelector('.machine')
 machine.classList.add('running')
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:slow?550:155
 try{
  for(const k of order){
   set.add(k)
   $('bin'+col).children[k].classList.add('cross')
   say(A[col]+' − '+set.size+' = '+(A[col]-set.size))
   tap(1.1-set.size*.04)
   if(delay)await new Promise(r=>setTimeout(r,delay))
  }
 }finally{machine.classList.remove('running');busy=false;paint()}
}
$('exchange').onclick=()=>run(false);$('again').onclick=()=>run(true)
$('reset').onclick=()=>{if(!busy)load()};$('level').onchange=()=>{start();$('level').blur()}
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',slow);$('slow').textContent=slow?'Cámara lenta ✓':'Cámara lenta'}
$('son').onclick=()=>{muted=!muted;$('son').textContent=muted?'Sin sonido':'Sonido activo';tap()}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
$('full').onclick=full
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'})
if(!document.fullscreenEnabled)$('full').hidden=true
function autoFull(e){
 if(!e.target.closest('#board,#exchange,#pad'))return
 document.removeEventListener('click',autoFull,true)
 if(!document.fullscreenElement&&document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{})
}
document.addEventListener('click',autoFull,true)
document.onkeydown=e=>{
 if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
 const digit=/^\d$/.test(e.key)?e.key:/^(?:Digit|Numpad)\d$/.test(e.code)?e.code.slice(-1):''
 if(digit||e.key==='Backspace'||e.key==='Delete'){
   e.preventDefault();enter(digit||'⌫')
 }else if(e.key==='Enter'&&(entry||e.target.tagName!=='BUTTON'||$('pad').contains(e.target))){
   e.preventDefault();if(!e.repeat)$('validate').click()
 }
}
start()
