const things=['La peau gravée','La dalle','Le cheval','Le billet','La boussole','Le scarabée','La chaîne','Le blason','Le registre','La montre','Le miroir','Le pont','La copie','Le drone','L’étoile']
const people=['Le peintre','Le batelier','La gardienne','Le gardien de l’île','Lila']
const tales=[
'« La rivière monte à vue d’œil ! Une fillette a déposé trois objets dans ma grotte. Elle m’a demandé de les protéger. Sur la peau, tu trouveras un chemin. Sur la pierre, des formes. Le petit cheval, lui, cache un message. »',
'« J’ai fait traverser le Nil à un homme vêtu de bleu. Lorsqu’il est descendu de ma barque, il a perdu un billet. Une boussole et un scarabée luisent encore sur la rive. Examine-les avant que le courant les emporte ! »',
'« La nuit dernière, un inconnu a franchi le pont-levis. Il boitait légèrement. Ma chaîne et mon blason gardent la trace de son passage. Consulte le registre du château pour découvrir son nom. »',
'« La tempête a dispersé les morceaux du paysage que Lila avait dessiné. Assemble-les pour retrouver la montre, le miroir et le pont. Souviens-toi du numéro de la montre. Les machines savent imiter les visages ! »',
'« C’est moi, Lila ! Enfin… c’est ce que disent aussi mes doubles. Vérifie le numéro de ma montre. Ensuite, il faudra déjouer la surveillance du drone et remettre en marche l’étoile du laboratoire. »']
const coords=[[[29,65],[51,36],[72,70]],[[26,73],[57,66],[82,45]],[[32,62],[58,34],[83,73]],[[31,71],[54,40],[81,70]],[[33,64],[62,29],[84,69]]]
const numeric=[2,3,5,9,11,14]
let chapter=0,target=-1,typed='',selected=-1
function sprite(i){return '<i class=sprite style="--x:'+i%4*100/3+'%;--y:'+Math.floor(i/4)*100/3+'%"></i>'}
function visitDone(i){return s.found.includes(i)}
function explore(){
 s.found??=s.answers.map((_,i)=>i)
 s.met??=[]
 chapter=Math.floor((s.answers.length-(s.page==='reward'?1:0))/3)
 const j=chapter,finished=s.answers.length===(j+1)*3,locked=j===3&&!s.assembled&&!finished
 let pic=[1,2,5,7,6][j]
 scene(pic)
 let board='<div class=world><div class=place><div class=tag>Mission '+(j+1)+' / 5　 •　 '+(s.answers.length-3*j)+' / 3</div><h2>'+eras[j]+'</h2></div><button class=renard onclick="guide()"><img src=https://bleja972-github-io.pages.dev/jeux/les-cinq-eclats-du-temps-ce1/renard.webp alt=""><span>Renard · Parler</span></button>'
 if(!locked)coords[j].forEach(([x,y],n)=>{
 let i=j*3+n
 board+='<button class="object '+(visitDone(i)?'done':'')+'" style="left:'+x+'%;top:'+y+'%" onclick="inspect('+i+')">'+sprite(i)+'<span>'+(visitDone(i)?'✓ ':'')+things[i]+'</span></button>'
 })
 else board+='<button class=object style="left:55%;top:52%" onclick="puzzle()">'+sprite(0)+'<span>Paysage déchiré</span></button>'
 board+='<aside class=strip>'+btn(people[j]+' · Parler','witness()')+'<strong>'+(finished?'✦ '+relic[j]+' retrouvé !':locked?'Répare le paysage.':'Examine les objets lumineux.')+'</strong>'+btn('Voyages','route()')+(finished?btn(j===4?'Le coffre':'Voyager →','next()',true):'')+'</aside></div>'
 app.innerHTML=board
 if(s.page==='reward'){reward();return}
 if(!s.met[j])witness()
}
function route(){
 popup('La piste du diamant','<p>Chaque époque protège un éclat. Les épreuves ouvrent le passage suivant.</p>'+eras.map((e,i)=>'<div class=record>'+(i+1)+' · '+e+'　'+(s.answers.length>=3*i+3?'✓ '+relic[i]:i===chapter?'En cours':'Verrouillé')+'</div>').join(''))
}
function witness(){
 s.met[chapter]=true;save()
 popup(people[chapter],'<p id=story>'+tales[chapter]+'</p>',btn('▷ Écouter','read()')+btn('Explorer','closeBox()',true))
}
function guide(){
 let left=things.filter((x,i)=>Math.floor(i/3)===chapter&&!visitDone(i))
 popup('Inspecteur Renard','<p id=story>'+(chapter===3&&!s.assembled&&left.length?'Touche le paysage déchiré. Échange deux morceaux à la fois pour le reconstruire.':left.length?'Il reste à examiner ces objets. '+left.join(', ')+'. Cherche-les dans le décor. Tu peux choisir leur ordre.':'L’éclat est à toi ! Utilise le bouton doré pour poursuivre notre voyage.')+'</p><p>Quand tu écris un nombre, je note son chiffre des unités. Quand tu choisis une réponse, je note son numéro doré. Ensemble, ces chiffres ouvriront le coffre.</p>',btn('Écouter','read()')+btn('Compris','closeBox()',true))
}
function puzzle(){
 s.pieces??=[2,0,3,1]
 let html='<img class=art src="https://bleja972-github-io.pages.dev/jeux/les-cinq-eclats-du-temps-ce1/7.webp" alt="Modèle"><p>Choisis deux morceaux à échanger. Retrouve le paysage du modèle.</p><div class=pieces>'+s.pieces.map((v,i)=>'<button aria-label="Morceau '+(i+1)+'" class="'+(selected===i?'picked':'')+'" style="background-position:'+v%2*100+'% '+Math.floor(v/2)*100+'%" onclick="swap('+i+')"></button>').join('')+'</div>'
 popup('Le dessin de Lila',html)
}
function swap(i){
 if(selected===-1)selected=i
 else{let a=s.pieces;[a[i],a[selected]]=[a[selected],a[i]];selected=-1;save()}
 if(s.pieces.every((x,j)=>x===j)){s.assembled=true;save();sound(true);closeBox();explore()}else puzzle()
}
function inspect(i){
 target=i;typed=''
 let q=questions[i]
 if(visitDone(i))return popup(things[i],'<p>'+q[6]+'</p>')
 if(i===14&&!visitDone(12))return popup('L’étoile est éteinte','Retrouve d’abord la vraie Lila en examinant la copie.')
 if(chapter===1||i===14)scene(q[0])
 let pad=numeric.includes(i)
 let field=pad?'<div class=pad><output id=entry>?</output>'+btn('Valider','validate()',true)+[1,2,3,4,5,6,7,8,9,0,'C','⌫'].map((v,n)=>btn(v,'typeNum('+n+')')).join('')+'</div>':'<div class=answers>'+s.order[i].map((k,n)=>'<button onclick="choose('+n+')" aria-label="Réponse '+(n+1)+'"><span>'+(n+1)+'</span>'+q[4][k]+'</button>').join('')+'</div>'
 popup(q[1],'<div id=story>'+q[2]+'<br><b>'+q[3]+'</b></div>'+(q[7]||'')+field+'<div role=status class=note id=msg></div>',btn('▷ Écouter','read()')+btn('Indice','tip()')+btn('Retour','closeBox()'))
}
function typeNum(n){typed=n===11?typed.slice(0,-1):n===10?'':typed.length<3?typed+((n+1)%10):typed;$('entry').textContent=typed||'?'}
document.addEventListener('keydown',e=>{
 if(!modal.open||!$('entry')||e.ctrlKey||e.altKey||e.metaKey)return
 if(/^\d$/.test(e.key))typeNum((+e.key+9)%10)
 else if(e.key==='Backspace')typeNum(11)
 else if(e.key==='Enter')validate()
 else return
 e.preventDefault()
})
function tip(){$('msg').textContent=questions[target][5]}
function validate(){if(typed===questions[target][4][0])return accept(+typed%10);typed='';$('entry').textContent='?';miss()}
function choose(n){if(s.order[target][n]===0)accept(n+1);else miss()}
function miss(){$('msg').textContent='Cette piste ne convient pas. Relis la consigne ou demande un indice.'}
function accept(d){
 if(visitDone(target))return
 stop();s.found.push(target);s.answers.push(d);sound();change('reward')
}
function reward(){
 const i=s.found.at(-1),end=s.answers.length%3===0
 popup(end?'Éclat retrouvé !':'Indice retrouvé !','<div class=prize>'+sprite(end?[2,5,7,9,14][chapter]:i)+'<div>'+questions[i][6]+'<p><b>Chiffre ajouté au carnet　'+s.answers.at(-1)+'</b></p></div></div>',btn(end?s.tests?'Défi logique →':chapter===4?'Vers le coffre':'Voyager vers '+eras[chapter+1]:'Explorer la suite','closeBox();next()',true))
}
modal.addEventListener('close',()=>{stop();if(!modal.open&&s?.page==='question'&&document.body.classList.contains('field'))scene([1,2,5,7,6][chapter])})
modal.addEventListener('cancel',e=>{if(s?.page==='reward'&&modal.querySelector('.prize')){e.preventDefault();closeBox();next()}})
function collected(i){
 const a=s.answers.slice(3*i,3*i+3)
 if(s.tests?.[i]!=null)a.push(s.tests[i])
 return a
}
const trials=[
 ['Le collier du clan','Le peintre referme sa main sur trois perles gravées. « Pour traverser le temps, enfile-les dans le bon ordre. Le carré vient juste après le cercle. Le triangle est avant le cercle. »','Touche les trois perles de gauche à droite dans l’ordre demandé.','Le cercle et le carré doivent rester voisins. Que reste-t-il à placer devant eux ?','Le triangle vient en premier, puis le cercle et enfin le carré.'],
 ['La balance du scribe','Dans une salle secrète, le scribe pèse des bijoux. Les deux balances sont en équilibre. Chaque scarabée a le même poids.','Combien de pièces pèse un seul scarabée ?','Cherche d’abord le poids de la clé. Retire-le du poids de la deuxième balance.','Les deux clés pèsent 8 pièces. Une clé en pèse 4. Le scarabée pèse donc 11 − 4, soit 7 pièces.'],
 ['Les trois coffrets','La gardienne cache une clé dans un seul coffret. « Méfie-toi des inscriptions. Une seule dit la vérité. »','Quel coffret contient la clé ?','Les deux premières phrases se contredisent. L’une des deux est forcément vraie. Que peux-tu en déduire sur la troisième ?','Les deux premières inscriptions sont contraires. La troisième est donc fausse. La clé est dans le coffret 3.'],
 ['La marche des géants','Le gardien trace neuf cases dans le sable. « Pars de l’étoile. Avance d’une case par flèche, sans sauter de case. »','Touche uniquement la case où tu arrives.','Pars de la case 7. Les deux premières flèches te conduisent à la case 5.','Le trajet passe par 7, 4, 5, 2, 3 et se termine en 6.'],
 ['Le circuit de Lila','Deux plaques commandent la machine. Lila t’explique la règle. « Une lumière allumée sur une seule plaque reste allumée. Deux lumières au même endroit s’annulent. »','Sur la dernière plaque, allume toutes les cases qui restent.','Compare les plaques case par case. En haut à gauche, deux lumières s’annulent.','Les cases 1 et 5 s’annulent. Les cases 2, 4 et 6 restent allumées. Il y a donc 3 lumières.']
]
let pattern=[]
function showGate(){
 chapter=s.answers.length/3-1;scene([1,3,5,7,0][chapter]);pattern=[]
 app.innerHTML='<div class=world><aside class=strip>'+btn('Reprendre le défi','gatePanel()',true)+btn('Carnet','book()')+'</aside></div>'
 if(s.tests.length>chapter)gateWin();else gatePanel()
}
function gatePanel(){
 if(s.tests.length>chapter)return gateWin();let [title,text,task]=trials[chapter]
 popup(title,'<div class=tag>Passage du temps　◆　'+(chapter+1)+' / 5</div><div id=story><p>'+text+'</p><b>'+task+'</b></div><div id=board></div><div id=msg role=status class=note></div>',btn('▷ Écouter','read()')+btn('Indice','gateHint()')+btn('Vérifier','gateCheck()',true))
 paintGate()
}
function gateHint(){$('msg').textContent=trials[chapter][3]}
function grid(keys,editable=false){
 return '<div class=lights>'+Array.from({length:6},(_,k)=>'<button aria-label="Case '+(k+1)+'" aria-pressed="'+keys.includes(k+1)+'" '+(editable?'onclick="markGate('+(k+1)+')"':'disabled')+'>'+(k+1)+'</button>').join('')+'</div>'
}
function paintGate(){
 let pick=(v,label)=>'<button aria-pressed="'+pattern.includes(v)+'" onclick="markGate('+v+')">'+label+'</button>'
 let a=''
 if(chapter===0)a='<div class=beads>'+[2,0,1].map((v,i)=>pick(v,fig(v)+'<small>'+['Carré','Cercle','Triangle'][i]+'</small>')).join('')+'</div><div class=thread>'+[0,1,2].map(k=>pattern[k]==null?'<span>?</span>':fig(pattern[k])).join('')+'</div><small>Retouche une perle pour la retirer.</small>'
 if(chapter===1)a='<div class=scales>'+sprite(15)+sprite(15)+'<strong>= 8 pièces</strong>'+sprite(15)+sprite(5)+'<strong>= 11 pièces</strong></div><div class=beads>'+[3,4,5,6,7,8,9].map(v=>pick(v,v)).join('')+'</div>'
 if(chapter===2)a='<div class=boxes>'+['La clé est dans le coffret 2.','La clé n’est pas dans le coffret 2.','La clé n’est pas dans le coffret 3.'].map((m,i)=>pick(i+1,'<strong>'+(i+1)+'</strong>'+m)).join('')+'</div>'
 if(chapter===3)a='<div class=arrows aria-label="Haut, droite, haut, droite, bas">↑ → ↑ → ↓</div><div class=mapgrid>'+Array.from({length:9},(_,i)=>pick(i+1,i===6?'★ 7':i+1)).join('')+'</div>'
 if(chapter===4)a='<div class=circuits>'+grid([1,2,5])+'<b>+</b>'+grid([1,4,5,6])+'<b>→</b>'+grid(pattern,true)+'</div><small>Les lumières allumées portent une étoile.</small>'
 $('board').innerHTML=a
}
function markGate(v){
 if(chapter===0||chapter===4)pattern=pattern.includes(v)?pattern.filter(k=>k!==v):[...pattern,v]
 else pattern=[v]
 sound();$('msg').textContent='';paintGate()
}
function gateCheck(){
 if(s.page!=='logic'||s.tests.length!==chapter)return
 const submitted=chapter===4?[...pattern].sort():pattern
 if(submitted.join()!==[[1,0,2],[7],[3],[6],[2,4,6]][chapter].join()){
 $('msg').textContent='Le passage reste fermé. Tu peux modifier ta réponse ou demander un indice.';return}
 const d=chapter===0?pattern.indexOf(2)+1:chapter===4?pattern.length:pattern[0]
 s.tests.push(d);save();sound(true);stop();gateWin()
}
function gateWin(){
 let d=s.tests[chapter]
 popup('Passage ouvert !','<p>'+trials[chapter][4]+'</p><b>'+(chapter===0?'Place du carré':chapter===4?'Nombre de lumières':'Ta réponse')+'　'+d+'</b><p>Ce quatrième chiffre rejoint ton carnet.</p>',btn(chapter===4?'Au coffre':'Voyager vers '+eras[chapter+1],'closeBox();next()',true))
}
