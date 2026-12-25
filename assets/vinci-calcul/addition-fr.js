'use strict'
const $=id=>document.getElementById(id),names=['centaine','dizaine','unité'],rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),digits=n=>String(n).padStart(3,'0').split('').map(Number)
let a,b,A,B,n,done,removed,marked,i,entry,last,busy=false,slow=false,muted=false,idx,series,ctx
const gear='<svg viewBox="-50 -50 100 100">'+rep(16,k=>'<rect transform="rotate('+k*22.5+')" x="-5" y="-49" width="10" height="15" rx="1" fill="#c38a41" stroke="#ffe3a0"/>')+'<circle r="39" fill="#160d05" stroke="#7d451a" stroke-width="9"/><circle r="39" fill="none" stroke="#efbd67" stroke-width="5"/>'+rep(8,k=>'<path transform="rotate('+45*k+')" d="M-5 -35L-7 0H7L5 -35Z" fill="#ae6b2a" stroke="#face81"/>')+'<circle r="13" fill="#513012" stroke="#eec484" stroke-width="4"/><circle r="6" fill="#d9a24e"/></svg>'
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
 const list=[[[24,35],[243,125],[243,35]][level]]
 const pick=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1))
 while(list.length<10){
  const u=pick(0,9),v=pick(0,9-u),t=pick(1,8),d=pick(1,9-t)
  const h=level?pick(1,level===1?8:9):0,c=level===1?pick(1,9-h):0
  const x=h*100+t*10+u,y=c*100+d*10+v
  if(!list.some(([a,b])=>a===x&&b===y))list.push([x,y])
 }
 return list
}
function start(){
 if(busy)return
 const l=$('level').selectedIndex
 first=l===0?1:0
 document.querySelector('main').classList.toggle('duo',l===0)
 $('op').classList.toggle('aligned',l===2)
 series=gen(l);idx=0;load()
}
function load(){
 ;[a,b]=series[idx];A=digits(a);B=digits(b);n=A.slice();done=Array(3).fill('');removed=Array(3).fill(null);i=2;entry='';marked=new Set;last=null;paint()
}
function say(s,cls=''){$('tip').textContent=s;$('tip').className=cls}
function op(){
 const row=(items,c='',sign='')=>'<span class="'+c+'">'+sign+'</span>'+items.slice(first).map((v,j)=>'<span class="'+c+(j+first===i?(c==='result'?' writing':c==='first'||c==='second'?' lit':''):'')+'">'+v+'</span>').join('')
 const result=done.map((x,j)=>j===i?entry||'?':i<0&&j<3-String(a+b).length?'':x)
 $('op').innerHTML=row(['C','D','U'],'tiny')+row(A.map((_,j)=>j===i?'▼':''),'ink')+row(A,'first')+row(B.map((v,j)=>j===0&&!v?'':v),'second','+')+row(result,'result')
}
function guide(){
 if(i<0)return say('Bravo ! '+a+' + '+b+' = '+(a+b)+(idx===9?' · Série terminée !':''),'good')
 if(entry!=='')return say('Tu as saisi '+entry+'. Valide ou choisis un autre chiffre.')
 if(!B[i])return say(i===0?'Il n’y a pas de centaine dans '+b+'. Recopie le chiffre des centaines.':'On ajoute zéro. Écris le chiffre de la colonne éclairée.')
 if(marked.size===B[i])return say('Combien de '+names[i]+'s en tout ? Saisis le chiffre et valide.')
 if($('level').selectedIndex===2&&i===2&&!marked.size)return say('Les unités sont alignées à droite. Calcule '+A[i]+' + '+B[i]+' ou touche les cases +.')
 say('Calcule '+A[i]+' + '+B[i]+'. Saisis le chiffre ou touche les cases + pour ajouter les pièces.')
}
function paint(){
 const ready=i>=0&&!busy
 $('count').textContent='Défi '+(idx+1)+' / 10'
 $('board').innerHTML=rep(3,k=>{
   const set=k===i?marked:removed[k]
   const content=rep(A[k]+B[k],v=>{
    const slot=v>=A[k]&&!set?.has(v)
    return '<button class="piece '+(slot?'slot':v>=A[k]?'added':'')+'" data-v="'+v+'" aria-label="'+(slot?'Ajouter une '+names[k]:names[k]+' '+(v+1))+'" '+(k!==i||busy||v<A[k]?'disabled':'')+'>'+(slot?'+':blocks[k])+'</button>'
   })
   return '<div class="col '+(i===k?'active':'')+'"><h2>'+['Centaines','Dizaines','Unités'][k]+'</h2><div class="bin" id="bin'+k+'">'+content+'</div><div class="expr">'+A[k]+' + '+B[k]+(k>i?' = '+done[k]:'')+'</div></div>'
 })
 $('exchange').disabled=busy||i<0||marked.size===B[i]
 const left=i<0?0:B[i]-marked.size
 $('exchange').textContent=i<0?'Terminé':!B[i]?'Ajouter 0':!left?'Pièces réunies':'Ajouter '+left+' '+names[i]+(left>1?'s':'')
 $('again').disabled=busy||(!marked.size&&!last)
 $('level').disabled=$('reset').disabled=busy
 for(let e of $('pad').children)e.disabled=!ready
 $('validate').disabled=busy
 $('validate').textContent=i<0?idx===9?'Nouvelle série':'Défi suivant →':'Valider'
 op();guide()
}
$('board').onclick=e=>{
 let t=e.target.closest('button');if(!t||t.disabled||busy||i<0)return
 const v=+t.dataset.v
 if(marked.has(v)){marked.delete(v);tap();paint()}else run(false,v)
}
function enter(v){
 if(busy||i<0)return
 entry=v==='⌫'?'':v;tap(.8);op();guide()
}
$('pad').innerHTML=Array.from('789456123⌫0').map(v=>'<button aria-label="'+(v==='⌫'?'Effacer':v)+'">'+v+'</button>').join('')+'<button>Indice</button>'
$('pad').onclick=e=>{if(busy||i<0||e.target.tagName!=='BUTTON')return;let v=e.target.textContent;if(v==='Indice'&&i>=0)say('Calcule '+A[i]+' + '+B[i]+'. Compte les pièces des deux nombres ensemble.');else enter(v)}
$('validate').onclick=async()=>{
 if(busy)return
 if(i<0){if(idx===9)start();else{idx++;load()}return}
 if(!entry)return say('Saisis un chiffre dans la colonne des '+names[i]+'s.')
 if(+entry!==A[i]+B[i]){tap(.5);say('Essaie encore. Regarde la colonne éclairée et compte toutes les pièces.','bad');entry='';op();return}
 if(marked.size<B[i])await run(false)
 if(marked.size)last={col:i,set:new Set(marked)}
 removed[i]=new Set(marked);done[i]=entry;entry='';i--;if(i<first)i=-1
 marked.clear();tap(1.5);if(i<0)setTimeout(()=>tap(2),135);paint()
}
async function run(replay,one){
 if(busy)return
 const prev=replay&&!marked.size
 const col=prev?last.col:i
 const set=prev?removed[col]:marked
 const order=replay?[...set]:one!==undefined?[one]:Array.from({length:B[col]},(_,k)=>A[col]+k).filter(k=>!set.has(k))
 if(!order.length)return
 busy=true
 if(replay)set.clear()
 paint()
 const machine=document.querySelector('.machine')
 machine.classList.add('running')
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:slow?700:245
 try{
  for(const k of order){
   const el=$('bin'+col).children[k]
   if(duration){
    const from=$('exchange').getBoundingClientRect(),to=el.getBoundingClientRect()
    const f=document.createElement('div')
    f.className='incoming';f.innerHTML=blocks[col]
    f.style.cssText='left:'+to.left+'px;top:'+to.top+'px;width:'+to.width+'px;height:'+to.height+'px'
    document.body.append(f)
    const x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2
    try{await f.animate([{transform:'translate('+x+'px,'+y+'px) scale(.3)',opacity:.4},{transform:'translate('+x*.42+'px,'+(y*.45-25)+'px) scale(.9)',offset:.55},{transform:'none'}],{duration,easing:'ease-out'}).finished}finally{f.remove()}
   }
   set.add(k);el.className='piece added';el.innerHTML=blocks[col]
   say(A[col]+' + '+set.size+' = '+(A[col]+set.size))
   tap(.82+set.size*.065)
  }
 }finally{machine.classList.remove('running');busy=false;paint()}
}
$('exchange').onclick=()=>run(false);$('again').onclick=()=>run(true)
$('reset').onclick=()=>{if(!busy)load()};$('level').onchange=()=>{start();$('level').blur()}
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',slow);$('slow').textContent=slow?'Ralenti ✓':'Ralenti'}
$('son').onclick=()=>{muted=!muted;$('son').textContent=muted?'Son coupé':'Son activé';tap()}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
$('full').onclick=full
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Réduire':'Plein écran'})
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
