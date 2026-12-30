'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],rand=n=>Math.floor(Math.random()*n);
const titles=['La grotte aux cristaux','Le pont suspendu','Les deux chevaliers','La tour du sorcier','Le gardien du château','Parcours complet'];
const info=['Utilise le miroir pour former deux collections identiques.','Calcule les doubles pour reconstruire le pont.','Partage équitablement les pièces entre les deux chevaliers.','Trouve les moitiés pour allumer la tour.','Alterne doubles et moitiés pour libérer le dragon.','Traverse les cinq lieux du royaume. Deux défis par lieu, dix en tout.'];
const colors=['#48ceff','#66f69b','#ff7775','#d8a0ff','#ffbf41','#ffd976'];
const levels=['Apprenti','Aventurier','Chevalier','Maître'];
const values=[[1,2,3,4,5,6,7,8,9,10],[11,12,13,14,15,16,17,18,19,20],[10,20,30,40,50],[15,25,35,45,50]];
const names=['Aube','Brume','Flamme','Lune','Rubis','Saphir','Opale','Foudre'].flatMap(a=>['du Lac','des Bois','du Val','des Cimes','de la Tour','du Nord'].map(b=>a+' '+b));
$('name').innerHTML=names.map(n=>'<option>'+n+'</option>').join('');
const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}return a};
let choice=0,tier=0,mode=0,level=0,exam=false,timed=false,queue=[],index=0,hist=[],answer='',locked=false,help=false,tries=0,mirror=false,left=0,right=0,deal=null,t0=0,elapsed=0,playing=false,practice=false;
function screen(id){for(let s of ['home','play','result'])$(s).hidden=s!==id;window.scrollTo(0,0)}
function current(){return queue[index]}
const solution=q=>q.half?q.n:q.n*2;
const promptFor=q=>q.half?'Quelle est la moitié de '+q.n*2+' ?':'Quel est le double de '+q.n+' ?';
const equation=q=>q.half?q.n+' + '+q.n+' = '+(2*q.n):q.n+' + '+q.n+' = '+(2*q.n);
function series(m,l){
 let bags=[[],[]],prev=0;
 return Array.from({length:m===5?10:5},(_,i)=>{
 const place=m===5?Math.floor(i/2):m,half=place===4?i%2===1:place>=2;
 let bag=bags[+half];if(!bag.length)bag.push(...shuffle(values[l]));
 if(bag.length>1&&bag[bag.length-1]===prev)bag.unshift(bag.pop());
 prev=bag.pop();return {n:prev,place,half}
 })
}
function tiers(){
 $('tiers').innerHTML=levels.map((name,i)=>'<button data-tier="'+i+'" aria-pressed="'+(tier===i)+'">'+name+'<span>'+descriptions(i)+'</span></button>').join('');
 all('[data-tier]').forEach((b,j)=>b.onclick=()=>{tier=j;all('[data-tier]').forEach((a,k)=>a.setAttribute('aria-pressed',j===k));fx('tap')})
}
function descriptions(i){
 if(choice<2)return ['Doubles de 1 à 10','Doubles de 11 à 20','Dizaines de 10 à 50','15, 25, 35, 45, 50'][i];
 if(choice<4)return ['Nombres pairs de 2 à 20','Nombres pairs de 22 à 40','20, 40, 60, 80, 100','30, 50, 70, 90, 100'][i];
 return ['Résultats jusqu’à 20','Nombres de 11 à 40','Dizaines jusqu’à 100','Multiples de 5 et de 10'][i]
}
function setup(m){choice=m;fx('tap');$('title').textContent=titles[m];$('intro').textContent=info[m];$('tag').textContent=m===5?'10 défis':'Mission '+(m+1)+' · 5 défis';tiers();$('settings').showModal()}
for(let id of ['paths','smallPaths'])titles.forEach((s,j)=>{let b=document.createElement('button');b.style.cssText='--i:'+j+';--light:'+colors[j];let label=(j<5?(j+1)+'. ':'')+s;b.setAttribute('aria-label',label);if(id==='smallPaths'){b.textContent=label;if(j===5)b.className='gold'}b.onclick=()=>setup(j);$(id).append(b)});
$('cancel').onclick=()=>$('settings').close();
$('start').onclick=()=>{$('settings').close();mode=choice;level=tier;exam=$('eval').checked;timed=$('timed').checked;start(series(mode,level))};
function start(a,review=false){queue=a;practice=review;index=0;hist=[];playing=true;elapsed=0;t0=Date.now();$('clock').hidden=!timed;screen('play');loadQ();fx('start')}
function resetDeal(){clearInterval(deal);deal=null}
function quiet(){window.speechSynthesis?.cancel();resetDeal()}
function loadQ(){
 quiet();answer='';locked=false;help=false;tries=0;mirror=false;left=right=0;
 let q=current();$('play').style.setProperty('--view','url(https://bleja972-github-io.pages.dev/jeux/royaume-doubles-moities-ce1/'+q.place+'.webp)');$('play').style.setProperty('--light',colors[q.place]);
 $('where').textContent=(practice?'Révision':exam?'Évaluation':'Entraînement')+' · '+levels[level];
 $('quest').textContent=titles[q.place];$('level').textContent=locationName(q.place);
 $('round').textContent='Défi '+(index+1)+' / '+queue.length;
 $('ask').textContent=q.place===0&&q.n===1?'Quel est le double de 1 ?':q.place===0?'Double la collection de '+q.n+' cristaux.':q.place===2?'Partage '+q.n*2+' pièces en deux parts égales.':promptFor(q);
 $('equation').textContent=q.place===0?q.n+' + '+q.n:q.place===2?'Pièces par chevalier':(q.half?'Moitié de ':'Double de ')+(q.half?q.n*2:q.n);
 $('feedback').textContent='';$('feedback').className='';$('keys').hidden=false;$('next').hidden=true;$('check').hidden=false;$('check').textContent='Vérifier';
 update();scene();display();tick();$('ask').focus({preventScroll:true});window.scrollTo(0,0)
}
function locationName(p){return ['Miroir magique','Les planches','Le partage','Les lanternes','La chaîne'][p]}
const earned=()=>hist.reduce((n,x)=>n+(x.ok?(x.help?1:2):0),0);
function update(){
 $('gold').textContent=exam?'–':earned();
 $('bar').innerHTML=queue.map((q,i)=>'<i class="'+(hist[i]?(exam?'now':hist[i].ok?hist[i].help?'help':'ok':'miss'):i===index?'now':'')+'"></i>').join('')
}
function items(n,cls){
 let count=n>10?Math.floor(n/10)+n%10:n,tens=n>10?Math.floor(n/10):0;
 return Array.from({length:count},(_,j)=>'<i aria-hidden="true" class="'+cls+(j<tens?' ten':'')+'" style="--j:'+j+'">'+(j<tens?'<em>10</em>':'')+'</i>').join('')
}
function scene(){
 const q=current(),p=q.place,n=q.n,box=$('objects'),allow=!exam&&!locked;
 let allHere=queue.filter(x=>x.place===p).length,won=hist.filter(x=>x.place===p&&x.ok).length;
 if(exam){box.innerHTML='<div class="feature">'+(q.half?n*2:n)+'</div><p>Écris ta réponse sans aide.</p>';return}
 if(p===0){
 box.innerHTML='<div class="pair"><div class="pile">'+items(n,'gem')+'</div><div class="pile '+(mirror?'appear':'')+'">'+(mirror?items(n,'gem'):'?')+'</div></div>'+(n>10?'<p>Un cristal marqué 10 vaut dix cristaux.</p>':'')+(allow?'<button id="mirror">'+(mirror?'Masquer le reflet':'Activer le miroir')+'</button>':'');
 if($('mirror'))$('mirror').onclick=()=>{mirror=!mirror;fx('mirror');scene()};return}
 if(p===2){share();return}
 let t='<div class="feature">'+(q.half?n*2:n)+'</div>';
 if(p===1)t+='<div class="bridge">'+Array.from({length:allHere},(_,j)=>'<i class="wood '+(j<won?'':'gone')+'"></i>').join('')+'</div>';
 if(p===3)t+='<div class="steps">'+Array.from({length:allHere},(_,j)=>'<b class="'+(j<won?'lit':'')+'">'+(j+1)+'</b>').join('')+'</div>';
 if(p===4)t+='<div class="chain">'+Array.from({length:allHere},(_,j)=>'<i class="link '+(j<won?'gone':'')+'"></i>').join('')+'</div>';
 t+='<p>'+won+' / '+allHere+' '+['','planches posées','','lanternes allumées','maillons ouverts'][p]+'</p>';
 box.innerHTML=t+(allow?'<button id="hint">Un indice</button>':'');
 if($('hint'))$('hint').onclick=()=>{help=true;fx('mirror');hint()}
}
function share(){
 let n=current().n,remaining=2*n-left-right;
 let hand=(k,v)=>'<div class="pile" id="pile'+k+'"><b>'+(k?'Rouge':'Bleu')+' · '+v+'</b>'+items(v,'coin')+(!locked?'<button data-give="'+k+'" '+(remaining===0||deal?'disabled':'')+'>Donner 1 pièce</button>':'')+'</div>';
 $('objects').innerHTML='<p><i class="coin"></i> Dans le coffre · '+remaining+'</p><div class="pair">'+hand(0,left)+hand(1,right)+'</div>'+(!locked?'<div class="row"><button id="auto" '+(deal?'disabled':'')+'>Distribuer par deux</button><button id="clear">Recommencer</button></div>':'')+(n>10?'<p>Une pièce marquée 10 vaut dix pièces.</p>':'');
 all('[data-give]').forEach(b=>b.onclick=()=>{if(deal||!remaining)return;let k=+b.dataset.give;k?right++:left++;share();toss(k);fx('coin');if(left+right===n*2&&left!==right)$('feedback').textContent='Les deux parts sont différentes. Recommence le partage.'});
 if($('clear'))$('clear').onclick=()=>{resetDeal();left=right=0;share();$('feedback').textContent=''};
 if($('auto'))$('auto').onclick=()=>{if(deal)return;left=right=0;$('feedback').textContent='';deal=setInterval(()=>{left++;right++;if(left>=n)resetDeal();share();toss(0);toss(1);if(left%3===1||!deal)fx('coin')},Math.max(58,Math.min(360,3400/n)));share()}
}
function toss(k){let el=$('pile'+k).querySelector('i:last-of-type');if(el&&!reduced)el.animate([{transform:'translate('+(k?'-':'')+'45px,-48px) rotateY(180deg)'},{transform:'none'}],{duration:280,easing:'ease-out'})}
function hint(){
 let q=current();$('feedback').textContent=q.half?'Cherche le même nombre à additionner deux fois pour obtenir '+2*q.n+'.':'Ajoute '+q.n+' à lui-même.';
 if(q.place===0){mirror=true;scene()}
 if(q.place===2)$('feedback').textContent='Donne une pièce à chacun, puis recommence jusqu’à vider le coffre.'
}
function display(){$('answer').textContent=answer||'?'}
function type(x){if(!playing||locked||$('confirm').open)return;if(x==='Effacer')answer='';else if(x==='⌫')answer=answer.slice(0,-1);else if(answer.length<3)answer=(answer==='0'?'':answer)+x;display();fx('tap')}
for(let v of ['1','2','3','4','5','6','7','8','9','Effacer','0','⌫']){let b=document.createElement('button');b.textContent=v;if(v==='⌫')b.setAttribute('aria-label','Effacer le dernier chiffre');b.onclick=()=>type(v);$('keys').append(b)}
$('check').onclick=()=>{
 if(!playing||locked)return;
 if(!answer){$('feedback').textContent='Entre ta réponse avec les chiffres.';return}
 let q=current(),ok=+answer===solution(q);
 if(!ok&&!exam&&tries++===0){help=true;answer='';display();hint();$('check').textContent='Réessayer';fx('error');return}
 quiet();locked=true;hist.push({...q,ok,help,answer});update();
 if(q.place===2)left=right=q.n;if(q.place===0)mirror=true;scene();
 $('keys').hidden=true;$('check').hidden=true;$('next').hidden=false;$('next').textContent=index===queue.length-1?'Voir mon trésor':'Continuer';
 $('feedback').className=ok&&!exam?'good':'';
 $('feedback').textContent=exam?'Réponse enregistrée.':(ok?'Bravo ! ':'La réponse est '+solution(q)+'. ')+equation(q);
 fx(exam?'tap':ok?'yes':'error');if(ok&&!exam)rain(5);$('next').focus({preventScroll:true})
};
$('next').onclick=()=>{if(!locked)return;if(++index<queue.length)loadQ();else finish()};
document.addEventListener('keydown',e=>{if(!playing||$('confirm').open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();type(e.key==='Backspace'?'⌫':e.key)}
 if(e.key==='Enter'&&!e.repeat&&(!e.target.matches('button')||e.target.closest('#keys'))){e.preventDefault();$(locked?'next':'check').click()}
});
function fmt(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function tick(){if(playing&&timed&&!$('confirm').open){elapsed=Math.floor((Date.now()-t0)/1000);$('clock').textContent=fmt(elapsed)}}
setInterval(tick,500);
let pauseTime=0;
$('leave').onclick=()=>{pauseTime=Date.now();$('confirm').showModal()};
$('confirm').onclose=()=>{t0+=Date.now()-pauseTime};
$('resume').onclick=()=>$('confirm').close();
$('quit').onclick=()=>{$('confirm').close();home()};
function home(){playing=false;quiet();screen('home');fx('tap')}
$('homeBtn').onclick=home;
$('again').onclick=()=>{exam=$('eval').checked;start(series(mode,level))};
$('retry').onclick=()=>{exam=false;start(hist.filter(x=>!x.ok||x.help).map(({place,n,half})=>({place,n,half})),true)};


const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio,sound=true;
function fx(k){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();audio.resume();
 const notes=({yes:[523,659,784],win:[392,523,659,784,1047],error:[247,196],mirror:[659,988,1318],coin:[1175,1568],start:[392,494,587]})[k]||[440];
 notes.forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.105;o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.1,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+(k==='tap'?.09:.52));o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.54)})
}
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'×♫';$('sound').setAttribute('aria-pressed',sound);if(!sound)audio?.suspend();else fx('tap')};
$('listen').hidden=!window.speechSynthesis;
$('listen').onclick=()=>{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance($('ask').textContent);u.lang='fr-FR';u.rate=.86;speechSynthesis.speak(u)};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
function rain(n){if(reduced)return;while(n--){let c=document.createElement('i');c.className='coin fall';c.style.left=rand(96)+'vw';c.style.animationDelay=rand(700)+'ms';document.body.append(c);setTimeout(()=>c.remove(),2600)}}
function ranking(add=false){
 let key='royaume-'+[mode,level,+exam].join('-'),list=[];
 try{list=JSON.parse(localStorage.getItem(key)||'[]').filter(a=>names.includes(a.name)&&Number.isInteger(a.score)&&a.score>=0&&a.score<=100)}catch{list=[]}
 if(add){list.push({name:$('name').value,score:Math.round(100*earned()/(2*hist.length))});list.sort((a,b)=>b.score-a.score);list=list.slice(0,5);
 try{localStorage.setItem(key,JSON.stringify(list))}catch{$('ranking').textContent='Enregistrement local indisponible.';return}
 $('record').disabled=true}
 $('ranking').innerHTML=list.length?'Meilleurs scores sur cet appareil'+list.map(a=>'<p>'+a.name+'<b>'+a.score+' %</b></p>').join(''):''
}
$('record').onclick=()=>ranking(true);
const correction=q=>promptFor(q)+' '+solution(q)+'  ('+equation(q)+')';
function finish(){
 tick();playing=false;quiet();screen('result');let pct=Math.round(50*earned()/hist.length),review=hist.filter(q=>!q.ok||q.help);
 $('award').textContent=levels[level]+' · '+(practice?'Révision':exam?'Évaluation':'Entraînement');
 $('headline').textContent=pct===100?'Le trésor est à toi !':pct>=70?'Médaille d’argent':'Fin de la quête';
 $('numbers').textContent=earned()+' / '+hist.length*2+' pièces · '+pct+' %'+(timed?' · '+fmt(elapsed):'');
 $('marks').innerHTML=[false,true].map(h=>{let a=hist.filter(q=>q.half===h);return a.length?'<p>'+(h?'Moitiés':'Doubles')+(h?' réussies':' réussis')+' · '+a.filter(q=>q.ok).length+' / '+a.length+'</p>':''}).join('')+(!exam?'<p>2 pièces par réussite, 1 avec indice ou au second essai.</p>':'')+review.map(q=>'<p>'+(!q.ok?'Ta réponse était '+q.answer+'. ':'Avec aide · ')+correction(q)+'</p>').join('');
 $('retry').hidden=!review.length;$('save').hidden=practice;$('record').disabled=false;$('ranking').textContent='';if(!practice)ranking();fx('win');rain(28)
}
$('print').onclick=()=>{
 $('sheet').innerHTML='<h1>Mon bilan · '+titles[mode]+'</h1><p>'+levels[level]+' · '+$('numbers').textContent+'</p>'+hist.map(q=>'<div>'+correction(q)+' — '+(q.ok?q.help?'Avec aide':'Réussi':'Réponse donnée · '+q.answer)+'</div>').join('')+'<section><h1>Doubles et moitiés · CE1</h1><p>Prénom ____________________ Date ____________</p>'+shuffle(hist).map(q=>'<div>'+promptFor(q)+' __________</div>').join('')+'</section>';window.print()
};
const canvas=$('magic'),ctx=canvas.getContext('2d'),flies=all('.fly');canvas.width=1672;canvas.height=941;
let last=0;
function frame(t){
 requestAnimationFrame(frame);if(playing||t-last<48)return;last=t;
 let f=Math.floor(t/105)%9;for(let el of flies)el.style.backgroundPosition=f%3*50+'% '+Math.floor(f/3)*50+'%';
 if($('home').hidden)return;
 ctx.clearRect(0,0,1672,941);
 for(let [x,y,h] of [[704,425,164],[935,625,186]]){
 for(let j=0;j<28;j++){let v=(t*.0011+j*.371)%1;ctx.fillStyle='rgba(212,249,255,'+.17*Math.sin(v*Math.PI)+')';ctx.fillRect(x+Math.sin(j*72)*17,y+h*v,1.8,18)}
 }
 for(let i=0;i<34;i++){let x=i<18?1390+Math.sin(i*31)*96:1610+Math.cos(i*36)*26,y=i<18?784+Math.sin(i*7)*44:655-(t*.04+i*23)%95;
 let s=1+Math.sin(i*35+t*.004);ctx.fillStyle='rgba(255,224,127,'+s*.46+')';ctx.fillRect(x-s*3,y,s*6,1.6);ctx.fillRect(x,y-s*3,1.6,s*6)}
}
if(!reduced)requestAnimationFrame(frame);

