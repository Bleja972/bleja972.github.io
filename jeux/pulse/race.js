const grades=['CE2','CM1','CM2'],modes=['Multiplications','Divisions','Mélange'],all=Array.from({length:10},(_,i)=>i+1),lanes=[...$('choices').children];
let grade=Math.max(0,grades.indexOf(new URLSearchParams(location.search).get('niveau')?.toUpperCase())),mode=2,tables=[...all],audio,sound=true,playing=false,remaining,next,points,hits,tries,run,best,answer,deck=[],prev='',tick=0;
function tone(freq,end,duration,vol=.065){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(audio.destination);o.start();o.stop(t+duration)
}
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Son activé':'Son coupé';tone(440,880,.14)};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
function panel(id){
 $('overlay').hidden=!id;for(let s of ['menu','stop','results'])$(s).hidden=id!==s;
 $('race').hidden=!playing;$('pause').hidden=!!id;$('ranking').hidden=id!=='menu';landscape()
}
function setup(){
 for(let [name,active] of [['grades',[grade]],['modes',[mode]],['tables',tables.map(n=>n-1)]]){
 [...$(name).children].forEach((el,i)=>el.setAttribute('aria-pressed',active.includes(i)))
 }
 $('all').textContent=tables.length===10?'Tout désélectionner':'Tout sélectionner';$('go').disabled=$('ranking').disabled=!tables.length
}
all.forEach(n=>{let b=document.createElement('button');b.textContent=n;$('tables').append(b)});
for(let name of ['grades','modes','tables'])[...$(name).children].forEach((el,i)=>el.onclick=()=>{
 if(name==='grades')grade=i;else if(name==='modes')mode=i;else tables=tables.includes(i+1)?tables.filter(n=>n!==i+1):tables.concat(i+1).sort((a,b)=>a-b);
 setup();tone(420,650,.08)
});
$('all').onclick=()=>{tables=tables.length===10?[]:[...all];setup()};setup();
function random(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function ask(){
 if(!deck.length)deck=shuffle(tables.flatMap(a=>all.flatMap(b=>(mode===2?[0,1]:[mode]).map(op=>({a,b,op})))));
 if(JSON.stringify(deck.at(-1))===prev)deck.unshift(deck.pop());
 let q=deck.pop();prev=JSON.stringify(q);let {a,b,op}=q;
 answer=op?b:a*b;
 $('question').textContent=op?(a*b)+' ÷ '+a+' = ?':a+' × '+b+' = ?';
 let options=[answer],delta=op?1:a;
 let pool=shuffle([-1,1,-2,2,-3,3].map(d=>answer+d*delta).filter(v=>v>0&&v<=(op?10:100)));
 if(grade===2&&!op)pool.unshift(...shuffle([answer-1,answer+1].filter(n=>n>0&&n<=100)));
 if(grade===0)pool=shuffle(pool.concat(op?all:all.map(n=>n*a)));
 for(let val of pool)if(options.length<3&&!options.includes(val))options.push(val);
 shuffle(options);lanes.forEach((b,i)=>{b.className='';b.dataset.value=options[i];b.innerHTML=options[i]+'<small>'+['←','↑','→'][i]+'</small>'});
 next=0;$('feedback').textContent=''
}
function hud(){
 $('pts').textContent=String(points).padStart(4,'0');$('streak').textContent='× '+run;
 $('time').textContent='0:'+String(Math.ceil(remaining/1000)).padStart(2,'0');if(remaining>59000)$('time').textContent='1:00';
 $('fill').style.width=remaining/600+'%';
}
function start(){
 points=hits=tries=run=best=0;deck=[];remaining=60000;aim=pos=0;speed=2;playing=true;paused=false;panel('');ask();hud();tick=performance.now();tone(140,1060,.46)
}
function update(){
 if(!playing||paused)return;
 let now=performance.now(),dt=now-tick;tick=now;remaining=Math.max(0,remaining-dt);
 if(next){next-=dt;if(next<=0)ask()}
 hud();if(!remaining){playing=false;speed=1;tone(800,200,.55);scores(true)}
}
setInterval(update,40);
function choose(i){
 update();if(!playing||paused||next)return;
 aim=i-1;tries++;let ok=+lanes[i].dataset.value===answer;
 lanes.forEach(b=>{if(+b.dataset.value===answer)b.className='yes'});
 if(ok){
 hits++;run++;best=Math.max(best,run);let gain=100+10*Math.min(run-1,10);points+=gain;pulse=1;speed=2+Math.min(run,10)*.24;
 $('feedback').textContent='+'+gain+' pts';tone(420+run*8,1050,.24);next=460
 }else{
 run=0;speed=1;lanes[i].className='no';$('feedback').textContent=$('question').textContent.replace('?',answer);tone(220,65,.4);next=1250
 }
 hud()
}
lanes.forEach((b,i)=>b.onclick=()=>choose(i));
function pause(){if(!playing||paused)return;update();if(!playing)return;paused=true;panel('stop')}
$('pause').onclick=pause;$('resume').onclick=()=>{panel('');tick=performance.now();paused=false};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{if(e.repeat||!playing)return;
 if(e.key==='Escape'||e.key===' '){e.preventDefault();if(paused)$('resume').click();else pause();return}
 let i=['ArrowLeft','ArrowUp','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();choose(i)}
});
const key=()=>['pulse1',grade,mode,...tables].join('-');let fallback={};
function read(){try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return fallback[key()]||[]}}
function board(list){
 $('rows').replaceChildren();list.forEach((r,i)=>{let tr=$('rows').insertRow();for(let value of [String(i+1).padStart(2,'0'),r.tag,r.hits+' / '+r.tries,r.points])tr.insertCell().textContent=value});
 $('note').textContent=list.length?'Les 5 meilleurs scores sur cet appareil pour ces réglages.':'Aucun score enregistré pour ces réglages.'
}
function scores(done){
 panel('results');$('context').textContent=grades[grade]+' · '+modes[mode]+' · '+(tables.length===10?'Tables 1 à 10':'Tables '+tables.join(', '));
 $('heading').textContent=done?'Arrivée !':'Classement';$('summary').hidden=!done;
 $('summary').innerHTML=done?'<strong>'+points+' pts</strong><br>'+hits+' sur '+tries+' · Série record × '+best:'';
 $('tag').value='';$('form').hidden=!done||!hits;$('again').textContent=done?'Rejouer':'Lancer la course';board(read())
}
$('form').onsubmit=e=>{
 e.preventDefault();let tag=$('tag').value.toUpperCase().replace(/[^A-ZÀ-ÖØ-Ý0-9]/g,'').slice(0,3);
 if(!tag){$('note').textContent='Entre une à trois lettres ou chiffres.';return}
 let row={tag,points,hits,tries},list=[...read(),row].sort((a,b)=>b.points-a.points||a.tries-b.tries).slice(0,5);board(list);
 if(!list.includes(row))$('note').textContent='Ton score est en dehors des cinq premières places.';
 try{localStorage.setItem(key(),JSON.stringify(list))}catch{fallback[key()]=list;$('note').textContent='Scores disponibles pendant cette visite.'}
 $('form').hidden=true
};
$('go').onclick=$('again').onclick=start;$('ranking').onclick=()=>scores(false);
$('back').onclick=$('quit').onclick=()=>{playing=paused=false;speed=1;aim=pos=0;panel('menu')};
