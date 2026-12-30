const $=id=>document.getElementById(id),all=data.flatMap(g=>g.problems),solved=new Set(),tried=new Set()
const clap=new Audio('https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/applause.mp3'),curtain=new Audio('https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/curtain.mp3')
clap.volume=.48;curtain.volume=.4
let idx=0,p,kind,typed='',mute=false,timer,entryTimer,shown=true
function play(a){if(mute)return;a.currentTime=0;a.play().catch(()=>{})}
const plain=s=>s.replace(/<[^>]*>/g,'')
data.forEach((g,j)=>{
 const o=document.createElement('optgroup');o.label='Atelier '+(j+1)+' · '+g.title
 g.problems.forEach((q,k)=>{let i=j*4+k;o.append(new Option((i+1)+' · '+q.name,i))})
 $('pick').append(o)
})
const colors={orange:'#ce590d',blue:'#176499',green:'#107358',white:'#faf5e7',black:'#222126'}
function bar(x,c,width){let u=x.unknown&&!solved.has(idx);return '<div class="part '+c+(u?' unknown':'')+'" style="--color:'+colors[c]+';width:'+width+'%">'+(u?'?':idx===23&&!solved.has(idx)?(x.n===148?'1 m 48 cm':'1 m 36 cm'):x.n)+'</div>'}
function bars(){
 $('whole').textContent=p.whole+' · '+p.unit
 $('total').innerHTML=bar({n:p.total,unknown:p.unknownTotal},'blue',100)
 $('parts').innerHTML=p.parts.map(x=>x.n?bar(x,x.color,Math.min(88,Math.max(12,100*x.n/p.total))):'').join('')
 $('legend').innerHTML=p.parts.map(x=>'<span><i style="background:'+colors[x.color]+'"></i>'+x.label+(x.n?'':' · '+(x.unknown&&!solved.has(idx)?'?':'0'))+'</span>').join('')
}

