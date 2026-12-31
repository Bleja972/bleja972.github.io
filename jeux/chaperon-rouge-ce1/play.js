const stories=["Il était une fois, dans un village, une petite fille que sa mère aimait tendrement. Sa mère-grand, qui l’aimait plus encore, lui fit faire un chaperon de drap rouge. Cette petite capuche lui seyait si bien que partout on l’appelait le Petit Chaperon rouge. Un matin, sa mère retira du four des galettes toutes dorées. « On m’a dit que ta mère-grand était malade. Va prendre de ses nouvelles. Porte-lui cette galette et ce petit pot de beurre. » La fillette partit aussitôt pour le village voisin.", "À l’entrée du bois, la fillette rencontra compère le Loup. Il l’aurait volontiers dévorée sur-le-champ, mais des bûcherons travaillaient tout près. Il s’approcha donc d’un air aimable. « Où vas-tu ainsi ? » Sans se méfier, elle lui raconta sa commission. « Et demeure-t-elle bien loin, ta mère-grand ? » La petite lui montra un moulin dans le lointain. « Il faut aller au-delà, lui dit-elle. Elle habite la première maison du village. » Le Loup savait désormais où aller.", "« J’irai la voir moi aussi ! proposa le Loup. Prends ce sentier, je prendrai l’autre. Nous verrons qui de nous deux arrivera le premier. » À peine eut-il parlé qu’il s’élança de toutes ses forces sur le chemin le plus court. Sur le long sentier, la fillette flâna. Elle cueillit des noisettes, courut après les papillons et fit des bouquets de petites fleurs. Pendant ce temps, le Loup dépassait déjà le moulin…", "Toc, toc ! « Qui est là ? » demanda la mère-grand, alitée. Le Loup imita la voix de la petite fille et annonça la galette et le beurre. « Tire la chevillette, la bobinette cherra ! » lui cria la vieille dame. Il tira le petit morceau de bois. Le loquet tomba et la porte s’ouvrit. Le Loup, qui n’avait rien mangé depuis plus de trois jours, dévora la mère-grand. Puis il referma la porte, se glissa dans le lit et attendit. Bientôt, on frappa de nouveau.", "« Qui est là ? » La grosse voix effraya le Petit Chaperon rouge. Puis elle se dit que sa mère-grand devait être enrhumée. Elle se nomma. Le Loup adoucit sa voix et répéta la formule de la porte. La fillette entra. Il lui dit de poser ses provisions sur la huche, le coffre où l’on gardait le pain, et de le rejoindre au lit. Comme sa mère-grand avait changé ! La fillette s’étonna de ses grands bras, de ses grandes jambes, puis de ses grandes oreilles et de ses grands yeux. À chaque question, le Loup avait une réponse. Mais la fillette remarqua encore autre chose…", "« Ma mère-grand, que vous avez de grandes dents ! » Le Loup répondit que c’était pour la manger. Aussitôt, il se jeta sur le Petit Chaperon rouge et la dévora. Ainsi s’achève le conte de Perrault. Dans sa moralité, l’auteur parle aussi de loups qui savent se montrer doux et polis. Il nous avertit qu’une voix aimable peut cacher de mauvaises intentions."];
const $=id=>document.getElementById(id),stage=$('stage'),pop=$('pop'),names=['La galette dorée','Compère le Loup','Les deux chemins','La chevillette','Sous la couverture','Le coffre de Perrault','La moralité'],key='chaperon-perrault-ce1-v1'
let state,qs,input='',sel=[],mute=false,music=new Audio(),clock=0,mode='intro',ac,attempt=0,help=false,turn=0
try{state=JSON.parse(localStorage.getItem(key))}catch{}
function fresh(){return {values:Array.from({length:5},()=>2+Math.floor(Math.random()*7)),i:0,story:true,pebbles:[],seconds:0,hints:[],won:false}}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function audioStop(){music.pause();music.onended=null;window.speechSynthesis?.cancel()}
function fx(ok=true){
 if(mute)return
 try{ac=ac||new AudioContext();ac.resume();let t=ac.currentTime
 for(let f of ok?[780,1565,2420]:[139,118]){
 let o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+(ok?.66:.18));o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.75)}
 }catch{}
}
function listen(i){audioStop();mute=false;$('sound').textContent='Son activé';if(!window.speechSynthesis)return;let u=new SpeechSynthesisUtterance(stories[i]);u.lang='fr-FR';u.rate=.88;speechSynthesis.speak(u)}
function readQ(){audioStop();if(!window.speechSynthesis)return;mute=false;$('sound').textContent='Son activé';let u=new SpeechSynthesisUtterance(qs[state.i][1]);u.lang='fr-FR';u.rate=.88;speechSynthesis.speak(u)}
function fmt(){let s=state?.seconds||0;return String(Math.floor(s/60)).padStart(2,'0')+' min '+String(s%60).padStart(2,'0')+' s'}
function tick(){if(mode==='intro'||mode==='end'||pop.open||document.hidden||document.body.classList.contains('hiddenview'))return;state.seconds++;$('time').textContent='Ⅱ  '+fmt();if(state.seconds%5===0)save()}
setInterval(tick,1000);onpagehide=()=>{if(state)save()}
const buttons=(s,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+s+'</button>'
const fullArt=[0,7,8,9,1,11,10,12,2,13,14,3,15,4,16,5,6]
let art=fullArt
const captions=['Le départ','Compère le Loup','La cueillette','La porte de la maison','Sous la couverture','Le coffre de Perrault','La moralité','Le chaperon de drap rouge','Le ruban brodé','Le four à galettes','Le pont et le moulin','Les bûcherons','La course du Loup','Le papillon','La mère-grand','Toc, toc !','Le couvre-lit']
const paintings=[7,0,8,9,1,10,10,11,12,2,13,2,14,3,3,15,15,4,16,4]
let currentArt=0, slide=0, bgToken=0
function bg(i){
 if(i===currentArt && $('world').style.backgroundImage)return
 currentArt=i
 const token=++bgToken,pic=new Image()
 pic.src='https://bleja972-github-io.pages.dev/jeux/chaperon-rouge-ce1/scene'+i+'.webp'
 function show(){
  if(token!==bgToken)return
  document.body.dataset.scene=i
  $('world').style.backgroundImage='url(https://bleja972-github-io.pages.dev/jeux/chaperon-rouge-ce1/scene'+i+'.webp)'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('world').animate([{opacity:.55},{opacity:1}],{duration:420})
 }
 pic.decode().then(show).catch(()=>{if(token===bgToken)show()})
}
function moveSlide(delta){
 slide=(slide+delta+art.length)%art.length
 const id=art[slide]
 $('download').href='https://bleja972-github-io.pages.dev/jeux/chaperon-rouge-ce1/scene'+id+'.webp';$('download').download='Chaperon-'+(slide+1)+'-'+captions[id]+'.webp'
 $('still').alt=captions[id]
 $('still').src='https://bleja972-github-io.pages.dev/jeux/chaperon-rouge-ce1/scene'+id+'.webp'
 $('legend').textContent=(slide+1)+' / '+art.length+'　'+captions[id]
}
function gems(){return '<div class="row">'+Array.from({length:5},(_,i)=>'<span class="pebble '+(state.pebbles[i]?'':'empty')+'">'+(state.pebbles[i]||'·')+'</span>').join('')+'</div>'}
function start(newGame){if(newGame)state=fresh();qs=puzzles();save();render()}
function home(){mode='intro';bg(0);$('time').hidden=$('book').hidden=true
stage.innerHTML='<div class="intro"><div class="crest" aria-hidden="true"></div><small>Escape game　 ·　 CE1　 ·　 30 à 40 min</small><h1><em>Le Petit Chaperon<br>rouge</em><span>Le coffre de Perrault</span></h1><div class="orn" aria-hidden="true">✦</div><p>Une galette, un petit pot de beurre et deux chemins dans les bois. Qui arrivera le premier chez la mère-grand ?</p><div class="row">'+(state&&!state.won?buttons('Reprendre','start(false)','gold')+buttons('Nouvelle partie','restart()'):buttons('Entrer dans la forêt','start(true)','gold'))+buttons('Règles','rules()')+'</div><p><small>D’après le conte de Charles Perrault</small><br><a class="livret" href="https://bleja972-github-io.pages.dev/pdf/chaperon-rouge-ce1.pdf" target="_blank" rel="noopener">Livret et corrigé · PDF</a></p></div>'}
function dialog(title,body){audioStop();pop.innerHTML='<h2>'+title+'</h2>'+body+'<div class="foot">'+buttons('Retour','pop.close()','gold')+'</div>';if(!pop.open)pop.showModal()}
function rules(){dialog('La mission','<p>Lis ou écoute chaque épisode. Résous quatre énigmes pour obtenir un sceau. Note son chiffre sur une feuille.</p><p>Au coffre, consulte le carnet pour retrouver tes sceaux. Chaque indice est gratuit. Le temps est indicatif, tu peux terminer à ton rythme.</p><p>En équipe, change de lecteur à chaque étape et explique ta réponse avant de la valider.</p>')}
function restart(){dialog('Recommencer ?','<p>Tu effaceras cette partie et ses sceaux.</p>'+buttons('Effacer et recommencer','pop.close();start(true)'))}
$('time').onclick=()=>dialog('Pause · '+fmt(),'<p>La partie est enregistrée sur ce navigateur.</p>'+buttons('Recommencer','restart()'))
$('book').onclick=()=>dialog('Le carnet du lecteur',gems()+'<p>Garde les chiffres dans l’ordre du voyage.</p>'+stories.slice(0,Math.min(5,Math.floor(state.i/4)+1)).map((s,i)=>'<details><summary>'+ (i+1)+' · '+names[i]+'　'+(state.pebbles[i]||'')+'</summary><p>'+s+'</p>'+buttons('Écouter','listen('+i+')')+'</details>').join(''))
pop.onclose=audioStop
$('view').onclick=()=>{art=fullArt;audioStop();slide=art.indexOf(currentArt);document.body.classList.add('hiddenview');$('gallery').hidden=false;moveSlide(0);$('return').focus()}
$('return').onclick=()=>{document.body.classList.remove('hiddenview');$('gallery').hidden=true;$('still').removeAttribute('src');$('view').focus()}
$('prev').onclick=()=>moveSlide(-1)
$('next').onclick=()=>moveSlide(1)
window.addEventListener('keydown',e=>{
 if($('gallery').hidden)return
 if(e.key==='Escape')$('return').click()
 if(e.key==='ArrowRight')moveSlide(1)
 if(e.key==='ArrowLeft')moveSlide(-1)
})
let swipeX=0
$('still').ontouchstart=e=>swipeX=e.touches[0].clientX
$('still').ontouchend=e=>{let dx=e.changedTouches[0].clientX-swipeX;if(Math.abs(dx)>60)moveSlide(dx<0?1:-1)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
$('sound').onclick=()=>{mute=!mute;audioStop();$('sound').textContent=mute?'Son coupé':'Son activé';fx()}
function frame(ch,content){
 stage.innerHTML='<section class="chapter"><small>'+(ch<5?'Étape '+(ch+1)+' sur 5':'La dernière serrure')+'</small><h2>'+names[ch]+'</h2>'+(ch<5?gems():'')+'</section><section class="sheet">'+content+'</section>'
 window.scrollTo(0,0)
}
function render(){
 audioStop();attempt=0;sel=[];input='';help=false;turn++
 $('book').hidden=$('time').hidden=false;$('time').textContent='Ⅱ  '+fmt()
 let i=state.i,ch=Math.floor(i/4);save()
 if(state.won)return ending()
 bg(i===20||state.story?ch:paintings[i])
 if(i===20)return vault()
 if(state.story){
 mode='story'
 frame(ch,'<div class="steps"><small>Le récit　·　'+(ch+1)+'/5</small>'+buttons('▷ Écouter','listen('+ch+')','light')+'</div><p class="story">'+stories[ch]+'</p><div class="foot">'+buttons('Les règles','rules()','light')+buttons('Explorer','state.story=false;render()','gold')+'</div>');return
 }
 mode='quiz';level=0;if(i===9)return trail()
 let [title,q,type,answer,hint,options,visual]=qs[i]
 let html='<div class="steps"><small>Énigme '+(i%4+1)+' / 4　'+[0,1,2,3].map(n=>'<i class="'+(n<=i%4?'lit':'')+'"></i>').join('')+'</small>'+buttons('Écouter','readQ()','light')+'</div><h2>'+title+'</h2><p>'+q+'</p>'
 if(visual&&type!=='map')html+='<div class="clue '+(i===6?'':'fig')+'">'+visual+'</div>'
 if(type==='num')html+='<output id="out" class="answer">?</output><div class="keys">'+[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(x=>buttons(x,'digit(\''+x+'\')')).join('')+'</div>'
 else if(type==='map'){sel=[0];html+='<div id="map" class="map"></div>'}
 else html+='<div class="'+(['multi','repeat'].includes(type)?'tiles':'choices')+'">'+options.map((s,j)=>buttons(s,'choose('+j+')','opt')).join('')+'</div>'
 if(['order','repeat','map','multi'].includes(type))html+='<div class="row">'+buttons('Effacer','resetPick()','light')+'<b id="seq"></b></div>'
 html+='<div id="feedback" aria-live="polite" class="msg"></div><div class="foot">'+buttons('Indice','hintMe()','light')+buttons('Vérifier　✓','check()','gold')+'</div>'
 frame(ch,html);colour();if(type==='map')drawMap()
}
function drawMap(){
 $('map').innerHTML=Array.from({length:15},(_,j)=>[1,2,7,12,13,14,0,5,10,9,4].includes(j)?buttons(j===0?'➜':j===14?'V':j===2?'P':j===12?'M':sel.includes(j)?'•':'·','choose('+j+')',sel.includes(j)?'on':''):'<span class="tree">♠</span>').join('')
 $('seq').textContent=(sel.length-1)+' / 6 pas'
}
function digit(v){if(mode!=='quiz')return;input=v==='C'?'':v==='⌫'?input.slice(0,-1):input.length<3?input+v:input;$('out').textContent=input||'?';$('feedback').textContent=''}
function resetPick(){sel=qs[state.i][2]==='map'?[0]:[];paint()}
function choose(j){
 let type=qs[state.i][2]
 if(type==='map'){
 let last=sel.at(-1)
 if(sel.at(-2)===j)sel.pop()
 else if(sel.length<7&&!sel.includes(j)&&Math.abs(last%5-j%5)+Math.abs(Math.floor(last/5)-Math.floor(j/5))===1)sel.push(j)
 else return $('feedback').textContent='Choisis une case voisine libre ou efface ton trajet.'
 }else if(type==='pick')sel=[j]
 else if(type==='repeat'){if(sel.length<3)sel.push(j)}
 else if(sel.includes(j))sel.splice(sel.indexOf(j),1)
 else sel.push(j)
 paint()
}
function paint(){
 $('feedback').textContent=''
 let [,,type,,,options]=qs[state.i]
 if(type==='map')return drawMap()
 document.querySelectorAll('.opt').forEach((el,j)=>{
 el.classList.toggle('on',sel.includes(j)&&type!=='repeat')
 el.textContent=(type==='order'&&sel.includes(j)?(sel.indexOf(j)+1)+'. ':'')+options[j]
 })
 if($('seq'))$('seq').textContent=type==='repeat'?sel.map(n=>options[n]).join('　'):sel.length+' choix'
 colour()
}
function hintMe(){if(level++ && tips[state.i])return dialog('Un pas de plus','<p>'+tips[state.i]+'</p>');let i=state.i;if(!state.hints.includes(i))state.hints.push(i);save();dialog('Une piste', '<p>'+qs[i][4]+'</p>')}
function check(){
 if(mode!=='quiz')return
 let i=state.i,[,,type,answer]=qs[i]
 let value=type==='num'?input:type==='multi'?[...sel].sort().join(','):sel.join(',')
 if(!value)return $('feedback').textContent='Choisis une réponse.'
 let ok=type==='map'?value==='0,1,2,7,12,13,14':type==='num'?Number(input)===answer:value===String(answer)
 fx(ok)
 if(!ok){attempt++;if(type==='num')digit('C');else resetPick();$('feedback').textContent=attempt>1?qs[i][4]:'Essaie encore. Tu peux demander un indice.';return}
 mode='good';let end=i%4===3
 if(end)state.pebbles.push(Number(input))
 state.i++;state.story=end;save()
 frame(Math.floor(i/4),'<small>Énigme résolue　·　'+state.i+' / 20</small><h2>'+(end?'Un sceau retrouvé !':'Bien joué !')+'</h2><p>'+explain[i]()+'</p>'+(end?'<p>Note le chiffre <b class="secret">'+state.pebbles.at(-1)+'</b> sur ta feuille. Il est aussi dans ton carnet.</p>':'')+'<div class="foot">'+buttons(state.i===20?'Aller au coffre':end?'Continuer le voyage':'Énigme suivante','render()','gold')+'</div>')
}
const explain=[]
let wheels=[]
function vault(){mode='safe';wheels=[0,0,0,0,0]
frame(5,'<small>La serrure à cinq chiffres</small><h2>La dernière page</h2><p>Le coffre renferme la fin du conte et sa moralité. Tourne les molettes pour reproduire les chiffres des sceaux dans l’ordre du voyage. Consulte ton carnet si besoin.</p><div class="wheels">'+wheels.map((_,j)=>'<div class="wheel"><button aria-label="Augmenter le chiffre '+(j+1)+'" onclick="spin('+j+',1)">▲</button><b id="w'+j+'">0</b><button aria-label="Diminuer le chiffre '+(j+1)+'" onclick="spin('+j+',-1)">▼</button></div>').join('')+'</div><div id="feedback" class="msg" role="status"></div><div class="foot">'+buttons('Carnet',"$('book').click()",'light')+buttons('Déverrouiller','unlock()','gold')+'</div>')}
function spin(i,v){wheels[i]=(wheels[i]+v+10)%10;$('w'+i).textContent=wheels[i];$('feedback').textContent='';fx(false)}
function unlock(){if(mode!=='safe')return;if(wheels.join('')!==state.pebbles.join('')){fx(false);$('feedback').textContent='Le verrou résiste. Vérifie l’ordre des sceaux.';return}
fx();state.won=true;save();mode='end';$('world').classList.add('unlock');stage.style.visibility='hidden';$('time').hidden=$('book').hidden=true
setTimeout(()=>{stage.style.visibility='';$('world').classList.remove('unlock');ending()},1400)}
function ending(){mode='end';bg(6);$('book').hidden=$('time').hidden=true
frame(6,'<small>20 énigmes réussies　·　'+fmt()+'</small><h2>Les grandes dents</h2><p>'+stories[5]+'</p><p><b>À discuter en classe</b> — À quel moment le Loup paraît-il aimable ? Que sait le lecteur que la fillette ignore ?</p><div class="foot">'+buttons('▷ Écouter','listen(5)','light')+buttons('Rejouer','start(true)','gold')+'</div>');$('stage').querySelector('.chapter small').textContent='Fin du voyage'}
document.onkeydown=e=>{if(pop.open||mode!=='quiz'||document.body.classList.contains('hiddenview'))return;if(qs[state.i][2]==='num'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(/^\d$/.test(e.key))digit(e.key);if(e.key==='Backspace')digit('⌫');if(e.key==='Enter'){e.preventDefault();check()}}}
let level=0,tips={},pieces,angles,active
function puzzles(){
let q=[],[a,b,c,d,e]=state.values
function set(i,title,text,type,answer,hint,why,tip,opts,visual){
 q[i]=[title,text,type,answer,hint,opts,visual];explain[i]=()=>why;tips[i]=tip
}
set(0,'Un drôle de nom','D’où vient le surnom de la petite fille ? Retrouve la seule phrase qui explique aussi qui a fait faire le vêtement.','pick',2,'Le chaperon est un vêtement porté sur la tête.','Sa mère-grand lui a fait faire une capuche rouge. Elle lui allait si bien que tout le village l’a surnommée ainsi.','Qui lui offre la capuche ? Qui lui confie les provisions ?',['Sa mère coud une robe rouge.','Sa grand-mère lui donne un panier rouge.','Sa grand-mère lui fait faire un chaperon rouge.'])
set(1,'Dans le panier','Sélectionne les deux provisions que la mère confie à la fillette avant son départ. Attention aux choses qu’elle trouvera plus tard.','multi','1,4','Relis les paroles de la mère.','Sa mère lui confie une galette et un petit pot de beurre. Les noisettes et les fleurs viendront plus tard.','Un aliment sort du four, l’autre est dans un petit pot.',['Des fleurs','Une galette','Du miel','Du lait','Du beurre','Des noisettes'])
set(2,'Le ruban brodé','Sur le ruban, le même groupe de cinq motifs se répète. Touche les trois motifs qui manquent, de gauche à droite.','repeat','1,2,0','Regarde les cinq premiers motifs comme un seul groupe.','Le groupe est losange, rond, triangle, rond, carré. Après le premier losange de la seconde ligne viennent rond, triangle, rond, puis carré.','La seconde ligne a déjà son losange et son premier rond. Il reste les trois dernières places.',['■','▲','●','◆'],'◆ ● ▲ ● ■\n◆ ● ? ? ?')
set(3,'La fournée','La mère a cuit '+(a+13)+' galettes. Elle en range quatre dans chacune de trois boîtes et en donne une à sa fille. Combien restent sur la table ?','num',a,'Compte les trois boîtes avant de t’occuper du panier.','Les boîtes contiennent 4 + 4 + 4 = 12 galettes. Avec celle du panier, 13 ont quitté la table. Il en reste '+a+'.','Retire 12 puis encore 1.')
set(4,'Une politesse suspecte','Pourquoi le Loup commence-t-il par bavarder au lieu de se jeter sur la fillette ?','pick',1,'Un détail du bois gêne le Loup.','Il craint les bûcherons qui travaillent tout près. Sa politesse dissimule son projet.','Cherche les personnages qui pourraient intervenir.',['Il a déjà mangé.','Les bûcherons sont proches.','Il reconnaît une amie.'])
set(5,'Les repères du sentier','Pars de la flèche. Rejoins le village V en six pas en passant par le pont P puis le moulin M. Sans diagonale ni retour sur tes pas.','map',null,'Commence par le pont, puis trouve le passage entre les arbres.','Deux pas à droite vers le pont, deux vers le bas pour atteindre le moulin et deux à droite vers le village.','Le moulin est juste deux cases sous le pont.')
set(6,'Au-delà du moulin','Le Loup vient du bois. Sur ce plan, quelle maison est celle de la mère-grand ? Le village commence juste après le moulin.','pick',1,'« Au-delà » signifie ici « de l’autre côté ».','En venant du bois, on dépasse le moulin puis on rencontre C avant B et D.','La maison A se trouve avant le moulin. Suis ensuite les flèches.',['A','C','B','D'],'Bois → A → Moulin → C → B → D')
set(7,'Les fagots de bois','Deux bûcherons ont réuni '+(b+16)+' branches. Ils attachent trois fagots de six branches, puis trouvent deux branches de plus. Combien de branches restent libres ?','num',b,'Les branches attachées ne sont plus libres.','Trois fois six font 18. On retire 18 puis on ajoute 2. Il reste '+b+' branches.','Après avoir retiré 18, n’oublie pas les deux nouvelles branches.')
set(8,'Une course inégale','Repère les trois raisons qui expliquent l’avance du Loup.','multi','0,2,3','Compare la longueur des chemins, la vitesse et les arrêts.','Il court sur le chemin court. Sur le chemin long, la fillette s’arrête souvent.','Le Loup ne prend pas le temps de faire un bouquet.',['Il court.','Il part la veille.','Son chemin est plus court.','Elle cueille des fleurs.','Elle dort.','Il vole.'])
set(9,'La récolte cachée','Avec les quatre pièces, laisse voir cinq objets en tout. Il faut trois noisettes de plus que de fleurs jaunes. Cache toutes les baies rouges et les graines noires.','pick',0,'Partage cinq objets en deux groupes dont la différence est trois.','Quatre noisettes et une fleur. Il y a bien 4 − 1 = 3 noisettes de plus que de fleurs.','Cherche quatre noisettes et une fleur. En haut à gauche, essaie les deux ouvertures opposées.')
set(10,'Les ailes du papillon','Un miroir vertical longe le bord droit de cette aile. Choisis l’autre aile pour que les deux soient symétriques.','pick',2,'Regarde d’abord les motifs près du miroir.','Le rond et le losange restent près du miroir. Les triangles changent de sens, et les rangées restent à leur place.','La première rangée du reflet doit commencer par le rond puis le triangle qui pointe vers la gauche.',['● ▶ ■\n◆ ● ▶','◆ ● ▶\n● ◀ ■','● ◀ ■\n◆ ● ▶','● ◀ ■\n◆ ● ◀'],'■ ▶ ● ┃\n◀ ● ◆ ┃')
set(11,'Le temps des bouquets','Le Loup met 12 minutes pour aller à la maison. La fillette marche pendant '+(c+10)+' minutes et fait deux pauses de 1 minute chacune. Ils partent ensemble. Combien de minutes après le Loup arrive-t-elle ?','num',c,'Calcule d’abord la durée du trajet de la fillette, pauses comprises.','La fillette met '+(c+12)+' minutes en tout. En retirant les 12 minutes du Loup, on obtient '+c+' minutes d’écart.','Ajoute 2 minutes à la marche, puis retire 12.')
set(12,'Qui parle ?','Quand le Loup frappe à la porte, deux voix se répondent. Qui annonce la galette et qui explique comment ouvrir ?','pick',1,'Qui est encore à l’extérieur lors du premier « Toc, toc » ?','Le Loup imite la fillette. La véritable mère-grand lui explique comment ouvrir.','La petite fille est encore sur le sentier.',['La fillette, puis le Loup','Le Loup, puis la mère-grand','La mère-grand, puis la fillette'])
set(13,'Les carreaux de la porte','Chaque rangée et chaque colonne contient les quatre formes une fois chacune. Trouve les cases 1, 2 et 3 dans cet ordre. Le point d’interrogation cache une autre forme.','repeat','2,3,2','Dans la première ligne, il manque le carré et le rond. Compare avec la deuxième colonne.','La case 1 est un carré, car le rond est déjà dans la colonne. En 2 il faut le losange, puis en 3 le carré.','La deuxième colonne contient déjà un triangle et un rond. Termine-la avant de compléter la dernière ligne.',['▲','●','■','◆'],'◆ ① ? ▲\n■ ● ▲ ◆\n● ▲ ◆ ■\n▲ ② ③ ●')
set(14,'Le secret du loquet','Remets les quatre événements dans l’ordre du conte. « Cherra » est une ancienne façon de dire « tombera ».','order','2,0,3,1','Commence par la voix qui vient du dehors.','Le Loup imite la petite fille, reçoit la consigne, tire la chevillette et fait tomber le loquet.','La porte ne s’ouvre qu’après le geste du Loup.',['La mère-grand donne la formule.','La bobinette tombe.','Le Loup imite la fillette.','Le Loup tire la chevillette.'])
set(15,'Les clous de la porte','La porte compte '+(d+15)+' clous. Trois rangées en contiennent quatre chacune. Trois clous tiennent le loquet. Tous les autres fixent la poignée. Combien en vois-tu sur la poignée ?','num',d,'Calcule ce que tu vois dans les rangées, puis ajoute les clous du loquet.','Il y a 12 clous dans les rangées et 3 au loquet. Il reste '+d+' clous pour la poignée.','Retire 12 puis 3 au nombre de départ.')
set(16,'Le doute','La fillette a peur de la grosse voix. Quelle explication se donne-t-elle, et qu’en sais-tu de plus qu’elle ?','pick',2,'Sépare ce qu’elle croit de ce que le lecteur sait.','Elle imagine que sa mère-grand a un rhume. Le lecteur sait déjà que le Loup a pris sa place.','Le lecteur a assisté à la première visite. La fillette, elle, était encore dehors.',['Elle croit entendre le Loup. C’est sa mère.','Elle pense à un bûcheron. C’est sa mère-grand.','Elle pense à un rhume. C’est le Loup.'])
set(17,'À quoi servent-ils ?','Dans le récit, la fillette remarque les bras, les jambes, les oreilles puis les yeux. Touche les quatre actions correspondantes dans cet ordre.','order','2,0,4,1','Associe chaque partie du corps à une action, puis respecte l’ordre du récit.','Les bras pour embrasser, les jambes pour courir, les oreilles pour écouter et les yeux pour voir.','Commence par embrasser, puis cherche ce que font les jambes.',['Courir','Voir','Embrasser','Sentir','Écouter','Parler'])
set(18,'Le couvre-lit','Les couleurs et les formes se déplacent ensemble d’une place vers la gauche à chaque ligne. Le premier motif revient à droite. Reconstitue la quatrième ligne.','repeat','1,0,2','Suis le rond bleu d’une ligne à la suivante.','Après trois déplacements, les motifs retrouvent leur ordre initial. Rond, triangle, losange.','Sur la dernière ligne visible, fais passer le losange tout à droite.',['▲','●','◆','■'],'● ▲ ◆\n▲ ◆ ●\n◆ ● ▲\n? ? ?')
set(19,'Le dernier sceau','La huche porte un nombre secret. Si tu le doubles puis que tu ajoutes 5, tu trouves '+(2*e+5)+'. Quel nombre faut-il graver sur le dernier sceau ?','num',e,'Défais les opérations en partant de la fin.','En retirant 5, tu obtiens '+(2*e)+'. La moitié de ce nombre est '+e+'.','Enlève 5 puis partage le reste en deux parts égales.')

return q
}
function colour(){
 if(![2,10,13,18].includes(state.i))return
 document.querySelectorAll('.clue,.opt,#seq').forEach(el=>{el.classList.add('glass');el.innerHTML=el.textContent.replace(/[▲●◆■▶◀]/g,v=>'<span style="color:'+({'▲':'#ff917b','●':'#8dc8ff','◆':'#d6a5ff','■':'#ffd16a','▶':'#ff917b','◀':'#ff917b'})[v]+'">'+(v==='▶'||v==='◀'?v+'\uFE0E':v)+'</span>')})
}
const forest=['.NNBB.JNN','.NJBNRJNJ','.JB.NNBNJ','N.JJ.NRJN'],holes=[[1,4],[2,7],[3,5],[0,1,8]]
let lifting=false
function liftMode(){
 lifting=!lifting
 drawTrail()
}
function trail(){
 lifting=false
 pieces=[-1,-1,-1,-1];angles=[0,0,0,0];active=0
 frame(2,'<div class="steps"><small>Énigme 2 / 4</small>'+buttons('Écouter','readQ()','light')+'</div><h2>La récolte cachée</h2><p>'+qs[9][1]+'</p><p class="guide">Pose une pièce. Touche-la pour la tourner. Pour l’enlever, appuie sur « Retirer la pièce », puis touche-la.</p><div id="grove"></div><div id="rack"></div><div id="feedback" aria-live="polite" class="msg"></div><div class="foot">'+buttons('Indice','hintMe()','light')+'<button type="button" class="light" id="liftPiece" onclick="liftMode()">Retirer la pièce</button>'+buttons('Effacer','trail()','light')+buttons('Vérifier','testTrail()','gold')+'</div>')
 drawTrail()
}
function drawTrail(){
 $('grove').innerHTML=forest.map((r,j)=>'<button aria-label="Carré '+(j+1)+'" onclick="place('+j+')">'+[...r].map(v=>'<i class="stone'+v+'"></i>').join('')+(pieces[j]<0?'':'<img style="transform:rotate('+angles[j]*90+'deg)" src="https://bleja972-github-io.pages.dev/jeux/galilee-six-eclipses/olivier'+pieces[j]+'.webp">')+'</button>').join('')
 $('rack').innerHTML=holes.map((_,j)=>'<button aria-label="Pièce '+(j+1)+'" onclick="take('+j+')" class="'+(active===j?'chosen':pieces.includes(j)?'used':'')+'"><img src="https://bleja972-github-io.pages.dev/jeux/galilee-six-eclipses/olivier'+j+'.webp"></button>').join('')
 const btn=$('liftPiece')
 btn.disabled=pieces.every(p=>p<0)
 btn.textContent=lifting?'Annuler le retrait':'Retirer la pièce'
 btn.className=lifting?'gold':'light'
 btn.setAttribute('aria-pressed',String(lifting))
 $('feedback').textContent=lifting?'Touche la pièce à retirer.':''
 if(lifting)pieces.forEach((v,j)=>{let b=$('grove').children[j];b.disabled=v<0;if(v>=0){b.style.outline='3px solid #ffdc88';b.setAttribute('aria-label','Retirer la pièce '+(v+1))}})
}
function take(j){lifting=false;let k=pieces.indexOf(j);if(k>=0)pieces[k]=-1;active=j;drawTrail()}
function place(j){if(lifting){if(pieces[j]<0)return;let p=pieces[j];angles[j]=0;take(p);$('feedback').textContent='Pièce retirée. Tu peux la reposer.';return}
 if(pieces[j]>=0){angles[j]++;$('grove').children[j].lastChild.style.transform='rotate('+angles[j]*90+'deg)';$('feedback').textContent='';return}
 if(active<0)return
 pieces[j]=active;angles[j]=0;active=holes.findIndex((_,k)=>!pieces.includes(k));drawTrail()}
function testTrail(){if(lifting){lifting=false;drawTrail()}
 if(pieces.includes(-1))return $('feedback').textContent='Pose les quatre pièces avant de vérifier.'
 let v=pieces.flatMap((p,j)=>holes[p].map(k=>{for(let a=0;a<angles[j]%4;a++)k=k%3*3+2-Math.floor(k/3);return forest[j][k]}))
 if(v.filter(x=>x!=='.').sort().join('')!=='BBBBJ'){fx(false);$('feedback').textContent=v.some(x=>x==='N'||x==='R')?'Cache aussi les graines noires et les baies rouges.':'Compte les noisettes et les fleurs visibles.';return}
 sel=[0];check()
}
home()
const showCollection=new URLSearchParams(location.search).get('galerie')
if(showCollection){
 $('view').click()
 if(showCollection==='nouveaux'){art=fullArt.filter(id=>id>=7);slide=0;moveSlide(0)}
}

$('download').addEventListener('click',async function(e){e.preventDefault();const url=this.href,name=this.download;try{const r=await fetch(url);if(!r.ok)throw Error();const a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch{location.href=url}});
