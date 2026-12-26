const stories=["Dans la Forêt-Noire, les sapins sont si hauts que la nuit semble tomber avant le soir. Sept frères rentrent d’une randonnée quand un orage les sépare de leurs parents. Le téléphone de l’aîné ne capte plus rien. « On est perdus ! » murmure-t-il. Poucet, le plus jeune, a sept ans. Il parle peu, mais il observe tout. À chaque croisement, il a laissé un caillou blanc. « Venez ! Je sais retrouver le refuge. »", "Au refuge, un message de maman les attend. « Le pont est coupé. Rejoignez-nous à la gare du lac. » Poucet retourne ses poches. Plus un caillou ! Il émiette son pain le long du sentier. Mais derrière lui, une nuée de corbeaux dévore les miettes. Pour retrouver sa route, il grimpe au sommet d’une tour de guet. Une lumière clignote entre les sapins.", "C’est la gare du téléphérique ! Au-dessus du lac, une cabine rouge se balance dans le vent. La radio grésille. « Ici papa ! Nous sommes de l’autre côté du lac. La cabine peut vous conduire au vieux moulin. Attention au gardien, il est en panne depuis l’orage ! » Au même instant, le guichet automatique avale leurs billets. Sur l’écran, quatre petites serrures apparaissent.", "Dans le moulin, un coucou sonne minuit. Deux yeux orange s’allument. C’est l’Ogre, le robot qui surveille le passage ! « Bonnets rouges interdits ! Seules les couronnes d’or peuvent sortir ! » Les sept frères portent tous un bonnet rouge. Sur une étagère, sept automates sont coiffés de couronnes. Poucet remarque que le gardien ne regarde jamais les visages. Une idée lui vient.", "Grâce aux couronnes, les frères ont franchi la porte. Mais l’Ogre découvre la ruse et se lance à leur poursuite. Vite ! Les enfants se glissent sous un rocher creux. À bout de batterie, le géant s’assied au-dessus d’eux et s’éteint. Poucet lui retire ses bottes de sept lieues. Elles rétrécissent à la taille de ses pieds ! Un bond suffit pour atteindre le coffre qui commande la passerelle.", "Le coffre s’ouvre. Poucet appuie sur le bouton et la passerelle se déplie au-dessus du torrent. Les sept frères retrouvent enfin leurs parents. Au lever du soleil, Poucet chausse ses bottes pour porter des nouvelles aux familles isolées par l’orage. Ses frères l’écoutent avec admiration. Celui qui parlait le moins avait vu ce que personne d’autre n’avait remarqué."];
const $=id=>document.getElementById(id),stage=$('stage'),pop=$('pop'),names=['Le chemin blanc','Le vol des corbeaux','La cabine du lac','Le moulin de l’Ogre','Les bottes de sept lieues','Le coffre de la passerelle','Le messager de la forêt'],key='poucet-foret-3'
let state,qs,input='',sel=[],mute=false,music=new Audio(),clock=0,mode='intro',ac,attempt=0,help=false,turn=0
try{state=JSON.parse(localStorage.getItem(key))}catch{}
function fresh(){return {values:Array.from({length:5},()=>2+Math.floor(Math.random()*7)),i:0,story:true,pebbles:[],seconds:0,hints:[],won:false}}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function puzzles(){
let [a,b,c,d,e]=state.values
return [
['Le petit observateur','Pourquoi Poucet peut-il guider ses frères malgré la panne du téléphone ?','pick',1,'Relis la dernière partie du récit. Que fait-il à chaque croisement ?',['Il suit les traces du plus grand.','Il a préparé le retour à l’aller.','Il a envoyé un message au refuge.']],
['Les pierres du ruisseau','Une suite se répète. Touche les trois signes qui viennent ensuite, dans le bon ordre.','repeat','1,0,2','Cherche le groupe de quatre signes qui revient au début de la deuxième ligne.',['●','▲','◆'], '●　▲　●　◆\n●　▲　●　◆\n●　?　?　?'],
['Un détour sous les sapins','Pars de la flèche. Touche les cases voisines pour rejoindre le refuge R en exactement 6 pas. Passe par les deux pierres blanches. Pas de diagonale.','map',null,'Va d’abord deux fois vers la droite. Une case avec un sapin est interdite.',null,[0,1,2,7,12,13,14]],
['La poche trouée','Poucet avait '+(a+17)+' cailloux. Il en a posé 12 sur le sentier et en a donné 5 à son frère. Combien lui en reste-t-il ?','num',a,'Compte d’abord toutes les pierres sorties de sa poche.'],
['Les traces effacées','Remets les événements dans l’ordre du récit. Touche les quatre cartes.','order','2,0,3,1','Le message de maman explique pourquoi les enfants doivent repartir.',['Poucet sème les miettes.','Poucet grimpe à la tour.','Les frères lisent le message.','Les oiseaux mangent le pain.']],
['Le mot caché','Lis la première lettre de chaque ligne. Quel lieu indique ce billet ?','pick',2,'Lis les trois initiales de haut en bas.',['Le col','Le pré','Le lac'],'La nuit tombe.\nAu loin, une lampe brille.\nCherche son reflet.'],
['La lampe du guetteur','La lampe envoie 3 éclats, puis s’arrête. Il y a 4 groupes de 3 éclats en tout. Deux éclats sont cachés par la brume. Combien en voit Poucet ?','num',10,'Dessine quatre groupes de trois points, puis barre deux points.'],
['Le compte des corbeaux','Il y a '+(b+9)+' corbeaux. Six s’envolent, puis trois autres les suivent. Combien restent sur le toit ?','num',b,'En tout, neuf oiseaux ont quitté le toit.'],
['Le bon départ','Il est 18 h 35. Les frères mettent 10 minutes pour arriver à la gare. Ils doivent partir après leur arrivée et avant 19 h. Quel départ choisir ?','pick',2,'Ajoute dix minutes à 18 h 35. Écarte aussi le départ de 19 h.',['18 h 40','19 h 00','18 h 50']],
['Les tickets déchirés','Le guichet n’accepte que les billets qui valent exactement 40. Sélectionne les trois bons billets.','multi','0,3,5','Vérifie chaque somme. Une dizaine vaut dix unités.',['23 + 17','50 − 9','4 + 10','65 − 25','18 + 12','4 dizaines']],
['Les places libres','La cabine offre 24 places. Avant l’arrivée des sept frères, 9 personnes sont assises. Combien de places resteront libres une fois les frères installés ?','num',8,'Réunis les deux groupes de passagers avant de chercher les places libres.'],
['La borne de secours','Les numéros gravés sur la borne avancent toujours du même nombre. Quel est le chiffre des unités du numéro manquant ?','num',c,'Trouve le pas entre deux nombres, puis garde seulement le dernier chiffre.',null,[c+8,c+12,c+16,'?',c+24].join('   ·   ')],
['Le regard du gardien','Quel plan permettra aux sept frères de sortir sans abîmer les automates ?','pick',2,'Le robot distingue les couvre-chefs, mais pas les visages.',['Donner tous les bonnets à Poucet.','Marcher derrière les automates.','Échanger les sept bonnets contre les sept couronnes.']],
['Le cadran incomplet','Dans chaque ligne et chaque colonne, chaque forme apparaît une seule fois. Que manque-t-il dans la case marquée ?','pick',1,'Dans la dernière colonne, repère les deux formes déjà présentes.',['▲','●','◆'],'●　▲　◆\n▲　◆　?\n◆　●　▲'],
['Les rouages','La première roue tourne à droite ↻. Chaque roue entraîne sa voisine en sens inverse. Sélectionne les roues qui tournent à gauche ↺.','multi','1,3,5','Alterne les sens. La deuxième va vers la gauche.',['Roue 1','Roue 2','Roue 3','Roue 4','Roue 5','Roue 6'],'⚙ ⚙ ⚙ ⚙ ⚙ ⚙'],
['La clé du coucou','Il y a '+(d+7)+' petites clés dorées dans une boîte. Les couronnes sont attachées par un cadenas chacune. Après avoir ouvert les sept cadenas, combien reste-t-il de clés ?','num',d,'Retire une clé pour chacun des sept frères.'],
['La cachette','Les frères ont laissé quatre messages. Un seul décrit exactement leur cachette. Lequel ?','pick',1,'Repère le mot qui précise que la pierre est vide à l’intérieur.',['Derrière le moulin','Sous un rocher creux','Dans un sapin','Au pied du téléphérique']],
['Les bonds de géant','Les bottes avancent de 7 lieues par bond. Pars de 0 et touche, dans l’ordre, les quatre endroits où Poucet se pose.','order','3,1,4,0','Ajoute sept à chaque étape. Deux nombres sont des pièges.',['28','14','24','7','21','16']],
['Le pont miroir','Le panneau de droite doit être le reflet de celui de gauche dans un miroir vertical. Choisis le bon reflet.','pick',2,'Le signe le plus proche du miroir reste près du miroir.',['◆ ● ▲ ▲','▲ ◆ ● ▲','▲ ▲ ● ◆'],'◆　●　▲　▲　│　?'],
['La dernière pierre','Poucet doit parcourir '+(21+e)+' lieues. Il fait trois bonds de sept lieues, puis marche jusqu’au coffre. Combien de lieues fait-il à pied ?','num',e,'Trois bonds de sept lieues font 21 lieues. Cherche ce qui manque.']
]}
function audioStop(){music.pause();music.onended=null;window.speechSynthesis?.cancel()}
function fx(ok=true){
 if(mute)return
 try{ac=ac||new AudioContext();ac.resume();let t=ac.currentTime
 for(let f of ok?[780,1565,2420]:[139,118]){
 let o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+(ok?.66:.18));o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.75)}
 }catch{}
}
function listen(i){audioStop();mute=false;$('sound').textContent='Son activé';music.src=i+'.mp3';music.play().catch(()=>{})}
function readQ(){audioStop();if(!window.speechSynthesis)return;mute=false;$('sound').textContent='Son activé';let u=new SpeechSynthesisUtterance(qs[state.i][1]);u.lang='fr-FR';u.rate=.88;speechSynthesis.speak(u)}
function fmt(){let s=state?.seconds||0;return String(Math.floor(s/60)).padStart(2,'0')+' min '+String(s%60).padStart(2,'0')+' s'}
function tick(){if(mode==='intro'||mode==='end'||pop.open||document.hidden||document.body.classList.contains('hiddenview'))return;state.seconds++;$('time').textContent='Ⅱ  '+fmt();if(state.seconds%5===0)save()}
setInterval(tick,1000);onpagehide=()=>{if(state)save()}
const buttons=(s,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+s+'</button>'
function bg(i){$('world').style.backgroundImage='url(scene'+i+'.webp)';if(i<6){let pic=new Image;pic.src='scene'+(i+1)+'.webp'}}
function gems(){return '<div class="row">'+Array.from({length:5},(_,i)=>'<span class="pebble '+(state.pebbles[i]?'':'empty')+'">'+(state.pebbles[i]||'·')+'</span>').join('')+'</div>'}
function start(newGame){if(newGame)state=fresh();qs=puzzles();save();render()}
function home(){mode='intro';bg(0);$('time').hidden=$('book').hidden=true
stage.innerHTML='<div class="intro"><small>Escape game　 /　 CE1　 ·　 30 à 40 min</small><h1>Poucet<span>et l’Ogre de métal</span></h1><p>Sept frères perdus dans la Forêt-Noire. Cinq pierres à retrouver. Un coffre pour ouvrir le chemin du retour.</p><div class="row">'+(state&&!state.won?buttons('Reprendre','start(false)','gold')+buttons('Nouvelle partie','restart()'):buttons('Entrer dans la forêt　→','start(true)','gold'))+buttons('Règles','rules()')+'</div><p><small>D’après Le Petit Poucet de Charles Perrault</small></p></div>'}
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
 frame(ch,'<div class="steps"><small>Le récit　·　'+(ch+1)+'/5</small>'+buttons('▷ Écouter','listen('+ch+')','light')+'</div><p class="story">'+stories[ch]+'</p><div class="foot">'+buttons('Les règles','rules()','light')+buttons('Explorer　→','state.story=false;render()','gold')+'</div>');return
 }
 mode='quiz'
 let [title,q,type,answer,hint,options,visual]=qs[i]
 let html='<div class="steps"><small>Énigme '+(i%4+1)+' / 4　'+[0,1,2,3].map(n=>'<i class="'+(n<=i%4?'lit':'')+'"></i>').join('')+'</small>'+buttons('Écouter','readQ()','light')+'</div><h2>'+title+'</h2><p>'+q+'</p>'
 if(visual&&type!=='map')html+='<div class="clue '+(i===5?'':'fig')+'">'+visual+'</div>'
 if(type==='num')html+='<output id="out" class="answer">?</output><div class="keys">'+[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(x=>buttons(x,'digit(\''+x+'\')')).join('')+'</div>'
 else if(type==='map'){sel=[0];html+='<div id="map" class="map"></div>'}
 else html+='<div class="'+(['multi','repeat'].includes(type)?'tiles':'choices')+'">'+options.map((s,j)=>buttons(s,'choose('+j+')','opt')).join('')+'</div>'
 if(['order','repeat','map','multi'].includes(type))html+='<div class="row">'+buttons('Effacer','resetPick()','light')+'<b id="seq"></b></div>'
 html+='<div id="feedback" aria-live="polite" class="msg"></div><div class="foot">'+buttons('Indice','hintMe()','light')+buttons('Vérifier　✓','check()','gold')+'</div>'
 frame(ch,html);if(type==='map')drawMap()
}
function drawMap(){
 $('map').innerHTML=Array.from({length:15},(_,j)=>[1,2,7,12,13,14,0,5,10,9,4].includes(j)?buttons(j===0?'➜':j===14?'R':[2,12].includes(j)?'●':sel.includes(j)?'•':'·','choose('+j+')',sel.includes(j)?'on':''):'<span class="tree">♠</span>').join('')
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
}
function hintMe(){let i=state.i;if(!state.hints.includes(i))state.hints.push(i);save();dialog('Une piste', '<p>'+qs[i][4]+'</p>')}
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
 frame(Math.floor(i/4),'<small>Énigme résolue　·　'+state.i+' / 20</small><h2>'+(end?'Une pierre retrouvée !':'Bien joué !')+'</h2><p>'+explain[i]()+'</p>'+(end?'<p>Note le chiffre <b class="secret">'+state.pebbles.at(-1)+'</b> sur ta feuille. Il est aussi dans ton carnet.</p>':'')+'<div class="foot">'+buttons(state.i===20?'Aller au coffre →':end?'Continuer le voyage →':'Énigme suivante →','render()','gold')+'</div>')
}
const explain=[
()=> 'Poucet a laissé un repère à chaque croisement. Il avait prévu le chemin du retour.',
()=> 'Le motif complet est ● ▲ ● ◆. Après le premier rond, il manquait ▲ ● ◆.',
()=> 'Deux pas à droite, deux vers le bas et deux à droite. Les deux cailloux sont sur le chemin.',
()=> (state.values[0]+17)+' − 12 − 5 = '+state.values[0]+'. Les frères atteignent le refuge.',
()=> 'Le message, puis les miettes, les oiseaux et enfin la tour. Poucet peut maintenant voir au loin.',
()=> 'Les premières lettres forment L A C. En route pour le lac !',
()=> '3 + 3 + 3 + 3 = 12. Les deux éclats cachés ne se voient pas. Il en reste 10.',
()=> (state.values[1]+9)+' − 6 − 3 = '+state.values[1]+'. Les corbeaux libèrent le passage.',
()=> 'Les frères arrivent à 18 h 45. La cabine de 18 h 50 part cinq minutes plus tard.',
()=> '23 + 17, 65 − 25 et 4 dizaines valent bien 40.',
()=> '9 + 7 = 16 passagers. Il reste 24 − 16 = 8 places.',
()=> 'Le pas est de 4. Le numéro manquant est '+(20+state.values[2])+'. La cabine démarre !',
()=> 'Avec les couronnes, les frères peuvent tromper le capteur du gardien.',
()=> 'La colonne contient déjà un losange et un triangle. Il manque le rond.',
()=> 'Une roue sur deux tourne à gauche. Ce sont les roues 2, 4 et 6.',
()=> (state.values[3]+7)+' − 7 = '+state.values[3]+'. Les frères échangent leurs bonnets contre les couronnes et filent vers la sortie.',
()=> 'Le creux du rocher est assez grand pour cacher les sept frères.',
()=> 'Les bottes mènent Poucet à 7, 14, 21, puis 28 lieues.',
()=> 'Le miroir inverse l’ordre. Le losange se retrouve tout à droite.',
()=> '3 × 7 = 21. Il reste '+(21+state.values[4])+' − 21 = '+state.values[4]+' lieues. Le coffre est devant toi.'
]
let wheels=[]
function vault(){mode='safe';wheels=[0,0,0,0,0]
frame(5,'<small>La serrure à cinq chiffres</small><h2>Ouvre la passerelle</h2><p>Tourne les molettes pour reproduire les chiffres des pierres dans l’ordre du voyage. Consulte ton carnet si besoin.</p><div class="wheels">'+wheels.map((_,j)=>'<div class="wheel"><button aria-label="Augmenter le chiffre '+(j+1)+'" onclick="spin('+j+',1)">▲</button><b id="w'+j+'">0</b><button aria-label="Diminuer le chiffre '+(j+1)+'" onclick="spin('+j+',-1)">▼</button></div>').join('')+'</div><div id="feedback" class="msg" role="status"></div><div class="foot">'+buttons('Carnet',"$('book').click()",'light')+buttons('Déverrouiller','unlock()','gold')+'</div>')}
function spin(i,v){wheels[i]=(wheels[i]+v+10)%10;$('w'+i).textContent=wheels[i];$('feedback').textContent='';fx(false)}
function unlock(){if(mode!=='safe')return;if(wheels.join('')!==state.pebbles.join('')){fx(false);$('feedback').textContent='Le verrou résiste. Vérifie l’ordre des pierres.';return}
fx();state.won=true;save();mode='end';$('world').classList.add('unlock');stage.style.visibility='hidden';$('time').hidden=$('book').hidden=true
setTimeout(()=>{stage.style.visibility='';$('world').classList.remove('unlock');ending()},1400)}
function ending(){mode='end';bg(6);$('book').hidden=$('time').hidden=true
frame(6,'<small>20 énigmes réussies　·　'+fmt()+'</small><h2>Bravo, les sept frères sont réunis !</h2><p>'+stories[5]+'</p><p><b>À discuter en classe</b> — À quel moment Poucet a-t-il fait preuve de prévoyance ?</p><div class="foot">'+buttons('▷ Écouter','listen(5)','light')+buttons('Rejouer','start(true)','gold')+'</div>');$('stage').querySelector('.chapter small').textContent='Fin du voyage'}
document.onkeydown=e=>{if(pop.open||mode!=='quiz'||document.body.classList.contains('hiddenview'))return;if(qs[state.i][2]==='num'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(/^\d$/.test(e.key))digit(e.key);if(e.key==='Backspace')digit('⌫');if(e.key==='Enter'){e.preventDefault();check()}}}
home()
