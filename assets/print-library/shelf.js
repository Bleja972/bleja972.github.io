const removedSheets=new Set(["/Chronomaths_20_series_A5_double_A4_zh.pdf","/Fritz_CE1_exercices_zh.pdf","/Fritz_CE2_exercices_zh.pdf","/Fritz_CP_exercices_zh.pdf","/L_ours_de_la_banquise_CE1_zh.pdf","/Mission_Neon_robot_des_cristaux_CE1_zh.pdf","/cabinet-leonard-cm2-exercices-zh.pdf","/en/games/solides-autour-de-nous/solides-ZH (3).pdf","/franchir-la-dizaine-superieure-exercices-zh.pdf","/jeux/formes-autour-de-nous/formes-exercices-zh.pdf","/le-billard-ce1-nouveaux-defis-zh.pdf","/mission-fractions-ce1-cahier-zh.pdf","/mission-geometrie-expert-cm1-exercices-zh.pdf","/mission-solides-3d-ce1-exercices-zh.pdf","/mission-solides-3d-cm1-exercices-zh.pdf","/mission-tables-multiplication-ce1-exercices-zh.pdf","/mission-tables-multiplication-ce2-exercices-zh.pdf","/numeration-1000-ce1-zh.pdf","/pdf/Baie-zh.pdf","/pdf/Bulles_en_duo_CE1_zh.pdf","/pdf/Fabrique-CE2-zh.pdf","/pdf/Fabrique-CM1-zh.pdf","/pdf/Fabrique-CM2-zh.pdf","/pdf/Fabrique-des-partages-CE2-zh.pdf","/pdf/Fritz_CE1_exercices_zh (1).pdf","/pdf/Fritz_CE1_exercices_zh.pdf","/pdf/Fritz_CE2_exercices_zh.pdf","/pdf/Fritz_CP_exercices_zh.pdf","/pdf/Le_chemin_du_kangourou_CE1_zh.pdf","/pdf/Lucius-CE2-ZH-Corrige-Couleur.pdf","/pdf/Lucius-CE2-ZH-Corrige-Eco-A4.pdf","/pdf/Lucius-CE2-ZH-Corrige-Eco.pdf","/pdf/Lucius-CE2-ZH-Livret-Couleur.pdf","/pdf/Lucius-CE2-ZH-Livret-Eco-A4.pdf","/pdf/Lucius-CE2-ZH-Livret-Eco.pdf","/pdf/Lucius-CM1-ZH-Corrige-Couleur.pdf","/pdf/Lucius-CM1-ZH-Corrige-Eco-A4.pdf","/pdf/Lucius-CM1-ZH-Corrige-Eco.pdf","/pdf/Lucius-CM1-ZH-Livret-Couleur.pdf","/pdf/Lucius-CM1-ZH-Livret-Eco-A4.pdf","/pdf/Lucius-CM1-ZH-Livret-Eco.pdf","/pdf/Mission_Division_CE1_exercices_et_corrige_zh.pdf","/pdf/Pirates-zh.pdf","/pdf/adding-9-19-29-worksheets-zh.pdf","/pdf/billard-champions-ce2-zh.pdf","/pdf/billard-champions-cm1-zh.pdf","/pdf/billard-champions-cp-zh.pdf","/pdf/blackbeard/zh-ce1-answers-color.pdf","/pdf/blackbeard/zh-ce1-answers-eco-a4.pdf","/pdf/blackbeard/zh-ce1-answers-eco.pdf","/pdf/blackbeard/zh-ce1-book-color.pdf","/pdf/blackbeard/zh-ce1-book-eco-a4.pdf","/pdf/blackbeard/zh-ce1-book-eco.pdf","/pdf/blackbeard/zh-ce2-answers-color.pdf","/pdf/blackbeard/zh-ce2-answers-eco-a4.pdf","/pdf/blackbeard/zh-ce2-answers-eco.pdf","/pdf/blackbeard/zh-ce2-book-color.pdf","/pdf/blackbeard/zh-ce2-book-eco-a4.pdf","/pdf/blackbeard/zh-ce2-book-eco.pdf","/pdf/blackbeard/zh-cm1-answers-color.pdf","/pdf/blackbeard/zh-cm1-answers-eco-a4.pdf","/pdf/blackbeard/zh-cm1-answers-eco.pdf","/pdf/blackbeard/zh-cm1-book-color.pdf","/pdf/blackbeard/zh-cm1-book-eco-a4.pdf","/pdf/blackbeard/zh-cm1-book-eco.pdf","/pdf/blackbeard/zh-cp-answers-color.pdf","/pdf/blackbeard/zh-cp-answers-eco-a4.pdf","/pdf/blackbeard/zh-cp-answers-eco.pdf","/pdf/blackbeard/zh-cp-book-color.pdf","/pdf/blackbeard/zh-cp-book-eco-a4.pdf","/pdf/blackbeard/zh-cp-book-eco.pdf","/pdf/calcul-mental-ce1-periode-1-zh.pdf","/pdf/calcul-mental-ce1-periode-2-zh.pdf","/pdf/choco-m929-zh.pdf","/pdf/choco-plus999-zh.pdf","/pdf/chocolaterie-9-19-29-zh.pdf","/pdf/chocolaterie-additions-zh.pdf","/pdf/chocolaterie-soustractions-zh.pdf","/pdf/complements-a-10-ce1-exercices-zh.pdf","/pdf/crabes-salines-ce1-zh.pdf","/pdf/crabes-salines-ce2-zh.pdf","/pdf/crabes-salines-cp-zh.pdf","/pdf/crabes-tombolo-pairs-impairs-zh.pdf","/pdf/dominos-bubbles-10-59-zh.pdf","/pdf/dominos-dinosaur-100-1000-zh.pdf","/pdf/dominos-jupiter-500-9999-zh.pdf","/pdf/dominos-mars-10-100-zh.pdf","/pdf/dominos-multiplication-division-manga-zh.pdf","/pdf/dominos-number-bonds-100-balloons-zh.pdf","/pdf/dominos-number-bonds-1000-colours-zh.pdf","/pdf/dominos-number-bonds-1000-football-zh.pdf","/pdf/dominos-number-lines-arctic-zh.pdf","/pdf/dominos-number-lines-savanna-zh.pdf","/pdf/dominos-number-lines-step10-savanna-zh.pdf","/pdf/dominos-number-lines-step2-savanna-zh.pdf","/pdf/dominos-number-lines-step5-savanna-zh.pdf","/pdf/dominos-numbers-100-200-zh.pdf","/pdf/dominos-representations-50-100-banquise-cp-ce1-zh.pdf","/pdf/dominos-representations-nombres-banquise-cp-zh.pdf","/pdf/dominos-solar-system-100-500-zh.pdf","/pdf/dominos-times-tables-2-10-blocks-zh.pdf","/pdf/dominos-times-tables-underwater-zh.pdf","/pdf/evaluations-calcul-mental-ce2-periode-1-zh.pdf","/pdf/evaluations-calcul-mental-ce2-periode-2-zh (1).pdf","/pdf/evaluations-calcul-mental-ce2-periode-2-zh.pdf","/pdf/evaluations-calcul-mental-ce2-periode-3-zh.pdf","/pdf/evaluations-calcul-mental-ce2-periode-4-zh.pdf","/pdf/evaluations-calcul-mental-ce2-periode-5-zh.pdf","/pdf/evaluations-calcul-mental-cm1-livret-1-zh.pdf","/pdf/evaluations-calcul-mental-cm1-livret-2-zh.pdf","/pdf/evaluations-calcul-mental-cm1-livret-3-zh.pdf","/pdf/evaluations-calcul-mental-cm1-livret-4-zh.pdf","/pdf/evaluations-calcul-mental-cm1-livret-5-zh.pdf","/pdf/fish-number-challenge-add-subtract-ce1-zh.pdf","/pdf/grille-mystere-ce1-zh.pdf","/pdf/grille-mystere-ce2-zh.pdf","/pdf/ile-mysterieuse-soustractions-exercices-zh.pdf","/pdf/la-course-aux-macarons-cm2-zh.pdf","/pdf/labo-des-calculs-exercices-zh.pdf","/pdf/machine-leonard-retenues-ce1-zh.pdf","/pdf/mine-diamants-zh.pdf","/pdf/mission-abysses-zh.pdf","/pdf/mission-calcul-cm1-livret-1-zh.pdf","/pdf/mission-complements-100-exercices-zh.pdf","/pdf/mission-enlever-9-19-29-exercices-zh.pdf","/pdf/mission-franchir-la-dizaine-exercices-zh.pdf","/pdf/mission-mars-additions-exercices-zh.pdf","/pdf/mission-soustraire-a-100-exercices-zh.pdf","/pdf/mission-tables-multiplication-ce1-cartes-autonomes-zh.pdf","/pdf/mission-tables-multiplication-ce2-cartes-autonomes-zh.pdf","/pdf/n10-zh.pdf","/pdf/n100-zh.pdf","/pdf/n1000-zh.pdf","/pdf/nanuq-ce1-zh.pdf","/pdf/patisserie-ce1-zh.pdf","/pdf/patisserie-ce2-zh.pdf","/pdf/patisserie-cm1-zh.pdf","/pdf/patisserie-cm2-zh.pdf","/pdf/patisserie-cp-zh.pdf","/pdf/patisserie-decimaux-cm1-zh.pdf","/pdf/patisserie-decimaux-cm2-zh.pdf","/pdf/patisserie-proportionnalite-cm1-zh.pdf","/pdf/patisserie-proportionnalite-cm2-zh.pdf","/pdf/popeye-ce1-8-exercices-zh.pdf","/pdf/popeye-ce1-pas-mystere-zh.pdf","/pdf/popeye-ce1-zh.pdf","/pdf/popeye-ce2-zh.pdf","/pdf/popeye-cp-zh.pdf","/pdf/riviere-cp-zh.pdf","/pdf/salines-cm1-zh.pdf","/pdf/salines-cm2-zh.pdf","/pdf/temple-des-doubles-exercices-zh.pdf","/pdf/train-ce1-p1-zh.pdf","/pdf/train-ce1-p2-zh.pdf","/pdf/vallee-des-moities-exercices-4-pages-zh.pdf","/pdf/volcan-suites-ce1-zh.pdf","/pdf/voyage-centre-terre-presque-doubles-exercices-zh.pdf","/zh/games/cartons-montessori-ce1/exercises.pdf","/zh/games/cartons-montessori-ce2/exercises.pdf","/zh/games/cartons-montessori-cp/exercises.pdf","/zh/games/le-compte-est-bon-ce1/Machine-CE1-zh.pdf","/zh/games/le-compte-est-bon-ce2/Machine-CE2-zh.pdf","/zh/games/mission-pirates/Diamant-zh.pdf","/zh/games/solides-autour-de-nous/grenier-ce1-zh.pdf","/zh/pdf/bulles-duo-ce2.pdf","/zh/pdf/chocolate-factory-ce2.pdf","/zh/pdf/chocolate-factory-cp.pdf","/zh/pdf/chocolaterie-dizaine-ce1.pdf","/zh/pdf/chocolaterie-dizaine-inferieure-ce1.pdf","/zh/pdf/cinq-eclats-temps-ce2.pdf","/zh/pdf/crabes-tombolo-ce2.pdf","/zh/pdf/diamond-mine-cp.pdf","/zh/pdf/droite-numerique-t-rex-ce2.pdf","/zh/pdf/enchanted-maths-cp.pdf","/zh/pdf/galilee-six-eclipses.pdf","/zh/pdf/gauss-cinq-secrets-ce1.pdf","/zh/pdf/gauss-defis-6-10-ce1.pdf","/zh/pdf/leonard-additions-ce1.pdf","/zh/pdf/leonard-ce1.pdf","/zh/pdf/leonard-cp.pdf","/zh/pdf/leonard-sans-echange-ce1.pdf","/zh/pdf/leonardo-solids-cp.pdf","/zh/pdf/martinique-yoles-cp.pdf","/zh/pdf/mission-banquise-ce1.pdf","/zh/pdf/naissance-tortues-ce2.pdf","/zh/pdf/nombres-espace-ce2.pdf","/zh/pdf/number-fish-cp.pdf","/zh/pdf/number-machine-cp.pdf","/zh/pdf/pirate-treasure-cp.pdf","/zh/pdf/presque-doubles-ce1.pdf","/zh/pdf/royaume-doubles-moities-ce2.pdf","/zh/pdf/sea-turtles-cp.pdf","/zh/pdf/secret-du-diamant-ce2.pdf","/zh/pdf/soustractions-par-cassage-ce2-cm1.pdf","/zh/pdf/tens-train-cp.pdf","/zh/pdf/tour-yoles-ce2.pdf","/zh/pdf/train-des-milliers-ce2.pdf","/zh/pdf/traversee-halloween-10.pdf","/zh/pdf/traversee-halloween-100.pdf"])
import {file} from './local-files.js'
const genGrades={"calculs-poses-seyes": ["CP", "CE1", "CE2", "CM1", "CM2"], "droites-graduees": ["CP", "CE1", "CE2", "CM1", "CM2"], "materiel-numeration": ["CP", "CE1", "CE2", "CM1", "CM2"], "abaques": ["CP", "CE1", "CE2", "CM1", "CM2"], "tableaux-numeration": ["CP", "CE1", "CE2", "CM1", "CM2"], "cibles-numeration": ["CP", "CE1", "CE2", "CM1", "CM2"], "chateau-nombres": ["CP", "CE1", "CE2", "CM1", "CM2"], "pairs-impairs": ["CP", "CE1", "CE2", "CM1", "CM2"], "encadrement-nombres": ["CP", "CE1", "CE2", "CM1", "CM2"], "arrondis-nombres": ["CE2", "CM1", "CM2"], "chronomaths": ["CP", "CE1", "CE2", "CM1", "CM2"], "complements": ["CP", "CE1", "CE2", "CM1", "CM2"], "multiplications-divisions": ["CP", "CE1", "CE2", "CM1", "CM2"], "fleurs-nombres": ["CP", "CE1", "CE2", "CM1", "CM2"], "pyramides-calcul": ["CP", "CE1", "CE2", "CM1", "CM2"], "carres-magiques": ["CE1", "CE2", "CM1", "CM2"], "divisibilite-multiples": ["CE2", "CM1", "CM2"], "fractions": ["CP", "CE1", "CE2", "CM1", "CM2"], "fractions-decimales": ["CM1", "CM2"], "pourcentages": ["CM2"], "problemes-barres": ["CP", "CE1", "CE2", "CM1", "CM2"], "defis-mathematiques": ["CP", "CE1", "CE2", "CM1", "CM2"], "conversions-mesures": ["CP", "CE1", "CE2", "CM1", "CM2"], "mesures-longueurs": ["CP", "CE1", "CE2", "CM1", "CM2"], "contenances": ["CP", "CE1", "CE2", "CM1", "CM2"], "balances": ["CP", "CE1", "CE2", "CM1", "CM2"], "thermometres": ["CP", "CE1", "CE2", "CM1", "CM2"], "monnaie": ["CP", "CE1", "CE2", "CM1", "CM2"], "horloges": ["CP", "CE1", "CE2", "CM1", "CM2"], "calendriers": ["CP", "CE1", "CE2", "CM1", "CM2"], "calculs-durees": ["CP", "CE1", "CE2", "CM1", "CM2"], "symetrie": ["CP", "CE1", "CE2", "CM1", "CM2"], "angles": ["CP", "CE1", "CE2", "CM1", "CM2"], "figures-planes-lignes": ["CP", "CE1", "CE2"], "tangrams": ["CP", "CE1", "CE2", "CM1", "CM2"], "geoplans": ["CP", "CE1", "CE2", "CM1", "CM2"], "programmes-construction": ["CP", "CE1", "CE2", "CM1", "CM2"], "solides": ["CP", "CE1", "CE2", "CM1", "CM2"], "empilements-cubes": ["CP", "CE1", "CE2", "CM1", "CM2"], "patrons-solides": ["CP", "CE1", "CE2", "CM1", "CM2"], "codage-deplacements": ["CP", "CE1", "CE2", "CM1", "CM2"], "frises-pavages": ["CP", "CE1", "CE2", "CM1", "CM2"], "aires-perimetres": ["CE1", "CE2", "CM1", "CM2"], "diagrammes-graphiques": ["CP", "CE1", "CE2", "CM1", "CM2"], "tableaux-double-entree": ["CP", "CE1", "CE2", "CM1", "CM2"], "proportionnalite": ["CM1", "CM2"], "echelles-plans": ["CM1", "CM2"], "fluence": ["CP", "CE1", "CE2", "CM1", "CM2"], "syllabes": ["CP", "CE1", "CE2", "CM1", "CM2"], "lecture-dys": ["CP", "CE1", "CE2", "CM1", "CM2"], "lecture-comprehension": ["CP", "CE1", "CE2", "CM1", "CM2"], "inferences": ["CP", "CE1", "CE2", "CM1", "CM2"], "graphemes-phonemes": ["CP", "CE1", "CE2", "CM1", "CM2"], "rebus-illustres": ["CP", "CE1", "CE2", "CM1", "CM2"], "analyse-grammaticale": ["CE1", "CE2", "CM1", "CM2"], "sujet-verbe": ["CP", "CE1", "CE2", "CM1", "CM2"], "types-phrases": ["CP", "CE1", "CE2", "CM1", "CM2"], "formes-phrases": ["CP", "CE1", "CE2", "CM1", "CM2"], "phrases-melangees": ["CP", "CE1", "CE2", "CM1", "CM2"], "ponctuation": ["CP", "CE1", "CE2", "CM1", "CM2"], "dictees-trous": ["CP", "CE1", "CE2", "CM1", "CM2"], "accords": ["CP", "CE1", "CE2", "CM1", "CM2"], "homophones": ["CE1", "CE2", "CM1", "CM2"], "conjugaison": ["CE1", "CE2", "CM1", "CM2"], "mots-meles": ["CP", "CE1", "CE2", "CM1", "CM2"], "mots-croises": ["CP", "CE1", "CE2", "CM1", "CM2"], "ordre-alphabetique": ["CP", "CE1", "CE2", "CM1", "CM2"], "synonymes-antonymes": ["CP", "CE1", "CE2", "CM1", "CM2"], "familles-mots": ["CP", "CE1", "CE2", "CM1", "CM2"], "prefixes-suffixes": ["CE2", "CM1", "CM2"], "ecriture-cursive": ["CP", "CE1", "CE2", "CM1", "CM2"], "copie-differee": ["CP", "CE1", "CE2", "CM1", "CM2"], "production-ecrits": ["CP", "CE1", "CE2", "CM1", "CM2"], "dominos": ["CP", "CE1", "CE2", "CM1", "CM2"], "cartes-pinces": ["CP", "CE1", "CE2", "CM1", "CM2"], "cartes-autocorrectives": ["CP", "CE1", "CE2", "CM1", "CM2"], "memory": ["CP", "CE1", "CE2", "CM1", "CM2"], "loto": ["CP", "CE1", "CE2", "CM1", "CM2"], "puzzles-numeriques": ["CP", "CE1", "CE2", "CM1", "CM2"], "cartes-montessori": ["CP", "CE1", "CE2", "CM1", "CM2"], "cartes-defis": ["CP", "CE1", "CE2", "CM1", "CM2"], "labyrinthes-calcul": ["CP", "CE1", "CE2", "CM1", "CM2"], "coloriages-magiques": ["CP", "CE1", "CE2", "CM1", "CM2"], "puzzles-tarsia": ["CP", "CE1", "CE2", "CM1", "CM2"], "sudokus": ["CP", "CE1", "CE2", "CM1", "CM2"], "futoshiki": ["CP", "CE1", "CE2", "CM1", "CM2"], "suites-logiques": ["CP", "CE1", "CE2", "CM1", "CM2"], "nonogrammes": ["CP", "CE1", "CE2", "CM1", "CM2"], "pixel-art": ["CP", "CE1", "CE2", "CM1", "CM2"], "points-relier": ["CP", "CE1", "CE2", "CM1", "CM2"], "evaluations-personnalisees": ["CP", "CE1", "CE2", "CM1", "CM2"], "ceintures-competences": ["CP", "CE1", "CE2", "CM1", "CM2"], "suivi-competences": ["CP", "CE1", "CE2", "CM1", "CM2"], "billets-sortie": ["CP", "CE1", "CE2", "CM1", "CM2"], "diplomes-reussite": ["CP", "CE1", "CE2", "CM1", "CM2"], "fiches-differenciees": ["CP", "CE1", "CE2", "CM1", "CM2"], "fiches-remediation": ["CP", "CE1", "CE2", "CM1", "CM2"], "plans-travail": ["CP", "CE1", "CE2", "CM1", "CM2"], "rituels-quotidiens": ["CP", "CE1", "CE2", "CM1", "CM2"], "rallyes-mathematiques": ["CP", "CE1", "CE2", "CM1", "CM2"], "cahiers-vacances": ["CP", "CE1", "CE2", "CM1", "CM2"]}
const l=document.documentElement.lang.slice(0,2),fr=l==='fr',base=fr?'/ressources-a-imprimer/':'/'+l+'/printables/',gen=fr?'/generateurs/':'/'+l+'/generators/',key='bleja.print.1.'+l
const [name,works,tools,books,basket,search,levels,subjects,skills,add,remove,preview,download,close,empty,open,math,french,all,other,reset,storage,back,help,loadError]=({
fr:'Bibliothèque pédagogique|Fiches des jeux|Générateurs|Livrets et escape games|Panier d’impression|Rechercher un jeu, une fiche…|Toutes les classes|Toutes les matières|Toutes les compétences|Ajouter au panier|Retirer|Aperçu|Télécharger|Fermer|Votre panier est vide.|Créer une fiche|Mathématiques|Français|Tout voir|Autres ressources|Réinitialiser|Stockage indisponible. Sélection temporaire.|Retour à la bibliothèque|Ouvrez un PDF pour l’imprimer ou téléchargez-le. Votre sélection reste sur cet appareil.|Chargement incomplet. Actualisez la page.',
en:'Teaching library|Game worksheets|Generators|Workbooks & escape games|Print basket|Search games and worksheets…|All grades|All subjects|All skills|Add to basket|Remove|Preview|Download|Close|Your basket is empty.|Create worksheet|Maths|French|Show all|Other resources|Reset|Storage unavailable. Temporary selection.|Back to library|Open a PDF to print it or download it. Your selection stays on this device.|Some items could not load. Refresh the page.',
es:'Biblioteca didáctica|Fichas de juegos|Generadores|Cuadernos y juegos de escape|Cesta de impresión|Buscar juegos y fichas…|Todos los cursos|Todas las materias|Todas las competencias|Añadir a la cesta|Quitar|Vista previa|Descargar|Cerrar|La cesta está vacía.|Crear ficha|Matemáticas|Francés|Ver todo|Otros recursos|Restablecer|Almacenamiento no disponible. Selección temporal.|Volver a la biblioteca|Abre un PDF para imprimirlo o descárgalo. Tu selección se guarda en este dispositivo.|Carga incompleta. Actualiza la página.',
zh:'教学资源库|游戏练习单|练习生成器|练习册与密室逃脱|打印篮|搜索游戏或练习单…|所有年级|所有学科|所有技能|加入打印篮|移除|预览|下载|关闭|打印篮为空。|生成练习单|数学|法语|查看全部|其他资源|重置|无法保存，只能临时选择。|返回资源库|打开 PDF 即可打印，也可以下载。所选内容保存在本设备上。|部分内容加载失败，请刷新页面。'
}[l]||'').split('|')
const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/print-library/shelf.css?v=1';document.head.append(css)
function node(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function btn(t,fn,cls=''){let e=node('button',cls,t);e.type='button';e.onclick=fn;return e}
function link(t,url,cls=''){const e=node('a',cls,t);e.href=url;return e}
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function path(url){try{let u=new URL(url,location.href);return u.origin===location.origin&&/\.pdf$/i.test(u.pathname)?decodeURIComponent(u.pathname):''}catch{return ''}}
const get=url=>fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.json()})
let pics
function covers(){return pics??=get('/assets/print-library/'+l+'.json').catch(()=>({}))}
let saved=new Map(),temporary=false
function read(){try{saved=new Map(JSON.parse(localStorage.getItem(key)||'[]').filter(([k,v])=>k&&!removedSheets.has(k)&&path(v.url)===k))}catch{temporary=true}}
read()
const gameItems=new WeakMap()
const inBasket=({fr:'Dans le panier',en:'In basket',es:'En la cesta',zh:'已加入打印篮'})[l]
function refreshGame(b){
 const files=gameItems.get(b)
 if(!files)return
 const n=files.filter(f=>saved.has(path(f.url))).length
 b.textContent=n?'✓ '+inBasket+(files.length>1?' · '+n+'/'+files.length:''):add
 b.dataset.selected=String(n>0)
 if(files.length===1)b.setAttribute('aria-pressed',String(n>0))
}
export function cartButton(title,entries){
 const files=[...new Map(entries.filter(f=>path(f.url)).map(f=>[path(f.url),{title,url:new URL(f.url,location.href).href,label:f.label||''}])).values()]
 if(!files.length)return document.createDocumentFragment()
 const b=btn(add,()=>files.length===1?toggle(files[0]):choose(title,files),'game-basket-add')
 if(files.length>1)b.setAttribute('aria-haspopup','dialog')
 gameItems.set(b,files);refreshGame(b)
 return b
}
export function attachCart(grid){
 for(const el of grid.querySelectorAll('a.card-pdf,template.pdf-files')){
  if(el.nextElementSibling?.classList.contains('game-basket-add'))continue
  const files=el.content?[...el.content.querySelectorAll('a')]:[el]
  const title=el.dataset.pdfTitle||el.closest('.game-card').querySelector('.card-title').textContent.trim()
  el.after(cartButton(title,files.map(a=>({url:a.getAttribute('href'),label:a===el?'':a.textContent.replace(/^PDF · /,'')}))))
 }
}
const cartStyle=node('style')
cartStyle.textContent=`
:is(#catalogue,#weekly-grid) .game-card button.game-basket-add,.guide-slot button.game-basket-add{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:9px 13px;border:1px solid #b78a47;border-radius:10px;background:linear-gradient(115deg,#382812,#171009);color:#ffe2a4;font:650 16px/1.3 system-ui,sans-serif;cursor:pointer;box-sizing:border-box;max-width:100%;white-space:normal}
:is(#catalogue,#weekly-grid) .game-card button.game-basket-add{order:10;flex:1 0 100%;width:100%;grid-column:1/-1}
:is(#catalogue,#weekly-grid) .game-card .card-actions:has(.game-basket-add){flex-wrap:wrap}
.guide-slot:has(.game-basket-add){display:inline-flex;align-items:center;flex-wrap:wrap;gap:10px;max-width:100%}
button.game-basket-add[data-selected=true]{background:linear-gradient(110deg,#d59d50,#ffedb9,#dfa95d)!important;color:#231708!important}
button.game-basket-add:is(:hover,:focus-visible){outline:2px solid #f6d69d;outline-offset:2px}
@media print{button.game-basket-add{display:none!important}}
`
document.head.append(cartStyle)

