'use strict'
const $=id=>document.getElementById(id),names=['millier','centaine','dizaine','unité'],rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),digits=n=>String(n).padStart(4,'0').split('').map(Number)
let a,b,A,B,n,done,removed,marked,i,entry,last,busy=false,slow=false,muted=false,idx,series,ctx
const gear='<svg viewBox="-50 -50 100 100">'+rep(16,k=>'<rect transform="rotate('+k*22.5+')" x="-5" y="-49" width="10" height="15" rx="1" fill="#c38a41" stroke="#ffe3a0"/>')+'<circle r="39" fill="#160d05" stroke="#7d451a" stroke-width="9"/><circle r="39" fill="none" stroke="#efbd67" stroke-width="5"/>'+rep(8,k=>'<path transform="rotate('+45*k+')" d="M-5 -35L-7 0H7L5 -35Z" fill="#ae6b2a" stroke="#face81"/>')+'<circle r="13" fill="#513012" stroke="#eec484" stroke-width="4"/><circle r="6" fill="#d9a24e"/></svg>'
document.querySelector('.wheels').innerHTML=gear+gear
function block(j){
 let w=j<2?60:j===2?10:21,h=j===3?21:60,d=[16,6,5,8][j],c=['#b76528','#eaa454','#f2bf6e','#ffe09b'][j]
 return '<svg viewBox="0 0 '+(w+d)+' '+(h+d)+'" aria-hidden="true"><g stroke="#582704" stroke-width=".7"><path fill="#ffe1a0" d="M0 '+d+'L'+d+' 0H'+(d+w)+'L'+w+' '+d+'Z"/><path fill="#99501e" d="M'+w+' '+d+'l'+d+' -'+d+'v'+h+'l-'+d+' '+d+'Z"/><rect y="'+d+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'+rep(j===3?0:9,k=>'<path d="M0 '+(d+6*(k+1))+'h'+w+'l'+d+' -'+d+'" fill="none"/>')+rep(j<2?9:0,k=>'<path d="M'+(6*(k+1))+' '+(h+d)+'v-60l'+d+' -'+d+'" fill="none"/>')+rep(j===0?9:0,k=>'<path d="M'+(1.6*(k+1))+' '+(d-1.6*(k+1))+'h60v60" fill="none"/>')+'</g></svg>'
}
const blocks=names.map((_,j)=>block(j))
function tap(k=1){
 if(muted)return
 try{ctx??=new AudioContext();ctx.resume();let t=ctx.currentTime
 for(let f of [270,723,1120]){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(.043,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(ctx.destination);o.start();o.stop(t+.1)}}catch{}
}
function gen(level){
 const list=[[[4563,2347],[5432,2768],[6000,2847]][level]]
 while(list.length<8){
 let a=level===2?(list.length%3===0?2+Math.floor(Math.random()*8):1+Math.floor(Math.random()*8))*1000:2000+Math.floor(Math.random()*8000)
 if(level===2&&list.length%3!==0)a+=(list.length%3===1?10:100)*(1+Math.floor(Math.random()*9))+Math.floor(Math.random()*6)
 let b=101+Math.floor(Math.random()*(a-102)),d=digits(a),e=digits(b),count=0
 for(let j=3;j>0;j--)if(d[j]<e[j]){count++;d[j-1]--}
 if(level===0?count!==1:count<2)continue
 if(level===2&&e[3]<=a%10)continue
 if(!list.some(p=>p[0]===a&&p[1]===b))list.push([a,b])
 }
 return list
}
function start(){if(busy)return;series=gen($('level').selectedIndex);idx=0;load()}
function load(){
 ;[a,b]=series[idx];A=digits(a);B=digits(b);n=A.slice();done=Array(4).fill('');removed=[null,null,null,null];i=3;entry='';marked=new Set;last=null;paint()
}
function source(){if(i<1||n[i]>=B[i])return -1;let j=i-1;while(j>=0&&!n[j])j--;return j}
function say(s,cls=''){$('tip').textContent=s;$('tip').className=cls}
function op(){
 let row=(arr,c='')=>arr.map((x,j)=>'<span class="'+c+' '+(c==='first'&&j&&n[j-1]!==A[j-1]?'strike':'')+(c==='result'&&j===i+1&&i>=0?' writing':'')+'">'+x+'</span>').join('')
 $('op').innerHTML=row(['','M','C','D','U'],'tiny')+row(['',...n.map((x,j)=>x===A[j]?'':x)],'ink')+row(['',...A],'first')+row(['−',...B.map((x,j)=>j<3&&!B.slice(0,j+1).some(Boolean)?'':x)])+row(['',...done.map((x,j)=>j===i?entry||'?':j===0&&x==='0'?'':x)],'result')
}
function guide(){
 let j=source(),k=i<0?0:B[i]-marked.size
 if(i<0)return say('Bravo ! '+a+' − '+b+' = '+(a-b)+(idx===7?' · Série terminée !':''),'good')
 if(entry!=='')return say('Tu as saisi '+entry+'. Valide ou choisis un autre chiffre.')
 if(j>=0)return say('Il manque des '+names[i]+'s. Saisis le chiffre du résultat ou casse 1 '+names[j]+'.')
 if(k>0)say('Saisis le chiffre ou barre '+(marked.size?'encore ':'')+k+' '+names[i]+(k>1?'s':'')+' en touchant le bois.')
 else say('Combien reste-t-il de '+names[i]+'s ? Écris le chiffre puis valide.')
}
function paint(){
 let j=source(),ready=i>=0&&!busy
 $('count').textContent='Défi '+(idx+1)+' / 8'
 $('board').innerHTML=rep(4,k=>'<div class="col '+(i===k?'active':'')+'"><h2>'+['Milliers','Centaines','Dizaines','Unités'][k]+'</h2><div class="bin '+(n[k]>9?'many':'')+'" id="bin'+k+'">'+rep(n[k],v=>'<button class="piece '+((i===k&&marked.has(v))||(k>i&&removed[k]?.has(v))?'cross':'')+'" data-v="'+v+'" aria-label="'+names[k]+' '+(v+1)+'" '+(k!==i||j>=0||busy?'disabled':'')+'>'+blocks[k]+'</button>')+'</div><div class="expr">'+n[k]+' − '+B[k]+(k>i?' = '+done[k]:'')+'</div></div>')
 $('exchange').disabled=j<0||busy
 $('exchange').textContent=j>=0?'Casser 1 '+names[j]+' → 10 '+names[j+1]+'s':'Échange'
 $('again').disabled=!last||busy||i<0
 $('level').disabled=$('reset').disabled=busy
 for(let e of $('pad').children)e.disabled=!ready
 $('validate').disabled=busy
 $('validate').textContent=i<0?idx===7?'Nouvelle série':'Défi suivant →':'Valider'
 op();guide()
}
$('board').onclick=e=>{
 let t=e.target.closest('button');if(!t||t.disabled||busy||i<0)return
 let v=+t.dataset.v
 if(marked.has(v))marked.delete(v)
 else if(marked.size<B[i])marked.add(v)
 else return say('Tu as déjà barré la quantité demandée. Utilise le pavé numérique.')
 tap();paint()
}
function enter(v){
 if(busy||i<0)return
 entry=v==='⌫'?'':v;tap(.8);op();guide()
}
$('pad').innerHTML=Array.from('789456123⌫0').map(v=>'<button aria-label="'+(v==='⌫'?'Effacer':v)+'">'+v+'</button>').join('')+'<button>Indice</button>'
$('pad').onclick=e=>{if(e.target.tagName!=='BUTTON')return;let v=e.target.textContent;if(v==='Indice')say('Compte les pièces qui ne sont pas barrées dans la colonne éclairée.');else enter(v)}
$('validate').onclick=async()=>{
 if(busy)return
 if(i<0){if(idx===7)start();else{idx++;load()}return}
 if(!entry)return say('Saisis un chiffre dans la colonne des '+names[i]+'s.')
 if(+entry!==n[i]-B[i]+(source()>=0?10:0)){tap(.5);say('Essaie encore. Vérifie les échanges et le calcul de la colonne éclairée.','bad');entry='';op();return}
 while(source()>=0)await run(false)
 for(let k=0;marked.size<B[i];k++)marked.add(k)
 removed[i]=new Set(marked);done[i]=entry;entry='';i--;marked.clear();tap(1.5);if(i<0)setTimeout(()=>tap(2),135);paint()
}
function flight(j,r,s,d,delay,scale=1){
 const f=document.createElement('div');f.className='fly';f.innerHTML=blocks[j]
 const w=Math.min(r.width,r.height)*.92
 f.style.cssText='left:'+(r.x+r.width/2-w/2)+'px;top:'+(r.y+r.height/2-w/2)+'px;width:'+w+'px;height:'+w+'px';document.body.append(f)
 let dx=s.x+s.width/2-r.x-r.width/2,dy=s.y+s.height/2-r.y-r.height/2
 let anim=f.animate([{transform:'scale('+scale+')'},{transform:'translate('+dx*.46+'px,'+(dy*.46-15)+'px) scale(.8)',offset:.52},{transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(s.width,s.height)/Math.min(r.width,r.height)+')'}],{duration:d,delay,easing:'ease-in-out',fill:'forwards'})
 return anim.finished.finally(()=>f.remove())
}
async function run(replay){
 if(busy||i<0)return
 let j=replay?last?.j:source();if(j==null||j<0)return
 busy=true
 let prior=n.slice()
 if(replay)n=last.before.slice();else last={before:n.slice(),j}
 paint()
 let from=$('bin'+j).lastElementChild,rect=from.getBoundingClientRect(),belt=$('exchange').getBoundingClientRect()
 let mid={x:belt.x+belt.width/2-24,y:belt.y+belt.height/2-24,width:48,height:48}
 let speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:slow?2:1
 let label='1 '+names[j]+' = 10 '+names[j+1]+'s'
 say((replay?'Relecture · ':'')+label);document.querySelector('.machine').classList.add('running')
 try{
 from.style.visibility='hidden';tap(.7)
 if(speed)await flight(j,rect,mid,540*speed,0)
 n[j]--;n[j+1]+=10;paint();say(label)
 let targets=Array.from($('bin'+(j+1)).children).slice(-10)
 await Promise.all(targets.map(async(el,k)=>{
 el.style.visibility='hidden'
 if(speed)await flight(j+1,mid,el.getBoundingClientRect(),560*speed,k*112*speed,.6)
 el.style.visibility='';if(speed||!k)tap(.85+k*.045)
 }))
 }finally{if(replay)n=prior;else{n=last.before.slice();n[j]--;n[j+1]+=10}
 document.querySelector('.machine').classList.remove('running');busy=false;paint()}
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