const sets=all.map(q=>{let im=new Image;im.src=(q.bg==='classe'?'https://bleja972-github-io.pages.dev/jeux/problemes-cp-periode-1/':'https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/')+q.bg+'.webp';return im})
function dress(reward=false){
 clearTimeout(entryTimer);const c=$('cast'),done=solved.has(idx),a=p.parts[0],b=p.parts[1]
 $('back').style.backgroundImage='url("'+sets[idx].src+'")'
 c.replaceChildren()
 if(still)return
 const photo=(v)=>'<img class="star" src="https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/'+v+'.webp" alt="">'
 const quantity=(n,label,src)=>{
 let count=Math.ceil(n/10),cols=Math.min(count,5)
 let html='<div class="lot"><strong>'+label+' · '+n+'</strong><div class="bundles" style="--space:65;--cols:'+cols+';--rows:'+Math.ceil(count/cols)+'">'
 for(let i=0;i<n;i+=10){
 html+='<div class="bundle '+(i+10<=n?'ten':'')+'">'
 for(let j=i;j<Math.min(n,i+10);j++)html+='<span class="unit" style="--d:'+Math.min(1,j*.012)+'s">'+(src==='person'?'<svg viewBox="0 0 32 32"><circle cx="16" cy="8" r="7" fill="#ffdaac"/><path d="M3 31V25Q3 16 16 16T29 25V31Z" fill="#74d6ff"/></svg>':'<img src="https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/'+src+'.webp" alt="">')+'</span>'
 html+='</div>'
 }
 return html+'</div></div>'
 }
 const badge=(s)=>'<b class="badge">'+s+'</b>'
 let html=''
 if(idx<8){
 let src=['p0','p1','p0','p2','person','person','person','person'][idx]
 let n=done?p.answer:[25,20,60,38,32,32,39,32][idx]
 let label=done?(idx===0||idx===2||idx===3||idx===23?'Au départ':idx===1?'À l’ouverture':'Maintenant'):['Maintenant','Restantes','Restantes','Restants','Au départ','Au départ','Maintenant','Adultes'][idx]
 html=(idx>3?photo('p3'):'')+quantity(n,label,src)
 }else if([12,13,14,15,16,18,19].includes(idx)){
 let src=idx===12?'b6':'a8'
 let n=p.unknownTotal?a.n:p.total,lab=p.unknownTotal?a.label:p.whole
 if(done&&idx!==19){n=p.answer;lab=p.unknownTotal?p.whole:a.label}
 html=quantity(n,lab,src)
 if(idx===19)html+=badge('Manon · 44')
 }else{
 let pair=({8:[0,1],9:[3,4],10:[6,5],17:[2,1],22:[7,5]})[idx]
 let val=a.unknown&&!done?'?':a.n
 const tag=(name,n)=>badge(name+' · '+(idx===23&&!done?(n===148?'1 m 48 cm':'1 m 36 cm'):n+' '+p.unit))
 let left=tag(a.label,val),right=tag(p.whole,p.total)
 if(pair)html=[left,right].map((x,i)=>'<div class="duo">'+photo('a'+pair[i])+x+'</div>').join('')
 else if(idx===11)html='<div class="ribbons"><div>'+right+'</div><div>'+left+'</div></div>'
 else html=left+right
 }
 if(done&&idx>=8&&b.unknown)html+='<span class="diff">Écart · '+p.answer+' '+p.unit+'</span>'
 c.innerHTML=html
 c.classList.toggle('success',done)
 if(done&&idx<8&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const before=[25,20,60,38,32,32,39,32][idx]
 const units=[...c.querySelectorAll('.unit')]
 for(let [i,el] of units.entries()){
 el.style.animation='none'
 if(i>=before)el.animate([{opacity:0,transform:'translateX(26cqw) rotate(165deg)'},{opacity:1,transform:'none'}],{duration:570,delay:(i-before)*Math.min(65,1400/(units.length-before)),fill:'backwards'})
 }
 if(before>units.length){
 const end=quantity(before,'',idx===0?'p0':'person')
 const lot=c.querySelector('.lot'),old=lot.innerHTML
 lot.outerHTML=end
 const temp=c.querySelector('.lot');temp.querySelector('strong').textContent=idx===0||idx===6?'Maintenant · '+before:'Au départ · '+before
 for(let [j,el] of [...temp.querySelectorAll('.unit')].entries()){
 el.style.animation='none'
 if(j>=units.length)el.animate([{transform:'none',opacity:1},{transform:'translateX(32cqw)',opacity:0}],{duration:580,delay:(before-j)*65,fill:'forwards'})
 }
 entryTimer=setTimeout(()=>{temp.innerHTML=old;temp.querySelectorAll('.unit').forEach(x=>x.style.animation='none')},620+(before-units.length)*65)
 }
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
 kind=i;$('unit').textContent=p.unit
 $('story').innerHTML=p.story;$('question').textContent=p.question;$('pick').value=i
 $('plaque').textContent='CE1 · Période 2　✦　'+data[Math.floor(i/4)].title+'　·　'+(i+1)+'/24'
 $('prev').disabled=!i;$('next').textContent=i%4===3?'Mon bilan':'Suivant →'
 $('status').textContent=solved.has(i)?'Bravo ! '+p.calc:'Problème '+(i+1)+' sur 24'
 update();bars();scene(first)
}
function update(){
 $('answer').textContent=typed||'?'
 $('verify').disabled=solved.has(idx)
 for(let b of $('pad').children)b.disabled=solved.has(idx)
}
function enter(v){
 if(solved.has(idx))return
 typed=v==='⌫'?typed.slice(0,-1):v==='C'?'':typed.length<3?String(Number(typed+v)):typed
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
 if(idx%4!==3)return show(idx+1)
 let g=[idx-3,idx-2,idx-1,idx],n=g.filter(x=>solved.has(x)).length
 $('result').querySelector('h2').textContent=n===g.length?'Bravo, les artistes !':'Bilan de l’atelier'
 $('score').textContent=n+' sur '+g.length+' réussis · '+solved.size+' sur 24 au total'
 $('continue').textContent=idx===23?'Recommencer':'Atelier suivant'
 $('result').showModal()
}
$('backTo').onclick=()=>$('result').close()
$('continue').onclick=()=>{$('result').close();if(idx<23)return show(idx+1);solved.clear();tried.clear();for(let x of $('pick').options)x.textContent=x.textContent.replace('✓ ','');show(0)}
$('again').onclick=()=>scene()
$('toggle').onclick=()=>{shown=!shown;$('bars').hidden=!shown;$('toggle').textContent=shown?'Masquer les barres':'Afficher les barres'}
$('hint').onclick=()=>{
 if(!shown)$('toggle').click()
 $('status').textContent=idx===23?'Exprime les deux tailles en centimètres.':idx>=8?(p.unknownTotal?'Ajoute l’écart à la petite quantité.':p.parts[0].unknown?'Retire l’écart à la grande quantité.':'Retire la plus petite quantité de la plus grande.'):p.unknownTotal?'Réunis les deux parties pour retrouver le tout.':'Retire la partie connue du tout.'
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
  narrator.src='https://bleja972-github-io.pages.dev/jeux/grand-theatre-problemes-ce1-periode-2/voix/'+queue.shift()+'.mp3?v=24p'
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
const keyScene='theatre-ce1-p2-24-scene'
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

