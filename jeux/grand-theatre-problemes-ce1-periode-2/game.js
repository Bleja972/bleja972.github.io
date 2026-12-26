const $=id=>document.getElementById(id),all=data.flatMap(g=>g.problems),solved=new Set(),tried=new Set()
const clap=new Audio('applause.mp3'),curtain=new Audio('curtain.mp3')
clap.volume=.48;curtain.volume=.4
let idx=0,p,kind,typed='',mute=false,timer,entryTimer,shown=true
function play(a){if(mute)return;a.currentTime=0;a.play().catch(()=>{})}
const plain=s=>s.replace(/<[^>]*>/g,'')
data.forEach((g,j)=>{
 const o=document.createElement('optgroup');o.label='Atelier '+(j+1)+' · '+g.title
 g.problems.forEach((q,k)=>{let i=j*3+k;o.append(new Option((i+1)+' · '+['Mehdi et les billes','Louise et les billes','Lina et les billes','Le jeu de l’oie','Le marchand de glaces','La tirelire d’Iris','À l’arrêt de bus'][i]+(q.story.includes('J’en')?' · '+plain(q.story).split('J’en ')[1]:''),i))})
 $('pick').append(o)
})
const colors={orange:'#ce590d',blue:'#176499',green:'#107358',white:'#faf5e7',black:'#222126'}
function bar(x,c,width){let u=x.unknown&&!solved.has(idx);return '<div class="part '+c+(u?' unknown':'')+'" style="--color:'+colors[c]+';width:'+width+'%">'+(u?'?':x.n)+'</div>'}
function bars(){
 $('whole').textContent=p.whole
 $('total').innerHTML=bar({n:p.total,unknown:p.unknownTotal},'blue',100)
 $('parts').innerHTML=p.parts.map(x=>x.n?bar(x,x.color,100*x.n/p.total):'').join('')
 $('legend').innerHTML=p.parts.map(x=>'<span><i style="background:'+colors[x.color]+'"></i>'+x.label+(x.n?'':' · '+(x.unknown&&!solved.has(idx)?'?':'0'))+'</span>').join('')
}

const sets=['cour','classe','glace','iris','route'].map(name=>{let img=new Image();img.src=name+'.webp';return img})
function dress(reward=false){
 const c=$('cast'),done=solved.has(idx)
 clearTimeout(entryTimer)
 $('back').style.backgroundImage='url("'+sets[kind].src+'")'
 c.replaceChildren()
 if(still)return
 if(kind===1){
 c.innerHTML='<div class="board '+(done?'advance':'waiting')+'">'+Array.from({length:12},(_,i)=>'<span>'+(done||i<=2?33+i:'')+'</span>').join('')+'<i class="pawn"></i></div>'
 return
 }
 const plus=p.unknownTotal,first=plus?p.parts[0].n:p.total,last=p.answer
 const count=done?Math.max(first,last):first
 const groupCount=Math.ceil(count/10),cols=Math.min(groupCount,kind===4?3:4)
 const grid=document.createElement('div')
 grid.className='bundles'
 grid.style.setProperty('--cols',cols)
 grid.style.setProperty('--rows',Math.ceil(groupCount/cols))
 grid.style.setProperty('--space',kind===4?61:87)
 if(kind===4)c.innerHTML='<div class="bus '+(done?'':'parked')+'"><img src="p3.webp" alt="Bus"><b>'+(done?last:first)+' personnes</b></div>'
 c.append(grid)
 const pic=kind===0?0:kind-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let duration=0
 for(let j=0;j<count;j++){
 if(j%10===0){
 const box=document.createElement('div')
 box.className='bundle'+(j+10<=first?' ten':'')
 grid.append(box)
 }
 const el=document.createElement('span')
 el.className='unit'
 el.innerHTML=kind===4?'<svg viewBox="0 0 32 32"><circle cx="16" cy="8" r="7" fill="#ffdaac"/><path d="M3 31V25Q3 16 16 16T29 25V31Z" fill="'+['#74d6ff','#ff9664','#bce990'][j%3]+'"/></svg>':'<img alt="" src="p'+pic+'.webp">'
 grid.lastChild.append(el)
 if(done&&j>=Math.min(first,last)){
 const delay=plus?j-first:first-1-j
 duration=reduced?0:440+delay*65+620
 if(!reduced)el.animate(plus?[{transform:'translate(40cqw,-20cqh) rotate(250deg)',opacity:0},{transform:'none',opacity:1}]:[{transform:'none',opacity:1},{transform:'translate(34cqw,-40cqh) rotate(220deg)',opacity:0}],{delay:440+delay*65,duration:620,easing:'ease-in-out',fill:'both'})
 }
 }
 if(done){
 const finish=()=>{
 for(let el of [...grid.querySelectorAll('.unit')].slice(last))el.remove()
 for(let box of [...grid.children]){
 if(!box.children.length)box.remove()
 else box.classList.toggle('ten',box.children.length===10)
 }
 const size=Math.ceil(last/10)
 grid.style.setProperty('--cols',Math.min(size,cols))
 grid.style.setProperty('--rows',Math.ceil(size/cols))
 }
 if(duration)entryTimer=setTimeout(finish,duration+30);else finish()
 }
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
 kind=[0,0,0,1,2,3,4][i]
 $('story').innerHTML=p.story;$('question').textContent=p.question;$('pick').value=i
 $('plaque').textContent='CE1 · Période 2　✦　'+data[i<3?0:1].title+'　·　'+(i+1)+'/7'
 $('prev').disabled=!i;$('next').textContent=(i===2||i===6)?'Mon bilan':'Suivant →'
 $('status').textContent=solved.has(i)?'Bravo ! '+p.calc:'Problème '+(i+1)+' sur 7'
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
 solved.add(idx);$('status').textContent='Bravo ! '+p.calc;update();bars()
 dress(true)
 stopVoice();play(clap);$('pick').querySelectorAll('option')[idx].textContent='✓ '+$('pick').querySelectorAll('option')[idx].textContent
 if(!still)$('answer').animate([{scale:1},{scale:1.16},{scale:1}],{duration:550})
}
$('verify').onclick=verify
$('pick').onchange=e=>{show(+e.target.value);e.target.blur()}
$('prev').onclick=()=>show(idx-1)
$('next').onclick=()=>{
 if(idx!==2&&idx!==6)return show(idx+1)
 let g=idx===2?[0,1,2]:[3,4,5,6],n=g.filter(x=>solved.has(x)).length
 $('result').querySelector('h2').textContent=n===g.length?'Bravo, les artistes !':'Bilan de l’atelier'
 $('score').textContent=n+' sur '+g.length+' réussis · '+solved.size+' sur 7 au total'
 $('continue').textContent=idx===6?'Recommencer':'Atelier suivant'
 $('result').showModal()
}
$('backTo').onclick=()=>$('result').close()
$('continue').onclick=()=>{$('result').close();if(idx<6)return show(idx+1);solved.clear();tried.clear();for(let x of $('pick').options)x.textContent=x.textContent.replace('✓ ','');show(0)}
$('again').onclick=()=>scene()
$('toggle').onclick=()=>{shown=!shown;$('bars').hidden=!shown;$('toggle').textContent=shown?'Masquer les barres':'Afficher les barres'}
$('hint').onclick=()=>{
 if(!shown)$('toggle').click()
 $('status').textContent=p.unknownTotal?'Ajoute ce qui arrive à la quantité de départ.':'Retire du total ce qui a été perdu, vendu ou dépensé.'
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
  narrator.src='voix/'+queue.shift()+'.mp3'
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
const keyScene='theatre-ce1-p2-scene'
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

