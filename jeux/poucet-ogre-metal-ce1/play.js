const stories=["Il était une fois un bûcheron et une bûcheronne qui avaient sept garçons. Le plus jeune, âgé de sept ans, était si petit à sa naissance qu’on l’avait appelé le Petit Poucet. On le croyait sot parce qu’il parlait peu. Pourtant, rien ne lui échappait. Un soir de famine, caché sous le tabouret de son père, il entendit ses parents décider, le cœur gros, d’abandonner leurs enfants dans la forêt. À l’aube, il remplit ses poches de cailloux blancs au bord du ruisseau. Tout en marchant, il les sema un à un. Pendant que les garçons ramassaient du petit bois, leur père et leur mère s’éloignèrent sans bruit.", "Grâce aux cailloux, Poucet ramena ses frères à la maison. Le seigneur du village venait de rendre aux parents dix écus qu’il leur devait. Quelle joie de retrouver leurs enfants ! Hélas, quand le dernier écu fut dépensé, la faim revint. Les parents décidèrent de les abandonner une seconde fois. Au matin, Poucet trouva la porte fermée à double tour. Impossible de sortir chercher des pierres ! Il émietta donc son morceau de pain le long du chemin. Ses parents laissèrent les sept frères au plus profond du bois. Quand Poucet voulut revenir sur ses pas, les oiseaux avaient mangé toutes les miettes.", "La nuit tomba. Le vent sifflait dans les branches et les loups hurlaient au loin. Poucet grimpa au sommet d’un arbre. Là-bas, au-delà du bois, tremblait une lueur de chandelle. Il guida ses frères jusqu’à une grande maison. Une femme leur ouvrit. « Mes pauvres enfants ! C’est ici la maison d’un Ogre qui mange les petits garçons ! » Elle eut pitié d’eux et les cacha sous un lit. À peine rentré, l’Ogre renifla. « Je sens la chair fraîche ! » Il découvrit les sept frères. Sa femme réussit à le convaincre d’attendre le lendemain.", "Dans la chambre, il y avait deux grands lits. Les sept filles de l’Ogre dormaient dans l’un, une petite couronne d’or sur la tête. Les sept frères, coiffés de leurs bonnets, se couchèrent dans l’autre. Poucet, lui, ne ferma pas l’œil. Et si l’Ogre revenait dans le noir ? À pas de loup, il posa les bonnets sur la tête des petites Ogresses et coiffa ses frères et lui-même des couronnes. À minuit, l’Ogre entra à tâtons. En touchant l’or, il crut reconnaître ses filles. Sa terrible méprise coûta la vie aux petites Ogresses. Dès que l’Ogre fut recouché, Poucet réveilla ses frères et tous les sept s’enfuirent.", "À l’aube, l’Ogre chaussa ses bottes de sept lieues. En quelques enjambées, il franchit des rivières et des montagnes. Poucet aperçut un rocher creux et y cacha ses six frères avant de s’y glisser. Épuisé, l’Ogre s’assit justement sur ce rocher et s’endormit. Ses ronflements faisaient trembler la terre. Poucet indiqua à ses frères le chemin de la maison. Puis, tout doucement, il retira les bottes de l’Ogre. Elles étaient immenses, mais elles étaient fées ! À peine les eut-il chaussées qu’elles se firent à la taille de ses pieds.", "Perrault raconte deux fins. Selon la première, Poucet fit croire à la femme de l’Ogre que des voleurs retenaient son mari prisonnier. Elle lui confia ses richesses pour le délivrer. Selon l’autre, Poucet se rendit à la cour du roi. Grâce aux bottes, il rapporta en une journée des nouvelles de l’armée, à deux cents lieues de là. Il devint courrier du roi et gagna de quoi faire vivre toute sa famille. Ce petit garçon, dont on s’était tant moqué, fit le bonheur des siens."];
const $=id=>document.getElementById(id),stage=$('stage'),pop=$('pop'),names=['Le chemin blanc','Les miettes disparues','La lueur dans la nuit','Les sept couronnes','Les bottes de sept lieues','Le coffre du conte','Les deux fins du conte'],key='poucet-perrault-1750'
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
function listen(i){audioStop();mute=false;$('sound').textContent='Son activé';if(!window.speechSynthesis)return;let u=new SpeechSynthesisUtterance(stories[i].replace('1750','mille sept cent cinquante'));u.lang='fr-FR';u.rate=.88;speechSynthesis.speak(u)}
function readQ(){audioStop();if(!window.speechSynthesis)return;mute=false;$('sound').textContent='Son activé';let u=new SpeechSynthesisUtterance(qs[state.i][1]);u.lang='fr-FR';u.rate=.88;speechSynthesis.speak(u)}
function fmt(){let s=state?.seconds||0;return String(Math.floor(s/60)).padStart(2,'0')+' min '+String(s%60).padStart(2,'0')+' s'}
function tick(){if(mode==='intro'||mode==='end'||pop.open||document.hidden||document.body.classList.contains('hiddenview'))return;state.seconds++;$('time').textContent='Ⅱ  '+fmt();if(state.seconds%5===0)save()}
setInterval(tick,1000);onpagehide=()=>{if(state)save()}
const buttons=(s,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+s+'</button>'
function bg(i){document.body.dataset.scene=i;$('world').style.backgroundImage='url(https://bleja972-github-io.pages.dev/jeux/poucet-ogre-metal-ce1/scene'+i+'.webp?v=conte1750)';if(i<6){let pic=new Image;pic.src='https://bleja972-github-io.pages.dev/jeux/poucet-ogre-metal-ce1/scene'+(i+1)+'.webp?v=conte1750'}}
function gems(){return '<div class="row">'+Array.from({length:5},(_,i)=>'<span class="pebble '+(state.pebbles[i]?'':'empty')+'">'+(state.pebbles[i]||'·')+'</span>').join('')+'</div>'}
function start(newGame){if(newGame)state=fresh();qs=puzzles();save();render()}
function home(){mode='intro';bg(0);$('time').hidden=$('book').hidden=true
stage.innerHTML='<div class="intro"><div class="crest" aria-hidden="true"></div><small>Escape game　 ·　 CE1　 ·　 30 à 40 min</small><h1><em>Le Petit Poucet</em><span>Les cailloux blancs</span></h1><div class="orn" aria-hidden="true">✦</div><p>Leurs parents les ont abandonnés dans la forêt.<br>Comment le plus petit des sept frères saura-t-il les ramener à la maison ?</p><div class="row">'+(state&&!state.won?buttons('Reprendre','start(false)','gold')+buttons('Nouvelle partie','restart()'):buttons('Entrer dans la forêt','start(true)','gold'))+buttons('Règles','rules()')+'</div><p><small>D’après le conte de Charles Perrault</small></p></div>'}
function dialog(title,body){audioStop();pop.innerHTML='<h2>'+title+'</h2>'+body+'<div class="foot">'+buttons('Retour','pop.close()','gold')+'</div>';if(!pop.open)pop.showModal()}
function rules(){dialog('La mission','<p>Lis ou écoute chaque épisode. Résous quatre énigmes pour obtenir une pierre. Note son chiffre sur une feuille.</p><p>Au coffre, consulte le carnet pour retrouver tes pierres. Chaque indice est gratuit. Le temps est indicatif, tu peux terminer à ton rythme.</p><p>En équipe, change de lecteur à chaque étape et explique ta réponse avant de la valider.</p>')}
function restart(){dialog('Recommencer ?','<p>Tu effaceras cette partie et ses pierres.</p>'+buttons('Effacer et recommencer','pop.close();start(true)'))}
$('time').onclick=()=>dialog('Pause · '+fmt(),'<p>La partie est enregistrée sur ce navigateur.</p>'+buttons('Recommencer','restart()'))
$('book').onclick=()=>dialog('Le carnet de Poucet',gems()+'<p>Garde les chiffres dans l’ordre du voyage.</p>'+stories.slice(0,Math.min(5,Math.floor(state.i/4)+1)).map((s,i)=>'<details><summary>'+ (i+1)+' · '+names[i]+'　'+(state.pebbles[i]||'')+'</summary><p>'+s+'</p>'+buttons('Écouter','listen('+i+')')+'</details>').join(''))
pop.onclose=audioStop
$('view').onclick=()=>{document.body.classList.add('hiddenview');$('return').hidden=false}
$('return').onclick=()=>{document.body.classList.remove('hiddenview');$('return').hidden=true}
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
 bg(ch)
 if(i===20)return vault()
 if(state.story){
 mode='story'
 frame(ch,'<div class="steps"><small>Le récit　·　'+(ch+1)+'/5</small>'+buttons('▷ Écouter','listen('+ch+')','light')+'</div><p class="story">'+stories[ch]+'</p><div class="foot">'+buttons('Les règles','rules()','light')+buttons('Explorer','state.story=false;render()','gold')+'</div>');return
 }
 mode='quiz';level=0;if(i===1)return trail()
 let [title,q,type,answer,hint,options,visual]=qs[i]
 let html='<div class="steps"><small>Énigme '+(i%4+1)+' / 4　'+[0,1,2,3].map(n=>'<i class="'+(n<=i%4?'lit':'')+'"></i>').join('')+'</small>'+buttons('Écouter','readQ()','light')+'</div><h2>'+title+'</h2><p>'+q+'</p>'
 if(visual&&type!=='map')html+='<div class="clue '+(i===5?'':'fig')+'">'+visual+'</div>'
 if(type==='num')html+='<output id="out" class="answer">?</output><div class="keys">'+[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(x=>buttons(x,'digit(\''+x+'\')')).join('')+'</div>'
 else if(type==='map'){sel=[0];html+='<div id="map" class="map"></div>'}
 else html+='<div class="'+(['multi','repeat'].includes(type)?'tiles':'choices')+'">'+options.map((s,j)=>buttons(s,'choose('+j+')','opt')).join('')+'</div>'
 if(['order','repeat','map','multi'].includes(type))html+='<div class="row">'+buttons('Effacer','resetPick()','light')+'<b id="seq"></b></div>'
 html+='<div id="feedback" aria-live="polite" class="msg"></div><div class="foot">'+buttons('Indice','hintMe()','light')+buttons('Vérifier　✓','check()','gold')+'</div>'
 frame(ch,html);colour();if(type==='map')drawMap()
}
function drawMap(){
 $('map').innerHTML=Array.from({length:15},(_,j)=>[1,2,7,12,13,14,0,5,10,9,4].includes(j)?buttons(j===0?'➜':j===14?'M':[2,12].includes(j)?'●':sel.includes(j)?'•':'·','choose('+j+')',sel.includes(j)?'on':''):'<span class="tree">♠</span>').join('')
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
 frame(Math.floor(i/4),'<small>Énigme résolue　·　'+state.i+' / 20</small><h2>'+(end?'Une pierre retrouvée !':'Bien joué !')+'</h2><p>'+explain[i]()+'</p>'+(end?'<p>Note le chiffre <b class="secret">'+state.pebbles.at(-1)+'</b> sur ta feuille. Il est aussi dans ton carnet.</p>':'')+'<div class="foot">'+buttons(state.i===20?'Aller au coffre':end?'Continuer le voyage':'Énigme suivante','render()','gold')+'</div>')
}
const explain=[]
let wheels=[]
function vault(){mode='safe';wheels=[0,0,0,0,0]
frame(5,'<small>La serrure à cinq chiffres</small><h2>Découvre les deux fins</h2><p>Les deux fins du conte sont enfermées dans ce coffre. Tourne les molettes pour reproduire les chiffres des pierres dans l’ordre du voyage. Consulte ton carnet si besoin.</p><div class="wheels">'+wheels.map((_,j)=>'<div class="wheel"><button aria-label="Augmenter le chiffre '+(j+1)+'" onclick="spin('+j+',1)">▲</button><b id="w'+j+'">0</b><button aria-label="Diminuer le chiffre '+(j+1)+'" onclick="spin('+j+',-1)">▼</button></div>').join('')+'</div><div id="feedback" class="msg" role="status"></div><div class="foot">'+buttons('Carnet',"$('book').click()",'light')+buttons('Déverrouiller','unlock()','gold')+'</div>')}
function spin(i,v){wheels[i]=(wheels[i]+v+10)%10;$('w'+i).textContent=wheels[i];$('feedback').textContent='';fx(false)}
function unlock(){if(mode!=='safe')return;if(wheels.join('')!==state.pebbles.join('')){fx(false);$('feedback').textContent='Le verrou résiste. Vérifie l’ordre des pierres.';return}
fx();state.won=true;save();mode='end';$('world').classList.add('unlock');stage.style.visibility='hidden';$('time').hidden=$('book').hidden=true
setTimeout(()=>{stage.style.visibility='';$('world').classList.remove('unlock');ending()},1400)}
function ending(){mode='end';bg(6);$('book').hidden=$('time').hidden=true
frame(6,'<small>20 énigmes réussies　·　'+fmt()+'</small><h2>Et que devint Poucet ?</h2><p>'+stories[5]+'</p><p><b>À discuter en classe</b> — Dans quelle fin Poucet gagne-t-il sa fortune sans mentir ? Quelle qualité lui permet d’aider sa famille ?</p><div class="foot">'+buttons('▷ Écouter','listen(5)','light')+buttons('Rejouer','start(true)','gold')+'</div>');$('stage').querySelector('.chapter small').textContent='Fin du voyage'}
document.onkeydown=e=>{if(pop.open||mode!=='quiz'||document.body.classList.contains('hiddenview'))return;if(qs[state.i][2]==='num'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(/^\d$/.test(e.key))digit(e.key);if(e.key==='Backspace')digit('⌫');if(e.key==='Enter'){e.preventDefault();check()}}}
let level=0,tips={},pieces,angles,active
function puzzles(){
let q=[],[a,b,c,d,e]=state.values
function set(i,title,text,type,answer,hint,why,tip,opts,visual){
 q[i]=[title,text,type,answer,hint,opts,visual];explain[i]=()=>why;tips[i]=tip
}
set(0,'Sous le tabouret','Pourquoi Poucet va-t-il au ruisseau avant le départ, sans rien dire à ses frères ?','pick',1,'Distingue ce qu’il sait déjà de ce que ses frères ignorent.','Il a entendu le projet de ses parents. En préparant des repères avant le départ, il pourra retrouver sa route.','Quelle conversation a-t-il entendue la veille ?',['Son père lui a demandé de rapporter des pierres.','Il prévoit de marquer le chemin parce qu’il sait que ses parents les laisseront seuls.','Il veut jeter les cailloux dans l’eau pour éloigner les loups.'])
set(1,'La clairière','Il y a deux cailloux de moins que de frères. Laisse visibles uniquement ces cailloux blancs.','pick',0,'Poucet a six frères. Compte-le aussi, puis retire deux.','Sept moins deux font cinq. Les cinq pierres blanches indiquent le chemin du retour.','En haut à gauche, essaie la pièce qui a une ouverture au centre, tournée vers la gauche.')
set(2,'Le chemin du retour','Pars de la flèche et rejoins la maison M en six pas. Passe par les deux cailloux blancs. Avance sans diagonale et évite les sapins.','map',null,'Cherche la colonne qui relie les deux pierres.','Deux pas à droite, deux vers le bas et deux à droite.','Passe d’abord par la pierre du haut.')
set(3,'Le compte à rebours','Poucet a ramassé '+(a+23)+' cailloux. Il en laisse deux à chacun des sept carrefours. Il en donne ensuite neuf à ses frères. Combien en garde-t-il ?','num',a,'Compte les pierres des sept carrefours par deux.', 'Sept fois deux font 14. Il a laissé ou donné 14 + 9 = 23 pierres. Il en garde '+a+'.','Retire 14, puis 9. Pour retirer 9, enlève 10 et ajoute 1.')
set(4,'La seconde fois','Remets les événements dans l’ordre. Touche les quatre cartes.','order','2,0,3,1','Pourquoi la famille manque-t-elle de nouveau de pain ?','La famille a dépensé ses dix écus. La porte verrouillée empêche Poucet de sortir. Il sème du pain que les oiseaux mangent.','La porte est déjà fermée quand Poucet choisit le pain.',['Poucet trouve la porte fermée.','Les oiseaux mangent les miettes.','La famille dépense son dernier écu.','Poucet sème son pain.'])
set(5,'Un piège pour la mémoire','Quelle phrase explique à la fois pourquoi Poucet a changé de repères et pourquoi il ne retrouve plus son chemin ?','pick',2,'Ta réponse doit expliquer deux événements.','La porte fermée l’empêche de ramasser des pierres. Les oiseaux font disparaître ses nouveaux repères.','Qui a mangé le pain ? Pourquoi Poucet n’a-t-il pas de pierres ?',['Les cailloux sont trop lourds et le vent disperse les miettes.','La porte est fermée et ses frères mangent les miettes.','La porte est fermée et les oiseaux mangent les miettes.'])
set(6,'Le festin des oiseaux','Sous six arbres, Poucet laisse tour à tour 2 puis 5 miettes, en commençant par 2. Un merle en mange 4. Combien les autres oiseaux en mangent-ils pour tout faire disparaître ?','num',17,'Écris les six groupes dans l’ordre.','Trois groupes de sept font 21. Les autres oiseaux mangent 21 − 4 = 17 miettes.','Additionne 2 + 5 trois fois, puis retire 4.')
set(7,'Les ailes noires','Sur une branche, '+(b+11)+' corbeaux se posent. Huit repartent, puis quatre reviennent. Sept autres s’envolent. Combien en reste-t-il ?','num',b,'Quand un oiseau revient, le nombre augmente.','Huit départs et quatre retours font quatre départs en tout. Avec les sept suivants, il manque 11 oiseaux. Il en reste '+b+'.','Trace une flèche pour chaque changement. Vas-tu ajouter ou enlever 8, puis 4, puis 7 ?')
set(8,'La chandelle','Pourquoi Poucet grimpe-t-il à un arbre, et que découvre-t-il seulement en arrivant à la maison ?','pick',1,'Sépare ce qu’il voit de loin et ce qu’il apprend devant la porte.','Il cherche un abri. La lumière ne lui révèle pas le danger. C’est la femme qui lui parle de l’Ogre.','La simple lumière suffit-elle à reconnaître les habitants ?',['Il cherche la maison de l’Ogre et découvre un loup.','Il cherche un abri et apprend que la maison est celle de l’Ogre.','Il cherche les miettes et reconnaît sa mère.'])
set(9,'Les fenêtres éclairées','Trois fenêtres laissent passer la lumière. Leurs numéros sont pairs et leur somme vaut 50. Retrouve-les.','multi','0,2,4','Écarte les numéros impairs.','12 + 16 + 22 = 50.','Les quatre nombres pairs réunis font 58. Lequel faut-il retirer ?',['12','19','16','25','22','8'])
set(10,'Près du feu','Il y a cinq fagots de six bûches. Trois bûches sont humides. La femme de l’Ogre brûle huit bûches sèches, puis encore sept. Combien de bûches sèches reste-t-il ?','num',12,'Sépare les bûches humides des bûches brûlées.','30 − 3 = 27. Elle brûle 8 + 7 = 15 bûches. Il en reste 12.','Sur les 27 bûches sèches, retire les deux brassées.')
set(11,'Les marches du logis','Deux sauts différents se répètent chacun à son tour. Retrouve le nombre effacé et saisis seulement son chiffre des unités.','num',c,'Calcule les écarts entre les nombres voisins.','Les sauts sont +7, −2, +7, −2. Le nombre effacé est '+(40+c)+'. Son chiffre des unités est '+c+'.','Après le deuxième saut de sept, recule de deux.',null,[30+c,37+c,35+c,42+c,'?',47+c].join(' · '))
set(12,'Dans le noir','Pourquoi Poucet pose-t-il les bonnets sur la tête des petites Ogresses au lieu de les laisser par terre ?','pick',2,'Imagine ce que les mains de l’Ogre vont toucher dans chacun des deux lits.','Dans le noir, l’Ogre reconnaît les enfants à ce qu’ils portent sur la tête. Les bonnets dans le second lit achèvent de le tromper.','Que penserait l’Ogre s’il trouvait sept têtes sans bonnet ni couronne ?',['Pour cacher la couleur des bonnets.','Pour empêcher les filles de voir la lumière.','Pour que l’Ogre confonde les deux groupes en touchant leurs coiffures.'])
set(13,'Le vitrail de la chambre','Chaque ligne et chaque colonne contient les quatre formes une seule fois. Touche les formes des cases 1, 2 et 3 dans cet ordre. Le ? est une case cachée. Une forme peut revenir dans ta réponse.','repeat','1,0,3','Commence par la première colonne, puis regarde la première ligne.','La première colonne impose le triangle en 2. La première ligne impose le rond en 1. La troisième colonne impose le losange en 3.','La case 2 est le triangle. Dans la première ligne, il manque un rond et un carré. Le carré est déjà dans la colonne de la case 1.',['▲','●','■','◆'],'▲  ①  ?  ◆\n●  ■  ◆  ▲\n■  ◆  ▲  ●\n②  ▲  ③  ■')
q[13][6]='▲  ①  ?  ◆\n●  ■  ◆  ▲\n■  ◆  ▲  ●\n◆  ②  ③  ■'
q[13][3]='1,0,1';q[13][4]='La deuxième colonne contient déjà un carré et un losange. Compare-la à la première ligne.';tips[13]='La case 1 doit être un rond car la première ligne contient déjà un triangle. Complète ensuite la colonne.';explain[13]=()=>'En 1, seul le rond convient à la ligne et à la colonne. En 2, il reste le triangle. La dernière ligne impose le rond en 3.'
set(14,'Le ruban des couronnes','Observe les deux premières lignes. Touche dans l’ordre les trois formes du dernier groupe. Le sens change à chaque groupe.','repeat','1,2,0','Lis le deuxième groupe en partant de la fin.','Le premier groupe se lit à l’endroit, le deuxième à l’envers et le troisième à l’endroit.','Le dernier groupe commence par un rond et se termine par un triangle.',['▲','●','◆'],'●  ◆  ▲\n▲  ◆  ●\n?  ?  ?')
set(15,'Les perles d’or','Les sept couronnes portent chacune deux perles. Il y a '+(d+17)+' perles dans toute la chambre, dont trois sur une bague. Combien sont dans le coffret si toutes les autres y sont rangées ?','num',d,'Compte les perles des couronnes par deux.','Quatorze perles sur les couronnes et trois sur la bague font 17 perles. Il en reste '+d+' dans le coffret.','Retire 14, puis 3.')
set(16,'Le sommeil du géant','Pourquoi Poucet attend-il avant de prendre les bottes ? Choisis les deux faits qui lui permettent d’agir seul sans mettre ses frères en danger.','multi','1,3','Observe ce que font l’Ogre et les six frères avant le vol.','L’Ogre dort et les six frères sont partis. Poucet peut se glisser près du géant sans les exposer.','Un fait concerne le géant, l’autre les garçons.',['Les bottes ont déjà rétréci.','Le géant dort profondément.','La femme de l’Ogre surveille la forêt.','Les frères ont pris le chemin de la maison.'])
set(17,'La botte capricieuse','Pars de 0. La botte fait un bond de 7 lieues, puis glisse de 2 lieues en arrière. Touche les quatre positions obtenues après chaque glissade.','order','3,1,4,0','Un bond et une glissade forment un seul déplacement.','Chaque bond suivi de sa glissade fait avancer de 5 lieues. On arrive à 5, 10, 15 et 20.','Après le premier bond, tu es à 7. Recule de 2 avant de choisir la première case.',['20','10','14','5','15','21'])
set(18,'Le miroir brisé','Un miroir vertical se trouve à droite du dessin. Choisis le reflet exact des deux rangées. Attention au sens des triangles.','pick',2,'La rangée du haut reste en haut. Lis chaque rangée depuis le miroir.','Le triangle du haut pointe à gauche dans le miroir. Celui du bas pointe à droite. Les deux rangées sont lues en sens inverse.','Le reflet commence en haut par le rond puis le triangle pointant à gauche. Vérifie aussi la dernière forme du bas.',['● ▶ ◆\n■ ● ◀','● ◀ ◆\n■ ● ◀','● ◀ ◆\n■ ● ▶','■ ● ▶\n● ◀ ◆'],'◆ ▶ ● ┃\n◀ ● ■ ┃')
set(19,'Le dernier détour','Le village est à '+(e+24)+' lieues. Poucet fait quatre bonds de sept lieues sans glisser. Un arbre tombé le force à revenir de quatre lieues. Combien lui reste-t-il à marcher ?','num',e,'Calcule la distance réellement parcourue avant de chercher ce qui manque.','Quatre bonds font 28 lieues. Après le retour en arrière, Poucet est à 24 lieues du départ. Il lui reste '+e+' lieues.','Enlève 4 à 28, puis compare le résultat à la distance du village.')
return q
}
function colour(){
 if(![13,14,18].includes(state.i))return
 document.querySelectorAll('.clue,.opt,#seq').forEach(el=>{el.classList.add('glass');el.innerHTML=el.textContent.replace(/[▲●◆■▶◀]/g,v=>'<span style="color:'+({'▲':'#ff917b','●':'#8dc8ff','◆':'#d6a5ff','■':'#ffd16a','▶':'#ff917b','◀':'#ff917b'})[v]+'">'+v+'</span>')})
}
const forest=['NRNB..NRN','.NN.NB..R','NNB.RNBNN','NBR.NNR.N'],holes=[[1,4],[2,7],[3,5],[0,1,8]]
function trail(){
 pieces=[-1,-1,-1,-1];angles=[0,0,0,0];active=0
 frame(0,'<div class="steps"><small>Énigme 2 / 4</small>'+buttons('Écouter','readQ()','light')+'</div><h2>La clairière des pierres</h2><p>'+qs[1][1]+'</p><p class="guide">Choisis un bois, puis un carré. Retouche le carré pour tourner le bois. Retouche la pièce du bas pour la reprendre.</p><div id="grove"></div><div id="rack"></div><div id="feedback" aria-live="polite" class="msg"></div><div class="foot">'+buttons('Indice','hintMe()','light')+buttons('Effacer','trail()','light')+buttons('Vérifier','testTrail()','gold')+'</div>')
 drawTrail()
}
function drawTrail(){
 $('grove').innerHTML=forest.map((r,j)=>'<button aria-label="Carré '+(j+1)+'" onclick="place('+j+')">'+[...r].map(v=>'<i class="stone'+v+'"></i>').join('')+(pieces[j]<0?'':'<img style="transform:rotate('+angles[j]*90+'deg)" src="https://bleja972-github-io.pages.dev/jeux/galilee-six-eclipses/olivier'+pieces[j]+'.webp">')+'</button>').join('')
 $('rack').innerHTML=holes.map((_,j)=>'<button aria-label="Pièce '+(j+1)+'" onclick="take('+j+')" class="'+(active===j?'chosen':pieces.includes(j)?'used':'')+'"><img src="https://bleja972-github-io.pages.dev/jeux/galilee-six-eclipses/olivier'+j+'.webp"></button>').join('')
 $('feedback').textContent=''
}
function take(j){let k=pieces.indexOf(j);if(k>=0)pieces[k]=-1;active=j;drawTrail()}
function place(j){if(pieces[j]>=0){angles[j]++;$('grove').children[j].lastChild.style.transform='rotate('+angles[j]*90+'deg)';$('feedback').textContent='';return}
 if(active<0)return
 pieces[j]=active;angles[j]=0;active=holes.findIndex((_,k)=>!pieces.includes(k));drawTrail()}
function testTrail(){
 if(pieces.includes(-1))return $('feedback').textContent='Pose les quatre pièces avant de vérifier.'
 let v=pieces.flatMap((p,j)=>holes[p].map(k=>{for(let a=0;a<angles[j]%4;a++)k=k%3*3+2-Math.floor(k/3);return forest[j][k]}))
 if(v.filter(x=>x!=='.').sort().join('')!=='BBBBB'){fx(false);$('feedback').textContent=v.some(x=>x==='N'||x==='R')?'Cache aussi les pierres noires et les pierres roses.':'Vérifie que tous les cailloux blancs sont visibles.';return}
 sel=[0];check()
}
home()