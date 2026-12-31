'use strict';
const $=id=>document.getElementById(id),grades=['CE2','CM1','CM2'],reduce=matchMedia('(prefers-reduced-motion: reduce)');
let mode=2,treasure=0,attempts=0,grade=0,mixed=true,selected=new Set(),sound=true,started=false,deck=[],i=0,misses=[],mistake=false,locked=false,digits='',timer,session=0;
const fx=Array.from({length:5},(_,n)=>{let a=new Audio('https://bleja972-github-io.pages.dev/jeux/vallee-des-cristaux/'+n+'.mp3');a.volume=[.18,.44,.55,.3,.58][n];a.loop=n===0;return a});
function play(n){if(sound&&!document.hidden){let a=fx[n];if(n)a.currentTime=0;a.play().catch(()=>{})}}
function hush(){fx.forEach(a=>a.pause())}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(started)play(0)});
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Son activé':'Son coupé';$('sound').setAttribute('aria-pressed',sound);if(!sound)hush();else{started=true;play(0);play(2)}};
function full(){if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})}
$('full').hidden=!document.fullscreenEnabled;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():full();
function show(id){for(let s of ['home','play','end'])$(s).hidden=id!==s;$('back').hidden=id!=='play';scrollTo(0,0)}
function shuffle(a){for(let k=a.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
const all=Array.from({length:10},(_,k)=>k+1);
function options(){
 [...$('grades').children].forEach((el,k)=>el.setAttribute('aria-pressed',grade===k));
 [...$('modes').children].forEach((el,k)=>el.setAttribute('aria-pressed',mode===k));
 $('explain').textContent=(10+grade*5)+' calculs · '+(mode===1?'Divisions exactes':mode===0?(grade?'Produits et multiplications à trous':'Produits à trouver'):(grade?'Produits, nombres manquants et divisions':'Multiplications et divisions'));
 [...$('tables').children].forEach((el,k)=>el.setAttribute('aria-pressed',!mixed&&selected.has(k+1)));
 $('mix').setAttribute('aria-pressed',mixed);$('go').disabled=!mixed&&!selected.size;
 $('selection').textContent=mixed?'Toutes les tables de 1 à 10':!selected.size?'Choisis au moins une table.':(selected.size===1?'Table de ':'Tables de ')+all.filter(x=>selected.has(x)).join(' · ')
}
for(let n of all){let el=document.createElement('button');el.textContent=n;el.setAttribute('aria-label','Table de '+n);el.onclick=()=>{play(3);mixed=false;selected.has(n)?selected.delete(n):selected.add(n);options()};$('tables').append(el)}
$('mix').onclick=()=>{play(3);mixed=true;selected.clear();options()};
[...$('grades').children].forEach((el,n)=>el.onclick=()=>{play(3);grade=n;options()});
[...$('modes').children].forEach((el,n)=>el.onclick=()=>{play(3);mode=n;options()});
let requested=grades.indexOf(new URLSearchParams(location.search).get('niveau')?.toUpperCase());if(requested>=0)grade=requested;
if(new URLSearchParams(location.search).get('mode')==='divisions')mode=1;options();
function series(){
 const tables=mixed?all:[...selected],bags={},list=[];let queue=[];
 for(let k=0;k<10+grade*5;k++){
  if(!queue.length)queue=shuffle([...tables]);
  const a=queue.pop();if(!bags[a]?.length)bags[a]=shuffle([...all]);
  let b=bags[a].pop();if(list.length&&list.at(-1).b===a&&list.at(-1).a===b&&bags[a].length){bags[a].unshift(b);b=bags[a].pop()}
  const step=mode===2?Math.floor(k/2):k;
  const kind=mode===1||mode===2&&k%2===1?2:grade===0?0:grade===1?[0,1,0][step%3]:[0,1,3][step%3];
  list.push({a,b,kind})
 }return list
}
function expected(q){return q.kind===0?q.a*q.b:q.kind===3?q.a:q.b}
function render(){
 let {a,b,kind}=deck[i],hole='<span id="answer">?</span>';
 $('round').textContent='Défi '+(i+1)+' / '+deck.length;
 $('score').textContent=i+' / '+deck.length;
 $('level').textContent=grades[grade];
 $('topic').textContent=['Trouve le produit','Trouve le nombre manquant','Trouve le quotient','Trouve le nombre manquant'][kind];
 $('equation').innerHTML=[a+' × '+b+' = '+hole,a+' × '+hole+' = '+a*b,a*b+' ÷ '+a+' = '+hole,hole+' × '+b+' = '+a*b][kind];
 $('feedback').textContent='';digits='';mistake=false;attempts=0;lock(false)
}
function lock(v){locked=v;$('ok').disabled=v;for(let b of $('pads').children)b.disabled=v}
function start(replay){
 clearTimeout(timer);session++;started=true;play(0);play(3);full();deck=replay||series();misses=[];i=0;
 $('cart').querySelectorAll('.stone').forEach(e=>e.remove());$('cart').style.left='1%';$('chest').classList.remove('win');show('play');render()
}
function key(k){
 if($("loot").open||locked||$('play').hidden)return;
 if(k==='Enter')return check();
 if(k==='Backspace')digits=digits.slice(0,-1);else if(k==='C')digits='';else if(digits.length<3)digits=(digits==='0'?'':digits)+k;
 play(3);$('answer').textContent=digits||'?'
}
for(let k of [...'123456789','C','0','Backspace']){const el=document.createElement('button');el.textContent=k==='Backspace'?'⌫':k;el.setAttribute('aria-label',k==='Backspace'?'Effacer le dernier chiffre':k==='C'?'Tout effacer':k);el.onclick=()=>key(k);$('pads').append(el)}
addEventListener('keydown',e=>{if($('loot').open||$('play').hidden||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;if(/^\d$/.test(e.key)||['Enter','Backspace','Delete'].includes(e.key)){e.preventDefault();key(e.key==='Delete'?'C':e.key)}});
function gem(x,y,w){const el=new Image();el.src='https://bleja972-github-io.pages.dev/jeux/vallee-des-cristaux/item1.webp';el.className='fly';Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px'});document.body.append(el);return el}
function collect(){
 let cart=$('cart'),a=$('answer').getBoundingClientRect(),r=cart.getBoundingClientRect(),s=session;
 const settle=()=>{if(s!==session)return;let stone=new Image();stone.src='https://bleja972-github-io.pages.dev/jeux/vallee-des-cristaux/item1.webp';stone.className='stone';stone.style.cssText='left:'+(5+(i*17)%61)+'%;top:'+(5-Math.floor(i/5)*3)+'%;transform:rotate('+((i*39)%60-30)+'deg)';cart.prepend(stone);
 play(1);cart.style.left=(1+($('chest').offsetLeft-cart.offsetWidth-12)*100/innerWidth*(i+1)/deck.length)+'%';cart.classList.add('move');
 timer=setTimeout(()=>{cart.classList.remove('move');if(++i===deck.length)finish();else render()},reduce.matches?550:1220)};
 if(reduce.matches)return settle();
 let w=r.width*.48,x=a.left+a.width/2-w/2,y=a.top,el=gem(x,y,w),dx=r.left+r.width/2-x-w/2,dy=r.top-y;
 el.animate([{transform:'scale(.4)'},{transform:'translate('+dx*.52+'px,'+(dy*.37-110)+'px) rotate(130deg) scale(1.45)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg) scale(.64)'}],{duration:665,easing:'ease-in'}).onfinish=()=>{el.remove();settle()}
}
function check(){
 if(locked)return;let q=deck[i],msg=$('feedback');
 if(!digits){msg.textContent='Écris ta réponse.';return}
 if(+digits!==expected(q)){
  if(!mistake)misses.push(q);mistake=true;digits='';$('answer').textContent='?';play(3);
  attempts++;
  if(attempts===1){const a=q.kind===3?q.b:q.a,b=q.kind===3?q.a:q.b;
   msg.textContent=q.kind===0?(b===1?'Un seul groupe de '+a+'.': 'Pense à '+a+' × '+(b-1)+' = '+a*(b-1)+', puis ajoute '+a+'.'):'Combien de groupes de '+a+' font '+a*b+' ?'
  }else msg.textContent='Essaie encore. '+solution(q);
  if(!reduce.matches)$('answer').animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:180});return
 }
 treasure++;if($('loot').open)refreshLoot();try{localStorage.setItem('cristaux-mine',String(treasure))}catch{}
 lock(true);play(2);$('answer').textContent=expected(q);$('score').textContent=(i+1)+' / '+deck.length;msg.textContent=mistake?'Bien corrigé !':'Bravo ! Un cristal de plus !';collect()
}
function finish(){
 show('end');play(4);$('chest').classList.add('win');$('title').textContent='Trésor découvert !';
 $('totals').textContent=(deck.length-misses.length)+' / '+deck.length;
 $('summary').textContent=misses.length?'Réussites du premier coup. Voici les calculs à revoir.':'Tous les calculs réussis du premier coup !';
 $('errors').innerHTML=misses.map(q=>'<span>'+solution(q)+'</span>').join('');$('retry').hidden=!misses.length;
 if(!reduce.matches){let r=$('chest').getBoundingClientRect();for(let n=0;n<28;n++){let el=gem(r.left,r.top,20+Math.random()*24),dx=-Math.random()*innerWidth*.8,dy=-innerHeight*(.35+Math.random()*.55);el.animate([{opacity:0},{opacity:1,transform:'translate('+dx*.5+'px,'+dy+'px) rotate(220deg)',offset:.42},{opacity:0,transform:'translate('+dx+'px,150px) rotate(540deg)'}],{duration:1700+n*23,delay:n*23,fill:'both'}).onfinish=()=>el.remove()}}
}
function home(){session++;clearTimeout(timer);$('cart').classList.remove('move');$('cart').style.left='1%';$('cart').querySelectorAll('.stone').forEach(e=>e.remove());$('chest').classList.remove('win');document.querySelectorAll('.fly').forEach(e=>e.remove());show('home')}
$('go').onclick=$('again').onclick=()=>start();$('retry').onclick=()=>start([...misses]);$('back').onclick=$('change').onclick=home;$('ok').onclick=check;

function solution(q){return q.kind===2?q.a*q.b+' ÷ '+q.a+' = '+q.b:q.a+' × '+q.b+' = '+q.a*q.b}
try{treasure=Number(localStorage.getItem('cristaux-mine'))||0}catch{}
function refreshLoot(){
 $('rich').textContent=treasure===0?'Coffre vide':treasure===1?'1 cristal':treasure+' cristaux';
 $('detail').textContent=treasure?'Ton trésor sur cet appareil. Chaque calcul réussi ajoute un cristal.':'Résous un calcul pour gagner ton premier cristal !'
}
$('chest').onclick=()=>{
 refreshLoot();$('chest').firstElementChild.src='https://bleja972-github-io.pages.dev/jeux/vallee-des-cristaux/ouvert.webp';$('loot').showModal();play(4)
};
$('loot').onclose=()=>{$('chest').firstElementChild.src='https://bleja972-github-io.pages.dev/jeux/vallee-des-cristaux/item2.webp';fx[4].pause()};
$('loot').onclick=e=>{if(e.target===$('loot')&&!e.target.matches(':hover'))$('loot').close()};
const motifs=['0e11131519110e','040c140404041f','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e'];
for(const el of document.querySelectorAll('#tables button,#pads button')){
 const str=el.textContent;if(!/^\d+$/.test(str))continue;
 let path='';
 [...str].forEach((n,j)=>motifs[n].match(/../g).forEach((hex,y)=>{for(let x=0;x<5;x++)if(parseInt(hex,16)&(16>>x))path+='M'+(j*6+x)+' '+y+'h1v1h-1Z'}));
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+(6*str.length-1)+' 7" shape-rendering="crispEdges"><path fill="currentColor" d="'+path+'"/></svg>'
}
