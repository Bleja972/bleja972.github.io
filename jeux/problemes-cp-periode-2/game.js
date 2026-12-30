const $=id=>document.getElementById(id),all=data.flatMap(g=>g.problems),solved=new Set(),tried=new Set()
const clap=new Audio('https://bleja972-github-io.pages.dev/jeux/problemes-cp-periode-2/applause.mp3'),curtain=new Audio('https://bleja972-github-io.pages.dev/jeux/problemes-cp-periode-2/curtain.mp3')
clap.volume=.48;curtain.volume=.4
let idx=0,p,kind,typed='',mute=false,timer,entryTimer,shown=true
function play(a){if(mute)return;a.currentTime=0;a.play().catch(()=>{})}
const plain=s=>s.replace(/<[^>]*>/g,'')
data.forEach((g,j)=>{
 const o=document.createElement('optgroup');o.label='Atelier '+(j+1)+' · '+g.title
 g.problems.forEach((q,k)=>{let i=j*3+k;o.append(new Option((i+1)+' · '+plain(q.story).split('.')[0]+(q.story.includes('J’en')?' · '+plain(q.story).split('J’en ')[1]:''),i))})
 $('pick').append(o)
})
const colors={red:'#c3291b',yellow:'#f4c51f',pink:'#ae3568',mint:'#097462',orange:'#ce590d',blue:'#176499',green:'#107358',white:'#faf5e7',black:'#222126'}
function bar(x,c,width){let u=x.unknown&&!solved.has(idx);return '<div class="part '+c+(u?' unknown':'')+'" style="--color:'+colors[c]+';width:'+width+'%">'+(u?'?':x.n)+'</div>'}
function bars(){
 $('whole').textContent=p.whole
 $('total').innerHTML=bar({n:p.total,unknown:p.unknownTotal},'blue',100)
 $('parts').innerHTML=p.parts.map(x=>x.n?bar(x,x.color,100*x.n/p.total):'').join('')
 $('legend').innerHTML=p.parts.map(x=>'<span><i style="background:'+colors[x.color]+'"></i>'+x.label+(x.n?'':' · '+(x.unknown&&!solved.has(idx)?'?':'0'))+'</span>').join('')
}
function prop(id,cls='',delay=0){
 return '<div class="prop '+cls+'" style="--x:'+(-100*(id%3))+'%;--y:'+(-100*Math.floor(id/3))+'%;animation-delay:'+delay+'s"></div>'
}