function sync(){
 document.querySelectorAll('.game-basket-add').forEach(refreshGame)
 dispatchEvent(new CustomEvent('bleja-basket',{detail:saved.size}))
 document.querySelectorAll('.ps-count').forEach(e=>e.textContent=basket+' ('+saved.size+')')
 document.querySelectorAll('.ps-save').forEach(e=>{let b=saved.has(e.dataset.file);e.textContent=b?'✓ '+remove:add;e.setAttribute('aria-pressed',String(b))})
}
function toggle(x){
 let k=path(x.url);if(!k)return
 const previous=saved.get(k)
 if(previous)saved.delete(k);else saved.set(k,x)
 if(persistBasket()&&previous?.local)file('delete',k).catch(()=>{})
}
function persistBasket(){
 let written=false
 try{localStorage.setItem(key,JSON.stringify([...saved]));written=true}catch{temporary=true}
 sync();if(temporary)alert(storage)
 if(location.hash==='#basket')draw()
 return written
}
addEventListener('storage',e=>{if(e.key===key||!e.key){read();sync();if(location.hash==='#basket')draw()}})
function image(x){
 let img=node('img');img.loading='lazy';img.alt='';img.onerror=()=>img.remove()
 if(x.local)return img
 if(x.tool)img.src=x.pic
 else covers().then(m=>{let src=m[path(x.url)]||x.pic;if(src&&src.startsWith('/')&&!src.startsWith('//'))img.src=src;else img.remove()})
 return img
}
const grade=g=>{let i=['CP','CE1','CE2','CM1','CM2'].indexOf(g);return i<0||fr?g:l==='zh'?'一二三四五'[i]+'年级':l==='es'?(i+1)+'.º':'Grade '+(i+1)}
const localUrls=[]
function localUrl(blob){const url=URL.createObjectURL(blob);localUrls.push(url);return url}
async function connectLocal(x,a,visual,p,d){
 for(const e of [visual,p,d])e.removeAttribute('href')
 try{
  const {blob,pic}=await file('get',x.url)
  if(!a.isConnected)return
  visual.href=p.href=d.href=localUrl(blob)
  d.download=x.title.replace(/[\\/:*?"<>|]/g,'-').slice(0,100)+'.pdf'
  if(pic)visual.querySelector('img').src=localUrl(pic)
  else visual.textContent='PDF'
 }catch{
  visual.textContent=({fr:'Fiche locale indisponible',en:'Local worksheet unavailable',es:'Ficha local no disponible',zh:'本地练习单不可用'})[l]
  p.hidden=d.hidden=true
 }
}
function card(x){
 const a=node('article','ps-card'),visual=link('',x.url,'ps-cover'),title=node('h3','',x.title)
 visual.setAttribute('aria-label',preview+' · '+x.title);visual.append(image(x));if(!x.tool)visual.target='_blank'
 const info=node('div','ps-info'),act=node('div','ps-act')
 info.append(node('small','',[...(x.grades||[]).map(grade),x.skill].filter(Boolean).join(' · ')),title)
 if(x.label&&x.label!==x.title)info.append(node('p','',x.label))
 if(x.tool)act.append(link(open,x.url,'ps-gold'))
 else{
 const p=link(preview,x.url,'ps-gold'),d=link(download,x.url);p.target='_blank';p.rel='noopener';d.download=''
 if(x.local)connectLocal(x,a,visual,p,d)
 let b=btn(add,()=>toggle(x),'ps-save');b.dataset.file=path(x.url);act.append(p,d,b)
 }
 info.append(act);a.append(visual,info);return a
}
let draw=()=>{}
export function choose(title,files){
 let d=node('dialog','ps ps-modal'),top=node('div','ps-row'),grid=node('div','ps-grid'),x=btn('×',()=>d.close());x.setAttribute('aria-label',close)
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};d.setAttribute('aria-label',title);top.append(link(basket,base+'#basket','ps-count'),x)
 for(const f of files)if(path(f.url))grid.append(card({title,url:f.url,label:f.label}))
 d.append(top,node('h2','',title),grid);document.body.append(d);sync();d.onclose=()=>d.remove();d.showModal();x.focus()
}
async function library(){
 const legacy=document.querySelector('main'),root=node('section','ps ps-library'),head=node('div','ps-hero'),tabs=node('div','ps-tabs'),form=node('div','ps-filter'),grid=node('div','ps-grid'),status=node('p','ps-status'),notice=node('p'),aux=node('div','ps-row')
 const docs=new Map(),gens=[]
 for(const a of legacy.querySelectorAll('article[data-levels]')){
 const t=a.querySelector('h4')?.textContent||a.dataset.search
 for(const e of a.querySelectorAll('a[href]')){
 const k=path(e.href);if(!k||docs.has(k))continue
 docs.set(k,{title:t,url:e.href,grades:a.dataset.levels.split(/[ ,;]+/).filter(Boolean),subject:fr?a.dataset.domain:math,skill:a.dataset.competence||a.dataset.skill||a.dataset.domain,pic:a.querySelector('img')?.getAttribute('src'),label:a.querySelector('.pdf-verified-meta span')?.textContent})
 }}
 let failed=false
 await Promise.all([
 get('/assets/catalogue-v2/catalogue'+(fr?'':'-'+l)+'.json').then(games=>{
 for(const g of games){
 const rr=(g.pdfResources||[]).filter(r=>!r.language||r.language===l)
 if(!rr.length&&g.pdfUrl)rr.push({url:g.pdfUrl})
 for(const r of rr){
 let k=path(r.url);if(!k)continue
 let prev=docs.get(k),grades=r.level?[r.level]:g.levels||[g.level]
 docs.set(k,{...prev,title:g.title,label:[r.label,prev?.label].filter(Boolean).join(' · '),url:new URL(r.url,location.origin).href,skill:g.groupName||prev?.skill,grades:[...new Set([...grades,...(prev?.grades||[])].filter(Boolean))],subject:g.subject==='Français'?french:math,book:/livret|workbook|cuaderno|练习册|lucius|barbe.noire|blackbeard|escape|cahier/i.test(k+' '+r.label+' '+g.title)||rr.length>=6})
 }} }).catch(()=>failed=true),
 fetch(gen).then(r=>{if(!r.ok)throw Error();return r.text()}).then(s=>{
 let doc=new DOMParser().parseFromString(s,'text/html')
 for(const a of doc.querySelectorAll('.subject-group article')){
 let h=a.querySelector('h4,h2'),e=a.querySelector('a.btn,a.capture-link');if(!e||!h)continue
 let title=h.textContent.trim(),group=a.closest('.subject-group')
 gens.push({title,url:e.href,tool:true,pic:a.querySelector('img')?.getAttribute('src'),grades:a.dataset.levels?.split(' ')||genGrades[e.href.split('/').at(-2)]||[],subject:fr?group.querySelector('h2')?.firstChild.textContent.trim():math,skill:a.closest('section')?.querySelector('.competence-title')?.firstChild.textContent.trim()||title})
 }}).catch(()=>failed=true)])
 if(!docs.size)return
 document.title=name+' · '+document.title
 const entries=[...docs.values(),...gens]
 for(const x of docs.values())if(/cahier|livret|workbook|cuaderno|练习册/i.test(x.title))x.book=true
 const q=node('input');q.type='search';q.placeholder=search;q.setAttribute('aria-label',search)
 function select(t,values){const e=node('select');e.setAttribute('aria-label',t);e.add(new Option(t,''));for(const v of new Set(values.filter(Boolean)))e.add(new Option(t===levels?grade(v):v,v));return e}
 const lv=select(levels,['CP','CE1','CE2','CM1','CM2']),sub=select(subjects,entries.map(x=>x.subject)),sk=select(skills,entries.map(x=>x.skill).sort())
 const params=new URLSearchParams(location.search)
 lv.value=(params.get('niveau')||params.get('level')||'').toUpperCase()
 sub.value=params.get('domaine')||'';sk.value=params.get('competence')||params.get('skill')||params.get('domain')||''
 function clear(){q.value=lv.value=sub.value=sk.value=''}
 form.append(q,lv,sub,sk,btn(reset,()=>{clear();draw()}))
 const keys=['','works','generators','books','basket']
 ;[all,works,tools,books,basket].forEach((t,i)=>tabs.append(btn(t,()=>{location.hash=keys[i]||'all'},i===4?'ps-count':'')))
 head.append(node('h1','',name),tabs);status.setAttribute('aria-live','polite')
 root.append(head,form,notice,status,grid,aux)
 const old=btn(other,()=>{legacy.hidden=!legacy.hidden;if(!legacy.hidden)legacy.scrollIntoView()})
 aux.append(old,link(tools,gen))
 legacy.before(root);legacy.hidden=true;
 if(location.hash&&legacy.querySelector('[id]')&&legacy.contains(document.getElementById(location.hash.slice(1))))legacy.hidden=false;document.body.classList.add('ps-page')
 const [printAll,preparing,combined,failedPrint,hint]=({
 fr:'Tout imprimer|Préparation des PDF|Ouvrir le PDF groupé|Impression interrompue. Réessayez ou retirez le document en cause.|Si la fenêtre d’impression ne s’ouvre pas, ouvrez le PDF groupé pour l’imprimer.',
 en:'Print all|Preparing PDFs|Open combined PDF|Printing stopped. Try again or remove the affected document.|If the print dialog does not appear, open the combined PDF to print it.',
 es:'Imprimir todo|Preparando los PDF|Abrir el PDF combinado|Impresión interrumpida. Inténtalo de nuevo o quita el documento afectado.|Si no aparece el cuadro de impresión, abre el PDF combinado para imprimirlo.',
 zh:'全部打印|正在准备 PDF|打开合并的 PDF|打印已中止。请重试或移除出错的文件。|如果未显示打印窗口，请打开合并的 PDF 进行打印。'
 }[l]).split('|')
 const [downloadAll,fileName,failedDownload]=({
  fr:['Tout télécharger','Panier-pedagogique','Téléchargement interrompu. Réessayez ou retirez le document en cause.'],
  en:['Download all','Print-basket','Download stopped. Try again or remove the affected document.'],
  es:['Descargar todo','Cesta-de-impresion','Descarga interrumpida. Inténtalo de nuevo o quita el documento afectado.'],
  zh:['全部下载','打印篮','下载已中止。请重试或移除出错的文件。']
 })[l]
 const saveAll=btn(downloadAll,()=>prepare(true),'ps-download-all')
 function savePdf(source=blobUrl,partial=false){
  const a=link('',source)
  a.download=fileName+(partial?'-'+pageName:'')+'.pdf';a.hidden=true
  document.body.append(a);a.click();a.remove()
 }
 const batch=node('div','ps-row'),run=btn(printAll,()=>prepare(false),'ps-print-all'),progress=node('span'),combinedLink=link(combined,'')
 progress.setAttribute('role','status')
 combinedLink.target='_blank';combinedLink.rel='noopener'
 run.style.cssText='background:var(--foil);color:var(--ink);font-weight:750'
 const [clearText,question,cancelText]=({
  fr:['Vider le panier','Retirer tous les documents de ce panier ? Les PDF déjà téléchargés seront conservés.','Annuler'],
  en:['Clear basket','Remove all documents from this basket? PDFs you have already downloaded will be kept.','Cancel'],
  es:['Vaciar la cesta','¿Quieres quitar todos los documentos de esta cesta? Se conservarán los PDF que ya hayas descargado.','Cancelar'],
  zh:['清空打印篮','确定要移除此打印篮中的所有文件吗？已下载的 PDF 文件会保留。','取消']
 })[l]
 const clearCart=btn(clearText,()=>{
  if(!saved.size)return
  const d=node('dialog','ps ps-modal'),title=node('h2','',clearText+' ('+saved.size+')'),msg=node('p','',question),actions=node('div','ps-row')
  d.style.width='min(92vw,540px)'
  title.id='ps-clear-title';msg.id='ps-clear-message'
  d.setAttribute('aria-labelledby',title.id);d.setAttribute('aria-describedby',msg.id)
  const cancel=btn(cancelText,()=>d.close()),ok=btn(clearText,()=>{
   d.close()
   const locals=[...saved.values()].filter(x=>x.local)
   saved.clear()
   if(persistBasket())for(const x of locals)file('delete',x.url).catch(()=>{})
   tabs.lastElementChild.focus({preventScroll:true})
  })
  cancel.autofocus=true
  ok.style.cssText=run.style.cssText
  actions.append(cancel,ok);d.append(title,msg,actions)
  d.onclose=()=>d.remove()
  document.body.append(d);d.showModal()
 },'ps-clear')
 const [previewName,before,after,pageName,zoom,unavailable]=({
 fr:['Aperçu du panier','Page précédente','Page suivante','Page','Zoom','Aperçu indisponible. Ouvrez le PDF groupé.'],
 en:['Basket preview','Previous page','Next page','Page','Zoom','Preview unavailable. Open the combined PDF.'],
 es:['Vista previa de la cesta','Página anterior','Página siguiente','Página','Zoom','Vista previa no disponible. Abre el PDF combinado.'],
 zh:['预览打印篮','上一页','下一页','页码','缩放','预览不可用，请打开合并的 PDF。']
 })[l]
 const see=btn(previewName,()=>prepare('preview'),'ps-preview-all')
 see.setAttribute('aria-haspopup','dialog')
 const previewStyle=node('style')
 previewStyle.textContent=`
 dialog.ps.ps-reader[open]{display:flex;flex-direction:column;gap:10px;width:min(1280px,98vw);height:96dvh;max-height:96dvh;padding:14px;overflow:auto}
 .ps-reader .reader-row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px}
 .ps-reader .reader-row strong{margin-right:auto;font:500 1.24em Georgia,serif}
 .ps-reader .reader-row button{padding:7px 12px;min-width:42px}
 .ps-reader button:disabled{opacity:.42;cursor:default}
 .ps-reader .reader-row input{width:4em;min-height:40px;padding:4px;text-align:center;appearance:textfield;cursor:text}
 .ps-reader input::-webkit-inner-spin-button{appearance:none}
 .ps-reader .reader-stage{flex:1;min-height:140px;overflow:auto;overscroll-behavior:contain;background:#080706;border:1px solid #6a4928;border-radius:10px;display:grid;place-items:safe center}
 .ps-reader .ps-choices label{display:flex;align-items:center;gap:6px;cursor:pointer;margin:0;color:#ffe9b9;font-size:.94em}
 .ps-reader .ps-choices input[type=checkbox]{appearance:auto;accent-color:#ffc969;width:21px;height:21px;min-height:0;cursor:pointer;margin:0;padding:0}
 .ps-reader .ps-choices input.ps-range{width:9em;text-align:left;padding:11px 8px;display:block;line-height:20px}
 .ps-reader .ps-range[aria-invalid=true]{outline:2px solid #ff9a79}
 .ps-reader .ps-count-pages{font-size:.92em;color:#ffe1a6}
 @media(max-width:600px){.ps-reader .ps-choices input.ps-range{width:7.5em}.ps-reader .ps-count-pages{width:100%;text-align:center}.ps-reader .ps-choices button{font-size:.88em}}
 .ps-reader canvas{display:block;max-width:none;box-shadow:0 6px 25px #000}
 @media(max-width:600px){dialog.ps.ps-reader[open]{padding:7px;font-size:14px}.ps-reader .reader-row{gap:4px}.ps-reader .reader-row button{min-width:36px;padding:6px 8px}}
 `
 document.head.append(previewStyle)
 let reader
 async function showPreview(){
  const url=blobUrl,d=reader=node('dialog','ps ps-modal ps-reader'),bar=node('div','reader-row'),stage=node('div','reader-stage',preparing+'…'),controls=node('div','reader-row'),actions=node('div','reader-row')
  const exit=btn('×',()=>d.close()),field=node('input'),total=node('span'),prev=btn('‹',()=>go(index-1)),next=btn('›',()=>go(index+1)),scale=btn('100%',()=>{factor=factor===1?1.6:1;render()})
  let job,doc,index=1,factor=1,painting,version=0
  d.setAttribute('aria-label',previewName);field.type='number';field.min='1';field.value='1';field.inputMode='numeric'
  for(const [el,text] of [[exit,close],[field,pageName],[prev,before],[next,after],[scale,zoom]]){el.title=text;el.setAttribute('aria-label',text)}
  bar.append(node('strong','',previewName),exit);controls.append(prev,field,total,next,scale)
  const [include,allPages,none,rangeTitle,invalid,selected,printLabel,downloadLabel,openSelection,problem]=({
   fr:['Inclure la page','Tout sélectionner','Tout désélectionner','Pages','Pages non valides. Exemple : 1, 3-5','Sélection','Imprimer','Télécharger','Ouvrir la sélection','Impossible de préparer la sélection.'],
   en:['Include page','Select all','Clear selection','Pages','Invalid pages. Example: 1, 3-5','Selected','Print','Download','Open selected pages','Could not prepare selected pages.'],
   es:['Incluir página','Seleccionar todo','Deseleccionar todo','Páginas','Páginas no válidas. Ejemplo: 1, 3-5','Selección','Imprimir','Descargar','Abrir la selección','No se pudo preparar la selección.'],
   zh:['包含第','全选','取消全选','页码范围','页码无效。示例：1, 3-5','已选','打印','下载','打开所选页面','无法准备所选页面。']
  })[l]
  const choices=node('div','reader-row ps-choices'),check=node('input'),label=node('label'),caption=node('span'),range=node('input','ps-range'),info=node('span','ps-count-pages')
  const print=btn(printLabel,()=>output(true)),save=btn(downloadLabel,()=>output(false))
  const selectAll=btn(allPages,()=>setPages(new Set(Array.from({length:doc.numPages},(_,i)=>i+1)))),clearPages=btn(none,()=>setPages(new Set()))
  check.type='checkbox';label.append(check,caption)
  range.placeholder='1, 3-5';range.setAttribute('aria-label',rangeTitle);range.autocomplete='off'
  info.setAttribute('role','status')
  const rangeLabel=node('label','',rangeTitle);rangeLabel.append(range)
  choices.append(label,rangeLabel,selectAll,clearPages)
  print.style.cssText=run.style.cssText
  actions.append(info,print,save)
  let picked=new Set(),busy=false,bad=false
  function reflect(){
   caption.textContent=include+(l==='zh'?index+'页':' '+index)
   check.checked=picked.has(index)
   for(const e of [check,selectAll,clearPages,range])e.disabled=!doc||busy
   print.disabled=save.disabled=busy||bad||!picked.size
   range.setAttribute('aria-invalid',String(bad))
   info.textContent=busy?preparing+'…':bad?invalid:selected+' · '+picked.size+' / '+(doc?.numPages||0)
  }
  function setPages(set){
   picked=set;bad=false
   const parts=[]
   let start,end
   for(const n of [...set].sort((a,b)=>a-b)){
    if(n===end+1){end=n;parts[parts.length-1]=start+'-'+end}
    else{start=end=n;parts.push(n)}
   }
   range.value=parts.join(', ');reflect()
  }
  check.onchange=()=>{
   if(check.checked)picked.add(index);else picked.delete(index)
   setPages(picked)
  }
  range.oninput=()=>{
   const pages=new Set(),s=range.value.normalize('NFKC').trim()
   bad=false
   if(s)for(const part of s.split(/[,;、]/)){
    const match=part.trim().match(/^(\d+)(?:\s*[-–—至]\s*(\d+))?$/)
    if(!match){bad=true;break}
    const a=Number(match[1]),b=Number(match[2]||a)
    if(a<1||b<a||b>doc.numPages){bad=true;break}
    for(let i=a;i<=b;i++)pages.add(i)
   }
   picked=bad?new Set():pages;reflect()
  }
  range.onblur=()=>{if(!bad)setPages(picked)}
  async function output(toPrinter){
   if(busy||bad||!picked.size)return
   const list=[...picked].sort((a,b)=>a-b),partial=list.length!==doc.numPages
   busy=true;reflect()
   try{
    let result=url
    if(partial){
     const PDF=window.PDFLib.PDFDocument
     const original=await PDF.load(await (await fetch(url)).arrayBuffer())
     const out=await PDF.create()
     for(const p of await out.copyPages(original,list.map(n=>n-1)))out.addPage(p)
     const bytes=await out.save()
     if(!d.open||blobUrl!==url||reader!==d)return
     result=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
    }
    if(toPrinter){
     d.close();printBlob(task.signal,result,openSelection)
    }else{
     savePdf(result,partial)
     if(partial)setTimeout(()=>URL.revokeObjectURL(result),60000)
    }
    busy=false;reflect()
   }catch{busy=false;reflect();info.textContent=problem}
  }
  reflect()
  d.append(bar,stage,controls,choices,actions);document.body.append(d)
  const fail=()=>{stage.textContent=unavailable;const a=link(combined,url);a.target='_blank';a.rel='noopener';stage.append(a)}
  function go(n){
   if(!doc)return
   index=Math.min(doc.numPages,Math.max(1,Math.trunc(n)||1))
   reflect();field.value=index;prev.disabled=index===1;next.disabled=index===doc.numPages
   render()
  }
  async function render(){
   if(!doc||!d.open)return
   const stamp=++version
   painting?.cancel()
   try{
    const page=await doc.getPage(index)
    if(!d.open||version!==stamp)return
    const base=page.getViewport({scale:1}),fit=Math.min((stage.clientWidth-4)/base.width,(stage.clientHeight-4)/base.height)
    const size=base.width*fit*factor,height=base.height*fit*factor
    const ratio=Math.min(2,Math.sqrt(10000000/(size*height)))
    const viewport=page.getViewport({scale:fit*factor*ratio})
    const canvas=node('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
    canvas.style.width=size+'px';canvas.style.height=height+'px'
    canvas.setAttribute('aria-label',pageName+' '+index+' / '+doc.numPages)
    painting=page.render({canvasContext:canvas.getContext('2d'),viewport})
    await painting.promise
    if(stamp!==version||!d.open)return
    canvas.dataset.page=index;stage.replaceChildren(canvas);stage.scrollTo(0,0);scale.textContent=Math.round(100*factor)+'%'
    page.cleanup()
   }catch(e){if(d.open&&stamp===version)fail()}
  }
  field.onchange=()=>go(field.valueAsNumber)
  d.onkeydown=e=>{
   if(e.target===range)return
   if(e.target===field){if(e.key==='Enter'){go(field.valueAsNumber);field.blur()}return}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}
  }
  let x,y
  stage.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
  stage.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(factor===1&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))go(index+(dx<0?1:-1))}
  d.onclose=()=>{version++;painting?.cancel();job?.destroy();window.removeEventListener('resize',render);d.remove()}
  d.showModal();exit.focus();window.addEventListener('resize',render)
  try{
   const pdf=await import('./pdfjs/pdf.min.js')
   if(!d.open)return
   pdf.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.js',import.meta.url).href
   job=pdf.getDocument({url,isEvalSupported:false,standardFontDataUrl:new URL('./pdfjs/standard_fonts/',import.meta.url).href})
   doc=await job.promise
   if(!d.open)return
   field.max=doc.numPages;total.textContent='/ '+doc.numPages;setPages(new Set(Array.from({length:doc.numPages},(_,i)=>i+1)));go(1)
  }catch{if(d.open)fail()}
 }
 batch.append(see,run,saveAll,clearCart,combinedLink,progress);status.after(batch)
 let task,blobUrl,viewer,printUrl
 function resetPrint(){
  reader?.close();task?.abort();task=null;viewer?.remove();viewer=null
  if(printUrl)URL.revokeObjectURL(printUrl)
  printUrl=null;combinedLink.textContent=combined
  if(blobUrl)URL.revokeObjectURL(blobUrl)
  blobUrl=null;combinedLink.hidden=true;combinedLink.removeAttribute('href')
  run.disabled=see.disabled=saveAll.disabled=false;progress.textContent=''
 }
 async function prepare(forDownload){
  if(run.disabled||!saved.size)return
  if(blobUrl){
   if(forDownload==='preview')return showPreview()
   if(forDownload)return savePdf()
   return printBlob(task.signal)
  }
  resetPrint()
  const items=[...saved.values()],controller=new AbortController(),signal=controller.signal
  task=controller;run.disabled=see.disabled=saveAll.disabled=true
  let current=''
  try{
   progress.textContent=preparing+'…'
   await import('./pdf-lib-1.17.1.min.js')
   const PDF=window.PDFLib.PDFDocument,out=await PDF.create()
   out.setTitle(basket)
   for(const [i,item] of items.entries()){
    if(signal.aborted)return
    current=[item.title,item.label].filter(Boolean).join(' · ')
    progress.textContent=preparing+' · '+(i+1)+' / '+items.length
    if(!path(item.url))throw Error()
    const res=item.local?new Response((await file('get',item.url)).blob):await fetch(item.url,{signal,mode:'same-origin'})
    if(!res.ok)throw Error()
    const doc=await PDF.load(await res.arrayBuffer())
    if(!doc.getPageCount())throw Error()
    const pages=await out.copyPages(doc,doc.getPageIndices())
    for(const page of pages)out.addPage(page)
   }
   current=''
   if(signal.aborted)return
   const bytes=await out.save()
   if(signal.aborted)return
   blobUrl=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   combinedLink.href=blobUrl;combinedLink.hidden=false
   if(forDownload==='preview'){
    run.disabled=see.disabled=saveAll.disabled=false;progress.textContent=''
    showPreview();return
   }
   if(forDownload){
    run.disabled=see.disabled=saveAll.disabled=false;progress.textContent=''
    savePdf();return
   }
   printBlob(signal)
  }catch{
   if(signal.aborted)return
   resetPrint();progress.textContent=(forDownload==='preview'?previewName+' — '+failedPrint:forDownload?failedDownload:failedPrint)+(current?' — '+current:'')
  }
 }
 function printBlob(signal,source=blobUrl,title=combined){
   if(printUrl)URL.revokeObjectURL(printUrl)
   printUrl=source!==blobUrl?source:null
   combinedLink.href=source;combinedLink.textContent=printUrl?title:combined
   viewer?.remove()
   run.disabled=see.disabled=saveAll.disabled=true
   progress.textContent=printUrl?({fr:'Si nécessaire, ouvrez la sélection pour l’imprimer.',en:'If needed, open the selected pages to print them.',es:'Si es necesario, abre la selección para imprimirla.',zh:'如有需要，请打开所选页面进行打印。'})[l]:hint
   if(navigator.pdfViewerEnabled===false){run.disabled=see.disabled=saveAll.disabled=false;return}
   const frame=viewer=document.createElement('iframe')
   frame.title=combined;frame.tabIndex=-1
   frame.style.cssText='position:fixed;left:-200vw;top:0;width:1px;height:1px;border:0;pointer-events:none'
   frame.onload=()=>{
    frame.onload=null
    if(signal.aborted)return
    run.disabled=see.disabled=saveAll.disabled=false
    try{frame.contentWindow.print()}catch{combinedLink.focus()}
   }
   frame.src=source;document.body.append(frame)
   setTimeout(()=>{if(!signal.aborted)run.disabled=see.disabled=saveAll.disabled=false},10000)
 }
 const [tip,move,earlier,later]=({
 fr:['Faites glisser la poignée numérotée ou utilisez les flèches pour choisir l’ordre des PDF.','Déplacer','Avancer','Reculer'],
 en:['Drag the numbered handle or use the arrows to change the PDF order.','Move','Move earlier','Move later'],
 es:['Arrastra el número o usa las flechas para ordenar los PDF.','Mover','Mover antes','Mover después'],
 zh:['拖动编号手柄或使用箭头调整 PDF 顺序。','移动','前移','后移']
 })[l]
 const rules=node('style')
 rules.textContent=`
 .ps .ps-sort{display:flex;align-items:center;gap:7px;margin-bottom:12px}
 .ps .ps-sort button{min-width:44px;padding:6px 10px;font-size:19px}
 .ps .ps-sort button:disabled{opacity:.35;cursor:default}
 .ps .ps-sort .ps-grip{touch-action:none;user-select:none;cursor:grab;margin-right:auto;gap:9px;color:#221605;background:var(--foil);font-size:16px}
 .ps .ps-grip:before{content:'';width:12px;height:18px;background:radial-gradient(circle,#513615 1.6px,transparent 2px) 0 0/6px 6px}
 .ps .ps-dragging{opacity:.5}
 .ps .ps-target{outline:3px solid #ffdc8c;outline-offset:3px}
 .ps-ghost{position:fixed;z-index:2147483646;pointer-events:none;max-width:min(65vw,320px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transform:translate(-50%,-115%);padding:10px 15px;border-radius:12px;color:#281905;background:#ffe4a3;box-shadow:0 6px 24px #000b;font:600 16px system-ui}
 `
 document.head.append(rules)
 let stopDrag=()=>{}
 function reorder(from,to,focus){
  const list=[...saved]
  if(from===to||to<0||to>=list.length)return
  const [entry]=list.splice(from,1)
  list.splice(to,0,entry);saved=new Map(list)
  persistBasket()
  const target=grid.children[to]?.querySelector('.ps-grip')
  if(focus&&target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}
  status.textContent+=' · '+entry[1].title+' ('+(to+1)+' / '+list.length+')'
 }
 function sortable(a,x,i){
  const row=node('div','ps-sort'),grip=btn((i+1)+' / '+saved.size,null,'ps-grip')
  const prev=btn('↑',()=>reorder(i,i-1,true)),next=btn('↓',()=>reorder(i,i+1,true))
  prev.disabled=i===0;next.disabled=i===saved.size-1
  for(const [b,t] of [[grip,move],[prev,earlier],[next,later]]){
   b.title=t;b.setAttribute('aria-label',t+' · '+x.title+' · '+grip.textContent)
  }
  row.append(grip,prev,next);a.prepend(row)
  grip.onkeydown=e=>{
   const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key]
   if(step){e.preventDefault();reorder(i,i+step,true)}
  }
  grip.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   e.preventDefault();stopDrag()
   const id=e.pointerId,ghost=node('div','ps-ghost',(i+1)+' · '+x.title)
   let px=e.clientX,py=e.clientY,target,frame
   grip.setPointerCapture(id);document.body.append(ghost);a.classList.add('ps-dragging')
   function point(){
    ghost.style.left=Math.max(65,Math.min(innerWidth-65,px))+'px';ghost.style.top=Math.max(60,py)+'px'
    const hit=document.elementFromPoint(px,py)?.closest('.ps-card')
    target?.classList.remove('ps-target')
    target=hit?.parentElement===grid&&hit!==a?hit:null
    target?.classList.add('ps-target')
   }
   function tick(){
    const dy=py<65?-12:py>innerHeight-65?12:0
    if(dy){window.scrollBy(0,dy);point()}
    frame=requestAnimationFrame(tick)
   }
   function cancel(ev){if(ev.key==='Escape')stopDrag()}
   function position(ev){px=ev.clientX;py=ev.clientY;point()}
   stopDrag=()=>{
    stopDrag=()=>{};cancelAnimationFrame(frame);ghost.remove()
    a.classList.remove('ps-dragging');target?.classList.remove('ps-target')
    window.removeEventListener('keydown',cancel)
    grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
    if(grip.hasPointerCapture(id))grip.releasePointerCapture(id)
   }
   window.addEventListener('keydown',cancel)
   grip.onpointermove=ev=>{if(ev.pointerId===id)position(ev)}
   grip.onpointercancel=grip.onlostpointercapture=()=>stopDrag()
   grip.onpointerup=ev=>{
    if(ev.pointerId!==id)return
    position(ev);const dest=[...grid.children].indexOf(target)
    stopDrag();reorder(i,dest,false)
   }
   point();tick()
  }
  return a
 }
 draw=()=>{
 stopDrag()
 let mode=Math.max(0,keys.indexOf(location.hash.slice(1))),cart=mode===4
 document.getElementById('ps-clear-title')?.closest('dialog')?.close()
 resetPrint();batch.hidden=!cart||!saved.size
 saveAll.textContent=downloadAll+' ('+saved.size+')'
 run.textContent=printAll+' ('+saved.size+')'
 form.hidden=cart;notice.textContent=cart?(saved.size>1?tip+' ':'')+help:failed?loadError:''
 ;[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i)))
 const data=cart?[...saved.values()]:entries.filter(x=>(!mode||(mode===1?!x.tool&&!x.book:mode===2?x.tool:x.book))&&(!lv.value||x.grades.includes(lv.value))&&(!sub.value||sub.value===x.subject)&&(!sk.value||sk.value===x.skill)&&norm([x.title,x.label,x.skill,x.subject,...x.grades].join(' ')).includes(norm(q.value.trim())))
 status.textContent=cart&&!data.length?empty:tabs.children[mode].textContent+(cart?'':' · '+data.length)
 for(const u of localUrls.splice(0))URL.revokeObjectURL(u)
 grid.replaceChildren(...data.map((x,i)=>cart&&data.length>1?sortable(card(x),x,i):card(x)));sync()
 }
 form.oninput=draw;addEventListener('hashchange',()=>{clear();draw()});sync();draw()
 
}
if(location.pathname.replace(/index.html$/,'')===base)library().catch(console.error)

;import('/assets/print-library/menu.js');
