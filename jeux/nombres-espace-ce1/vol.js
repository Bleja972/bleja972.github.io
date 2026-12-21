(()=>{'use strict';
const $=x=>document.getElementById(x), rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
let i=0;
const names={mn1:'MN1 • Dénombrer',mn2:'MN2 • Comparer',mn3:'MN3 • Ranger',mn4:'MN4 • Lire / écrire',mn5:'MN5 • Dictée',mn6:'MN6 • Compter',mn7:'MN7 • Composer / décomposer',mn8:'MN8 • Pair / impair',mn9:'MN9 • Suites'};
const one=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
function two(n){
  if(n<17)return one[n];
  if(n<20)return 'dix-'+one[n-10];
  if(n<70){
    let t=Math.floor(n/10),u=n%10,b={2:'vingt',3:'trente',4:'quarante',5:'cinquante',6:'soixante'}[t];
    if(u===0)return b;
    if(u===1)return b+' et un';
    return b+'-'+one[u];
  }
  if(n<80){
    if(n===71)return 'soixante et onze';
    return 'soixante-'+two(n-60);
  }
  if(n===80)return 'quatre-vingts';
  return 'quatre-vingt-'+two(n-80);
}
function fr(n){if(n===1000)return 'mille';
  if(n<100)return two(n);
  if(n===100)return 'cent';
  if(n<200){
    const r=n-100;
    return r===0?'cent':'cent-'+two(r).replace(/-/g,'-');
  }
  let h=Math.floor(n/100),r=n%100;
  let s=one[h]+'-cent';
  if(r===0)return s+'s';
  return s+'-'+two(r);
}
let audioCtx, muted = false;
function audioStart(){if(muted)return null;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}catch{return null}}
function beep(freq,dur,type='sine',gain=.07,delay=0,slide=0){const a=audioStart();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(35,freq+slide),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function sound(kind){if(kind==='good'){beep(490,.12,'triangle',.055);beep(740,.14,'sine',.065,.105);beep(988,.2,'triangle',.055,.22)}else if(kind==='bad'){beep(235,.16,'sawtooth',.035,0,-105);beep(140,.2,'triangle',.043,.14,-60)}else if(kind==='end'){[440,587,740,988].forEach((f,i)=>beep(f,.15,'triangle',.065,i*.105))}else beep(360,.08,'sine',.033,0,105)}
const canvas=$('stars'),ctx=canvas.getContext('2d');if(ctx&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){let stars=[],w=0,h=0;function resize(){w=canvas.width=window.innerWidth;h=canvas.height=window.innerHeight;stars=Array.from({length:Math.min(95,Math.max(25,Math.floor(w*h/11000)))},()=>({x:Math.random()*w,y:Math.random()*h,r:.4+Math.random()*1.25,s:.15+Math.random()*.45,p:Math.random()*6.28}))}window.addEventListener('resize',resize,{passive:true});resize();function draw(now){ctx.clearRect(0,0,w,h);stars.forEach(s=>{s.y+=s.s;if(s.y>h+3)s.y=-3;const alpha=.18+.35*(1+Math.sin(now*.001+s.p))/2;ctx.fillStyle=`rgba(118,232,255,${alpha})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});requestAnimationFrame(draw)}requestAnimationFrame(draw)} 
const planets=['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune','Pluton'];
const q=s=>[...$('exercise').querySelectorAll(s)],mix=a=>{a=[...a];for(let j=a.length-1;j;j--){let k=rnd(0,j);[a[j],a[k]]=[a[k],a[j]]}return a};
const list=(n,f)=>Array.from({length:n},(_,j)=>f(j)),pick=a=>a[rnd(0,a.length-1)],digits=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
const labels=['centaines','dizaines','unités'];
const grid=n=>n===1000?'1 millier = 10 centaines':digits(n).map((v,j)=>v+' '+labels[j].replace(/s$/,v===1?'':'s')).join(' · ');
let tasks,history,attempt,helped,closed,active,original;
function stop(){window.speechSynthesis?.cancel()}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'♫ Son coupé':'♫ Son activé';$('sound').setAttribute('aria-pressed',String(!muted));sound('tap')};
function menu(){stop();$('flight').hidden=true;$('menu').hidden=false;document.querySelector('[data-s="'+original+'"]')?.focus({preventScroll:true});window.scrollTo(0,0)}
$('back').onclick=menu;
function launch(key){
original=key;let n=Number(key.slice(2)),len=n===7?18:8;
let seeds=mix([rnd(101,199),rnd(2,9)*100,rnd(2,9)*100+rnd(1,9),rnd(21,99)*10,rnd(301,699),rnd(700,899),rnd(900,999),1000]);
tasks=key==='eval'?mix(list(9,j=>({n:j+1,k:j===6?rnd(0,17):rnd(0,7),value:seeds[j%8]}))):list(len,k=>({n,k,value:seeds[k%8]}));
begin(tasks)}
function begin(a){tasks=a;i=0;history=[];$('menu').hidden=true;$('flight').hidden=false;sound('tap');render()}
document.querySelectorAll('#sky button').forEach(b=>b.onclick=()=>launch(b.dataset.s));
const input=(j=0,label='Ta réponse')=>'<input type="text" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="'+label+'" placeholder="?" data-index="'+j+'">';
const big=t=>'<div class="big">'+t+'</div>';
function numeric(t,h,answers,hint,why){
return {t,h:h+(answers.length===1?input():''),hint,why,solution:answers.join(' · '),read(){
let a=q('input');if(a.some(e=>!/^\d+$/.test(e.value.trim())))return null;
let ok=true;a.forEach((e,j)=>{let hit=+e.value===answers[j];e.classList.toggle('exact',hit);e.classList.toggle('miss',!hit);ok=ok&&hit});return ok}}}
function choose(t,h,choices,correct,hint,why){
let value;return {t,h:h+'<div class="pick">'+choices.map((x,j)=>'<button data-pick="'+j+'" aria-pressed="false">'+x+'</button>').join('')+'</div>',hint,why,solution:correct,setup(){value=undefined;q('[data-pick]').forEach((b,j)=>b.onclick=()=>{value=choices[j];q('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sound('tap')})},read:()=>value===undefined?null:value===correct}}
function exercise({n,k,value:v}){
if(n===1){
let num=pick([rnd(1,6)*100+rnd(1,9),rnd(11,69)*10,rnd(121,699),rnd(301,799)]);
let parts=digits(num),blocks=mix(parts.flatMap((count,j)=>list(count,()=>'<button class="block t'+j+'" aria-label="'+['Plaque de 100','Barre de 10','Cube unité'][j]+'" aria-pressed="false"></button>')));
let x=numeric('Combien y a-t-il en tout ?', '<div class="material">'+blocks.join('')+'</div><p>Touche les pièces déjà comptées pour les marquer.</p>',[num],'Une plaque vaut 100, une barre vaut 10 et un cube vaut 1.',grid(num)+' = '+num);
x.setup=()=>q('.block').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));sound('tap')});return x
}
if(n===2){
let a=rnd(101,989),j=k%3,d=digits(a),e=[...d];e[j]=d[j]===9?8:d[j]+1;
if(j<2)e[2]=9-d[2];let b=+e.join(''),correct=Math.max(a,b);
return choose('Clique sur le plus grand nombre.','',mix([a,b]),correct,'Compare les centaines, puis les dizaines, puis les unités. Arrête-toi à la première différence.','Au rang des '+labels[j]+', '+Math.max(d[j],e[j])+' est plus grand que '+Math.min(d[j],e[j])+'. Donc '+correct+' > '+Math.min(a,b)+'.')
}
if(n===3){
let asc=k%2===0,base=rnd(1,8)*100,nums=mix([base+9,base+90,base+19,base+91,base+100]),target=[...nums].sort((a,b)=>asc?a-b:b-a),order=[];
return {t:'Range du '+(asc?'plus petit au plus grand.':'plus grand au plus petit.'),h:'<div class="pick">'+nums.map(x=>'<button data-num="'+x+'">'+x+'</button>').join('')+'</div><div id="docks"></div><button id="undo">Annuler le dernier choix</button>',setup(){order.length=0;let draw=()=>{$('docks').innerHTML=target.map((_,j)=>'<b>'+ (order[j]??'·')+'</b>').join(asc?' ‹ ':' › ');q('[data-num]').forEach(b=>b.disabled=order.includes(+b.dataset.num))};q('[data-num]').forEach(b=>b.onclick=()=>{order.push(+b.dataset.num);draw();sound('tap')});$('undo').onclick=()=>{order.pop();draw()};draw()},read:()=>order.length<5?null:order.join()===target.join(),hint:'Commence par '+target[0]+'. Regarde ensuite les dizaines des nombres restants.',solution:target.join(asc?' < ':' > '),why:'À centaines égales, compare les dizaines, puis les unités.'}
}
if(n===4){
if(k%2===0)return numeric('Écris ce nombre en chiffres.',big(fr(v)),[v],'Repère les centaines. Si une colonne est vide, écris 0.',grid(v));
let others=[v===1000?100:v+1,v===1000?900:v-10];return choose('Retrouve ce nombre en lettres.',big(v),mix([v,...others].map(fr)),fr(v),grid(v),v+' s’écrit « '+fr(v)+' ».')
}
if(n===5){
let x=numeric('Écris le nombre que tu entends.','<div class="pick"><button id="say">▶ Écouter</button><button id="slow">Écouter lentement</button></div><p id="radio"></p>',[v],'Réécoute lentement. Écris un zéro si tu n’entends aucune dizaine.',fr(v)+' = '+v);
x.setup=()=>{let fallback=()=>{if($('radio'))$('radio').textContent='Lecture de secours · '+fr(v)};
function say(rate){stop();if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();let u=new SpeechSynthesisUtterance(fr(v).replaceAll('-',' '));u.lang='fr-FR';u.rate=rate;u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)&&active===x)fallback()};speechSynthesis.speak(u)}
$('say').onclick=()=>say(.9);$('slow').onclick=()=>say(.58);say(.9)};return x
}

if(n===6||n===9){
let step=(n===6?[1,10,100,1,10,100,10,1]:[2,3,5,10,2,3,5,10])[k%8],dir=k<4?1:-1,start=rnd(100,1000-step*7),vals=list(8,j=>start+(dir===1?j:7-j)*step),holes=n===6?[1,3,4,6]:[2,4,5,7];
let op=(dir>0?'Ajoute ':'Retire ')+step,seq='<div class="track">'+vals.map((a,j)=>holes.includes(j)?input(j,'Case '+(j+1)):'<b>'+a+'</b>').join('')+'</div>';
return numeric(n===6?op+' à chaque étape.':'Trouve la règle et complète la suite.',seq,holes.map(j=>vals[j]),n===6?'Pars de la case juste avant le trou. '+op+'.':'Compare les deux premiers nombres. '+op+' à chaque fois.',op+' à chaque étape. '+vals.join(' → '))
}
if(n===7){
if(k<8){
let a=rnd(101,999),parts=digits(a).map((d,j)=>d*[100,10,1][j]);
return numeric('Décompose ce nombre en addition.',big(a)+'<div class="columns">'+labels.map((l,j)=>'<label>'+l+input(j,l)+'</label>').join(' + ')+'</div>',parts,'Écris la valeur de chaque chiffre. Pour 352, on écrit 300 + 50 + 2.',a+' = '+parts.join(' + '))
}
let h=rnd(1,6),d=k%2?rnd(11,29):rnd(2,9),u=rnd(2,9),a=h*100+d*10+u;
return numeric('Quel nombre formes-tu ?',big(h+' centaine'+(h===1?'':'s')+' · '+d+' dizaines · '+u+' unités'),[a],'10 dizaines valent 1 centaine. Regroupe les dizaines par paquets de 10.',h*100+' + '+d*10+' + '+u+' = '+a)
}
let a=k<3?rnd(10,49):rnd(100,999),last=a%10;
let x=choose('Ce nombre est-il pair ou impair ?',big(a)+'<div id="pairs"></div>',['Pair','Impair'],last%2?'Impair':'Pair','Regarde le chiffre des unités et groupe les unités par deux.',last+' unité'+(last===1?'':'s')+' : '+(last%2?'il reste une unité seule.':'aucune unité ne reste seule.'));
x.show=()=>{$('pairs').innerHTML=last?list(Math.ceil(last/2),j=>'<b>'+(2*j+1<last?'● ●':'●')+'</b>').join(''):'0 unité'};return x
}
const notice=(msg,cls='')=>{$('notice').className=cls;$('notice').textContent=msg};
function render(){
stop();$('world').classList.remove('returning');let data=tasks[i],n=data.n;active=data.x||exercise(data);data.x=active;attempt=0;helped=false;closed=false;
$('station').textContent=names['mn'+n].slice(6);$('world').style.setProperty('--pos', [24,50,76][(n-1)%3]+'% '+[13,43,73][Math.floor((n-1)/3)]+'%');
$('world').textContent=planets[n-1];$('counter').textContent='Exercice '+(i+1)+' sur '+tasks.length;
$('score').textContent='Réussis · '+history.filter(h=>h.ok).length;
$('route').innerHTML=tasks.map((_,j)=>'<i class="'+(j<i?(history[j].ok?history[j].help?'aided':'won':'lost'):j===i?'now':'')+'"></i>').join('');
$('task').textContent=active.t;$('exercise').innerHTML=active.h;$('exercise').inert=false;
$('controls').hidden=false;$('verify').hidden=$('hint').hidden=false;$('next').hidden=true;$('verify').textContent='Vérifier';
notice('');active.setup?.();q('input').forEach(e=>{e.oninput=()=>{e.value=e.value.replace(/\D/g,'');e.classList.remove('exact','miss')};e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();let next=q('input').find(x=>!x.value);if(next)next.focus();else $('verify').click()}}});
$('task').focus({preventScroll:true});window.scrollTo(0,0)
}
$('hint').onclick=()=>{helped=true;active.show?.();notice(active.hint,'clue')};
$('verify').onclick=()=>{
if(closed)return;let ok=active.read();if(ok===null){notice('Complète ta réponse avant de vérifier.','clue');return}
if(!ok&&attempt++===0){helped=true;sound('bad');active.show?.();notice('Essaie encore. '+active.hint,'clue');$('verify').textContent='Vérifier à nouveau';return}
closed=true;stop();history.push({ok,help:helped,data:tasks[i]});$('exercise').inert=true;
$('score').textContent='Réussis · '+history.filter(h=>h.ok).length;
$('route').children[i].className=ok?(helped?'aided':'won'):'lost';
active.show?.();notice((ok?'Bravo ! ':'Réponse attendue : '+active.solution+'. ')+active.why,ok?'success':'review');
sound(ok?'good':'bad');$('verify').hidden=$('hint').hidden=true;$('next').hidden=false;$('next').textContent=i+1===tasks.length?'Mon bilan':'Suivant →';$('next').focus({preventScroll:true})
};
$('next').onclick=()=>{if(++i<tasks.length)return render();sound('end');$('exercise').inert=false;$('controls').hidden=true;notice('');
let alone=history.filter(h=>h.ok&&!h.help).length,assisted=history.filter(h=>h.ok&&h.help).length,missed=history.length-alone-assisted;
$('task').textContent='Bilan de la mission';$('counter').textContent='Parcours terminé';$('world').classList.add('returning');$('world').textContent='Retour sur Terre';
$('exercise').innerHTML='<div class="report">'+[alone,assisted,missed].map((v,j)=>'<div><strong>'+v+'</strong>'+['Sans aide','Avec aide','À revoir'][j]+'</div>').join('')+'</div><div class="log">'+history.map((h,j)=>'<p><span>'+(j+1)+' · '+names['mn'+h.data.n].slice(6)+'</span><b>'+(h.ok?h.help?'Avec aide':'Sans aide':'À revoir')+'</b></p>').join('')+'</div><div class="pick">'+(assisted+missed?'<button id="review">Revoir les exercices difficiles</button>':'')+'<button id="again">Nouvelle série</button></div>';
$('again').onclick=()=>launch(original);if($('review'))$('review').onclick=()=>begin(history.filter(h=>h.help||!h.ok).map(h=>h.data));window.scrollTo(0,0)
}
})();