const sets=['cirque','classe','village','jardin'].map(name=>{let img=new Image();img.src='https://bleja972-github-io.pages.dev/jeux/problemes-cp-periode-1/'+name+'.webp';return img})
function dress(reward=false){
 let c=$('cast'),html='',done=solved.has(idx)
 c.className='other';$('back').style.backgroundImage='url("'+sets[kind].src+'")'
 if(still){c.replaceChildren();return}
 const obj=(n,cls='')=>prop(n,'obj '+cls)
 if(kind===0){
 html=prop(6,'clown')
 for(let x of p.parts){
 let hidden=x.unknown&&!done
 html+='<div class="tray" style="--cols:'+Math.ceil(Math.sqrt(hidden?1:x.n))+'">'+(hidden?'<strong>?</strong>':Array.from({length:x.n},(_,j)=>prop(0,'ball tone-'+x.color,-.17*j)).join(''))+'</div>'
 }
 }else if(idx===7){
 html=p.parts.map((x,j)=>'<div class="price">'+obj(j)+'<span>'+x.n+' €</span></div>').join('')
 }else if(idx>=9&&idx<=11){
 const start=p.unknownTotal?p.parts[0].n:p.total
 html='<div class="track">'+Array.from({length:14},(_,j)=>'<b>'+(done||j+1===start?j+1:'')+'</b>').join('')+'<div class="token" style="--start:'+(start-1)+';--steps:'+Math.abs(p.answer-start)+';--delta:'+(p.answer-start)+'">'+obj(3)+'</div></div>'
 }else if(idx===15||idx===16){
 html='<div class="flock">'+Array.from({length:p.total},(_,j)=>obj(idx===15?7:8,j<p.parts[0].n?'':idx===15?'depart':'gain')).join('')+'</div>'
 }else{
 html='<div class="price">'+obj(4)+'<span>'+(idx===14?47:p.total)+' €</span></div><div class="price shift">'+(idx===14?'<strong>+</strong>':obj(({12:5,13:6,17:0})[idx]))+'<span>'+p.parts[1].n+' €</span></div>'
 }
 c.innerHTML=html
}
let transition=0
function scene(first=false){
 const id=++transition
 clearTimeout(timer);clearTimeout(entryTimer);if(still){$('opening').classList.remove('closed');dress();return};$('opening').classList.add('closed')
 if(!first&&!reading)play(curtain)
 timer=setTimeout(async()=>{await sets[kind].decode().catch(()=>{});if(id!==transition)return;dress();requestAnimationFrame(()=>{if(id===transition)$('opening').classList.remove('closed')})},first?110:340)
}
function show(i,first=false){
 if(i<0||i>=all.length)return
 stopVoice();clap.pause();idx=i;p=all[i];typed=solved.has(i)?String(p.answer):''
 kind=p.story.includes("clown")?0:i===15||i===16?3:i===7||i<12?1:2
 $('story').innerHTML=p.story;$('question').textContent=p.question;$('pick').value=i
 $('plaque').textContent='CP　·　Atelier '+(1+Math.floor(i/3))+'　✦　'+data[Math.floor(i/3)].title+'　·　'+(i%3+1)+'/3'
 $('prev').disabled=!i;$('next').textContent=i%3===2?'Mon bilan':'Suivant →'
 $('status').textContent=solved.has(i)?'Bravo ! C’est juste.':'Problème '+(i+1)+' sur 18'
 update();bars();scene(first)
}
function update(){
 $('answer').textContent=typed||'?'
 $('verify').disabled=solved.has(idx)
 for(let b of $('pad').children)b.disabled=solved.has(idx)
}
function enter(v){
 if(solved.has(idx))return
 typed=v==='⌫'?typed.slice(0,-1):v==='C'?'':typed.length<2?String(Number(typed+v)):v
 $('status').textContent='';update()
}
for(let v of '123456789C0⌫'){
 let b=document.createElement('button');b.textContent=v;b.onclick=()=>enter(v)
 if(v==='C')b.ariaLabel='Tout effacer';if(v==='⌫')b.ariaLabel='Effacer'
 $('pad').append(b)
}
function verify(){
 if(solved.has(idx))return
 if(!typed){$('status').textContent='Écris un nombre.';return}
 tried.add(idx)
 if(Number(typed)!==p.answer){typed='';update();$('status').textContent='Essaie encore. Observe les barres.';return}
 solved.add(idx);$('status').textContent='Bravo ! C’est juste.';update();bars()
 dress(true)
 stopVoice();play(clap);$('pick').querySelectorAll('option')[idx].textContent='✓ '+$('pick').querySelectorAll('option')[idx].textContent
 if(!still)$('answer').animate([{scale:1},{scale:1.16},{scale:1}],{duration:550})
}
$('verify').onclick=verify
$('pick').onchange=e=>{show(+e.target.value);e.target.blur()}
$('prev').onclick=()=>show(idx-1)
$('next').onclick=()=>{
 if(idx%3!==2)return show(idx+1)
 let g=[idx-2,idx-1,idx],n=g.filter(x=>solved.has(x)).length
 $('result').querySelector('h2').textContent=n===3?'Bravo, les artistes !':'Bilan de l’atelier'
 $('score').textContent=n+' sur 3 réussis · '+solved.size+' sur 18 au total'
 $('continue').textContent=idx===17?'Recommencer':'Atelier suivant'
 $('result').showModal()
}
$('backTo').onclick=()=>$('result').close()
$('continue').onclick=()=>{$('result').close();if(idx<17)return show(idx+1);solved.clear();tried.clear();for(let x of $('pick').options)x.textContent=x.textContent.replace('✓ ','');show(0)}
$('again').onclick=()=>scene()
$('toggle').onclick=()=>{shown=!shown;$('bars').hidden=!shown;$('toggle').textContent=shown?'Masquer les barres':'Afficher les barres'}
$('hint').onclick=()=>{
 if(!shown)$('toggle').click()
 $('status').textContent=p.unknownTotal?'Additionne les '+(p.parts.length===3?'trois':'deux')+' parties.':'Retire la partie connue du total.'
}
$('sound').onclick=()=>{mute=!mute;$('sound').textContent=mute?'Son coupé':'Son activé';if(mute){clap.pause();curtain.pause();stopVoice()}}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
const narrator=new Audio()
let reading=false
function stopVoice(){
 reading=false;narrator.pause();narrator.onended=null
 $('listen').textContent='▶ Écouter';$('listen').classList.remove('playing')
}
$('listen').onclick=()=>{
 if(reading)return stopVoice()
 if(mute)$('sound').click()
 clap.pause();curtain.pause()
 reading=true;$('listen').textContent='■ Arrêter';$('listen').classList.add('playing')
 const queue=sequences[idx].slice()
 function read(){
  if(!reading||!queue.length)return stopVoice()
  narrator.src='https://bleja972-github-io.pages.dev/jeux/problemes-cp-periode-2/voix/'+queue.shift()+'.mp3'
  narrator.onended=read
  narrator.play().catch(e=>{if(e.name!=='AbortError'){stopVoice();$('status').textContent='Lecture interrompue. Réessaie.'}})
 }
 read()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()})
document.onkeydown=e=>{
 if(e.target.tagName==='SELECT'||$('result').open||e.ctrlKey||e.altKey||e.metaKey)return
 let v=/^\d$/.test(e.key)?e.key:/^(Digit|Numpad)\d$/.test(e.code)?e.code.slice(-1):''
 if(v||e.key==='Backspace'||e.key==='Delete'){e.preventDefault();enter(v||'⌫')}
 if(e.key==='Enter'&&typed&&!solved.has(idx)){e.preventDefault();verify()}
}
let still=false
const keyScene='theatre-cp-scene'
function setScene(hide){
 still=hide
 document.querySelector('main').classList.toggle('still',hide)
 $('cast').hidden=hide;$('again').disabled=hide
 $('photo').textContent=hide?'Afficher la scène':'Masquer la scène'
 $('photo').setAttribute('aria-expanded',String(!hide))
 if(hide){curtain.pause();$('answer').getAnimations().forEach(a=>a.cancel())}
}
try{setScene(localStorage.getItem(keyScene)==='off')}catch{setScene(false)}
$('photo').onclick=()=>{
 setScene(!still);scene(true)
 try{localStorage.setItem(keyScene,still?'off':'on')}catch{}
}
const requested=Number(new URLSearchParams(location.search).get('probleme'))
show(Number.isInteger(requested)&&requested>=1&&requested<=all.length?requested-1:0,true)

