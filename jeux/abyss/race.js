const grades=['CE2','CM1','CM2'],modes=[tr('Multiplications'),tr('Divisions'),tr('Mélange')],all=Array.from({length:10},(_,i)=>i+1),lanes=[...$('choices').children];
let grade=Math.max(0,grades.indexOf(new URLSearchParams(location.search).get('niveau')?.toUpperCase())),mode=2,tables=[...all],audio,sound=true,playing=false,remaining,next,points,hits,tries,run,best,answer,deck=[],prev='',tick=0;
const clips={},voices=new Map();
let master,epoch=0;
function wake(){
 if(!sound||!window.AudioContext)return;
 if(!audio){
 audio=new AudioContext();master=audio.createDynamicsCompressor();master.threshold.value=-12;master.ratio.value=5;master.connect(audio.destination);
 for(let n of ['launch','motor','air','boost','pass','brake','whale','dolphin'])clips[n]=fetch(['whale','dolphin'].includes(n)?'https://bleja972-github-io.pages.dev/jeux/abyss/'+n+'.mp3':n==='air'?'https://bleja972-github-io.pages.dev/jeux/abyss/ambiance.mp3':n==='boost'?'https://bleja972-github-io.pages.dev/jeux/abyss/sonar.mp3':'https://bleja972-github-io.pages.dev/jeux/pulse/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).catch(()=>null)
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function cut(n){
 let v=voices.get(n);if(!v)return;
 v.g.gain.setTargetAtTime(0,audio.currentTime,.009);v.s.stop(audio.currentTime+.05);voices.delete(n)
}
function silence(){epoch++;for(let n of voices.keys())cut(n)}
async function fx(n,level,rate=1,pan=0,loop=false){
 if(!sound||document.hidden||paused)return;
 wake();let id=epoch,buf=await clips[n];if(!buf||id!==epoch||!sound||paused||document.hidden)return;
 cut(n);
 let s=audio.createBufferSource(),g=audio.createGain(),p=audio.createStereoPanner();
 s.buffer=buf;s.loop=loop;s.playbackRate.value=rate;g.gain.value=loop?0:level;
 p.pan.value=pan;s.connect(g).connect(p).connect(master);
 let v={s,g};voices.set(n,v);s.onended=()=>{if(voices.get(n)===v)voices.delete(n)};
 s.start();if(loop)drive()
}
function drive(){
 if(!audio)return;
 let t=audio.currentTime;
 for(let n of ['motor','air']){
 let v=voices.get(n);if(!v)continue;
 v.s.playbackRate.setTargetAtTime(n==='motor'?.65+speed*.158:.91+speed*.04,t,.28);
 v.g.gain.setTargetAtTime(n==='motor'?.035+speed*.01:.35+speed*.025,t,.26)
 }
}
function engines(){fx('motor',.3,1,0,true);fx('air',.14,1,0,true)}
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?tr('Son activé'):tr('Son coupé');silence();if(sound&&playing&&!paused)engines();else if(sound&&!paused)fx('pass',.19,1.35)};
document.addEventListener('pointerdown',wake,{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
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
 $('all').textContent=tables.length===10?tr('Tout désélectionner'):tr('Tout sélectionner');$('go').disabled=$('ranking').disabled=!tables.length
}
all.forEach(n=>{let b=document.createElement('button');b.textContent=n;$('tables').append(b)});
for(let name of ['grades','modes','tables'])[...$(name).children].forEach((el,i)=>el.onclick=()=>{
 if(name==='grades')grade=i;else if(name==='modes')mode=i;else tables=tables.includes(i+1)?tables.filter(n=>n!==i+1):tables.concat(i+1).sort((a,b)=>a-b);
 setup();fx("pass",.13,1.6)
});
$('all').onclick=()=>{tables=tables.length===10?[]:[...all];setup()};setup();
function random(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function ask(){
 if(!deck.length)deck=shuffle(tables.flatMap(a=>all.flatMap(b=>(mode===2?[0,1]:[mode]).map(op=>({a,b,op})))));
 if(JSON.stringify(deck.at(-1))===prev)deck.unshift(deck.pop());
 let q=deck.pop();prev=JSON.stringify(q);let {a,b,op}=q;
 let hole=grade>0&&!op&&Math.random()<(grade===1?.33:.5);answer=op||hole?b:a*b;
 $('question').textContent=hole?a+' × ? = '+(a*b):op?(a*b)+' ÷ '+a+' = ?':a+' × '+b+' = ?';
 let options=[answer],delta=op||hole?1:a;
 let pool=shuffle([-1,1,-2,2,-3,3].map(d=>answer+d*delta).filter(v=>v>0&&v<=(op||hole?10:100)));
 if(grade===2&&!op&&!hole)pool.unshift(...shuffle([answer-1,answer+1].filter(n=>n>0&&n<=100)));
 if(grade===0)pool=shuffle(pool.concat(op?all:all.map(n=>n*a)));
 for(let val of pool)if(options.length<3&&!options.includes(val))options.push(val);
 shuffle(options);lanes.forEach((b,i)=>{b.className='';b.dataset.value=options[i];b.innerHTML=options[i]+'<small>'+['←','↑','→'][i]+'</small>'});
 next=0;$('feedback').textContent=''
}
function hud(){
 $('pts').textContent=String(points).padStart(4,'0');$('streak').textContent='× '+run;
 let goal=10+grade*5;
 $('time').textContent=hits+' / '+goal;
 $('fill').style.width=100*hits/goal+'%';
}
function start(){
 points=hits=tries=run=best=0;seaStart=clock;lastCue=-1;deck=[];remaining=60000;aim=pos=0;speed=2;playing=true;paused=false;panel('');ask();hud();tick=performance.now();silence();engines();fx("boost",.42,.85)
}
function update(){
 if(!playing||paused)return;
 let now=performance.now(),dt=now-tick;tick=now;
 if(next){next-=dt;if(next<=0){if(hits>=10+grade*5)remaining=0;else ask()}}
 hud();if(!remaining){playing=false;speed=1;silence();fx("pass",.6,.72);scores(true)}
}
setInterval(update,40);
function choose(i){
 update();if(!playing||paused||next)return;
 if(aim!==i-1)fx("pass",.38,1.1,(i-1-aim)*.43);aim=i-1;tries++;let ok=+lanes[i].dataset.value===answer;
 lanes.forEach(b=>{if(+b.dataset.value===answer)b.className='yes'});
 if(ok){
 hits++;run++;best=Math.max(best,run);let gain=100+10*Math.min(run-1,10);points+=gain;pulse=1;speed=1.3+Math.min(run,10)*.08;
 $('feedback').textContent='+'+gain+ tr(' pts · +1 perle');cut("brake");fx("boost",.54,1+Math.min(run,10)*.04,aim*.24);drive();next=750
 }else{
 run=0;speed=1;lanes[i].className='no';$('feedback').textContent=$('question').textContent.replace('?',answer);cut("boost");fx("pass",.45,.65);drive();next=1250
 }
 hud()
}
lanes.forEach((b,i)=>b.onclick=()=>choose(i));
function pause(){if(!playing||paused)return;update();if(!playing)return;paused=true;silence();panel('stop')}
$('pause').onclick=pause;$('resume').onclick=()=>{panel('');tick=performance.now();paused=false;engines()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{if(e.repeat||!playing)return;
 if(e.key==='Escape'||e.key===' '){e.preventDefault();if(paused)$('resume').click();else pause();return}
 let i=['ArrowLeft','ArrowUp','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();choose(i)}
});
const key=()=>['abyss1',grade,mode,...tables].join('-');let fallback={};
function read(){try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return fallback[key()]||[]}}
function board(list){
 $('rows').replaceChildren();list.forEach((r,i)=>{let tr=$('rows').insertRow();for(let value of [String(i+1).padStart(2,'0'),r.tag,r.hits+' / '+r.tries,r.points])tr.insertCell().textContent=value});
 $('note').textContent=list.length?tr('Les 5 meilleurs scores sur cet appareil pour ces réglages.'):tr('Aucun score enregistré pour ces réglages.')
}
function scores(done){
 panel('results');$('context').textContent=tr(grades[grade])+' · '+modes[mode]+' · '+(tables.length===10?tr('Tables 1 à 10'):tr('Tables')+' '+tables.join(', '));
 $('heading').textContent=done?tr('Cité atteinte !'):tr('Classement');$('summary').hidden=!done;
 $('summary').innerHTML=done?'<strong>'+points +tr(' pts')+'</strong><br>'+hits+tr(' sur ')+tries+tr(' · Série record × ')+best:'';
 $('tag').value='';$('form').hidden=!done||!hits;$('again').textContent=done?tr('Rejouer'):tr('Plonger');board(read())
}
$('form').onsubmit=e=>{
 e.preventDefault();let tag=$('tag').value.toUpperCase().replace(/[^\p{L}0-9]/gu,'').slice(0,3);
 if(!tag){$('note').textContent=tr('Entre une à trois lettres ou chiffres.');return}
 let row={tag,points,hits,tries},list=[...read(),row].sort((a,b)=>b.points-a.points||a.tries-b.tries).slice(0,5);board(list);
 if(!list.includes(row))$('note').textContent=tr('Ton score est en dehors des cinq premières places.');
 try{localStorage.setItem(key(),JSON.stringify(list))}catch{fallback[key()]=list;$('note').textContent=tr('Scores disponibles pendant cette visite.')}
 $('form').hidden=true
};
$('go').onclick=$('again').onclick=start;$('ranking').onclick=()=>scores(false);
$('back').onclick=$('quit').onclick=()=>{silence();playing=paused=false;speed=1;aim=pos=0;panel('menu')};
requestAnimationFrame(frame)
