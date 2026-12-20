/* Bouton commun aux jeux : uniquement leurs PDF, vérifiés avant affichage. */
(()=>{'use strict';
if(window.blejaPdfReady)return;window.blejaPdfReady=true;
const own=document.currentScript;
const assetBase=new URL('.',own&&own.src||'https://bleja972.github.io/assets/pdf-jeux.js');
const origin=assetBase.origin;
const route=value=>{const p=new URL(value,location.href).pathname.replace(/\/index\.html$/i,'/').replace(/\/+$/,'');return (p||'/').toLowerCase()};
const here=route(location.href);
const english=/^\/en(?:\/|$)/.test(here);
const tr=(fr,en)=>english?en:fr;
if(here==='/'||/^\/(?:fiches|imprimer|parents|parcours|matieres|competences|assets|pdf)(?:\/|$)/.test(here)||/^\/(?:en|es|zh)$/.test(here))return;
function pdfURL(value){try{const u=new URL(value,origin);return u.origin===origin&&u.pathname.startsWith('/pdf/')&&/\.pdf$/i.test(u.pathname)?u.href:null}catch(_){return null}}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el}
// Titres des ressources partagées entre plusieurs jeux : l’intitulé décrit le PDF, pas le premier jeu rencontré.
const french=document.documentElement.lang.toLowerCase().startsWith('fr');
const printableTitles={
 "mission-tables-multiplication-ce1-exercices.pdf": "Tables de multiplication CE1 — 15 pages d’exercices",
 "mission-tables-multiplication-ce1-cartes-autonomes-v2.pdf": "Tables de multiplication CE1 — Cartes autocorrectives à découper",
 "mission-soustraire-a-100-exercices-corrige.pdf": "Mission 100 — Soustraire à 100 · CP / CE1",
 "grille-mystere-ce1.pdf": "La grille mystère — Calcul mental CE1",
 "Cartons_Montessori_CE2_systeme_solaire_exercices_et_correction.pdf": "Cartons Montessori CE2 — Composer et décomposer les nombres",
 "Cartons_Montessori_CE1_exercices_et_correction.pdf": "Cartons Montessori CE1 — Composer et décomposer les nombres",
 "Le_genre_des_noms_CE1_exercices_et_correction.pdf": "Le genre des noms CE1 — Masculin et féminin",
 "Les_crabes_du_tombolo_CE1_pairs_impairs_exercices_et_correction.pdf": "Les crabes du tombolo CE1 — Nombres pairs et impairs",
 "Fritz_encadrements_CE1_exercices_et_correction.pdf": "La planète de Fritz CE1 — Encadrer les nombres",
 "ajouter-9-19-29-exercices.pdf": "Bulles de sorcellerie CE1 — Ajouter 9, 19 ou 29",
 "mission-enlever-9-19-29-exercices.pdf": "Bulles de sorcellerie CE1 — Soustraire 9, 19 ou 29",
 "dominos-complements-100-ballons-cp-ce1.pdf": "Dominos des ballons CP / CE1 — Compléments à 100",
 "Lecture_comprehension_CE1_animaux_exercices_et_corriges.pdf": "Lecture et compréhension CE1 — Les animaux",
 "mission-listes-ce1-exercices.pdf": "Production d’écrit CE1 — Écrire une liste et la ponctuer",
 "Dictee_6_Periode_1_CE1_eleve_et_correction_parents.pdf": "Dictée 6 CE1 — Période 1, fiche et correction",
 "Missions_de_grammaire_CE1.pdf": "Missions de grammaire CE1 — Période 1",
 "mission-droites-graduees-cm1-exercices.pdf": "Droites graduées CM1 — Dixièmes et centièmes (18 pages)",
 "soustractions-par-cassage-CE1-seyes.pdf": "Soustractions posées CE1 — Avec cassage, sur Seyès",
 "Soustractions_CE1_sans_echange_tableaux_noir_blanc.pdf": "Soustractions posées CE1 — Sans échange",
 "Additions_posees_sans_retenue_CE1_7_fiches_et_corriges.pdf": "Additions posées CE1 — Sans retenue, 7 fiches et corrigés",
 "complements-a-10-ce1-exercices.pdf": "Compléments à 10 — CE1",
 "Calcul_mental_CE1_Periode_1_une_competence_par_page.pdf": "Calcul mental CE1 — Période 1, fiches par compétence",
 "pirates-des-caraibes-problemes-transformation-CP-CE1.pdf": "Pirates des Caraïbes CP / CE1 — Problèmes de transformation",
 "Problemes_CE1_modeles_en_barres_PROBLEMES4_exercices_et_correction.pdf": "Résolution de problèmes CE1 — Modèles en barres, atelier 4",
 "Mission_Pronoms_en_orbite_CE1.pdf": "Grammaire CE1 — Les pronoms personnels sujets",
 "Mission_Division_CE1_exercices_et_corrige_v2.pdf": "Mission Division CE1 — Groupement et partage",
 "mission-franchir-la-dizaine-exercices.pdf": "Mission Dizaine CP / CE1 — Franchir la dizaine supérieure",
 "mission-complements-100-exercices-modifie.pdf": "Mission 100 — Compléments à 100 · CP / CE1",
 "Popeye_le_funambule_CP.pdf": "Popeye CP — Droites graduées de 10 à 100",
 "Popeye_le_funambule_CE1.pdf": "Popeye CE1 — Droites graduées de 50 à 1 000",
 "Popeye_le_funambule_CE1_8_exercices.pdf": "Popeye CE1 — 8 droites graduées, pas indiqués",
 "Popeye_le_funambule_CE1_pas_a_deviner.pdf": "Popeye CE1 — 8 droites graduées, pas à deviner",
 "Popeye_le_funambule_CE2.pdf": "Popeye CE2 — Droites graduées de 250 à 10 000",
 "Les_crabes_des_Salines_CP.pdf": "Les crabes des Salines CP — Comparer les nombres",
 "Les_crabes_des_Salines_CE1.pdf": "Les crabes des Salines CE1 — Comparer et ranger les nombres",
 "Les_crabes_des_Salines_CE2.pdf": "Les crabes des Salines CE2 — Comparer les nombres",
 "dominos-representations-nombres-banquise-cp.pdf": "Dominos de la banquise CP — Représentations des nombres",
 "dominos-41-multiplications-divisions-manga-ce2.pdf": "41 dominos CE2 — Multiplications et divisions",
 "dominos-tables-2-10-blocs-ce2.pdf": "Dominos CE2 — Tables de multiplication de 2 à 10",
 "dominos-tables-fonds-marins-ce1.pdf": "Dominos des fonds marins CE1 — Tables de multiplication",
 "labo-des-calculs-exercices.pdf": "Le labo des calculs CE1 — Ajouter ou enlever 1, 10 ou 100",
 "Bulles_en_duo_CE1.pdf": "Bulles en duo CE1 — Comparer les nombres",
 "Vocabulaire_CE1_jeux_a_imprimer.pdf": "Vocabulaire CE1 — Jeux à imprimer",
 "Le_chemin_du_kangourou_CE1.pdf": "Le chemin du kangourou CE1 — 8 exercices",
 "Les_poissons_des_nombres_CE1_exercices_et_corrige_sans_fond.pdf": "Les poissons des nombres CE1 — Exercices et corrigés",
 "evaluations-calcul-mental-ce2-periode-1.pdf": "Calcul mental CE2 — Évaluations de la période 1",
 "evaluations-calcul-mental-cm1-livret-1.pdf": "Calcul mental CM1 — Évaluations et corrigés du livret 1",
 "evaluations-calcul-mental-ce2-periode-2.pdf": "Calcul mental CE2 — Évaluations de la période 2",
 "evaluations-calcul-mental-cm1-livret-2.pdf": "Calcul mental CM1 — Évaluations et corrigés du livret 2",
 "evaluations-calcul-mental-ce2-periode-3.pdf": "Calcul mental CE2 — Évaluations de la période 3",
 "evaluations-calcul-mental-cm1-livret-3.pdf": "Calcul mental CM1 — Évaluations et corrigés du livret 3",
 "evaluations-calcul-mental-ce2-periode-4.pdf": "Calcul mental CE2 — Évaluations de la période 4",
 "evaluations-calcul-mental-cm1-livret-4.pdf": "Calcul mental CM1 — Évaluations et corrigés du livret 4",
 "evaluations-calcul-mental-ce2-periode-5.pdf": "Calcul mental CE2 — Évaluations de la période 5",
 "evaluations-calcul-mental-cm1-livret-5.pdf": "Calcul mental CM1 — Évaluations et corrigés du livret 5"
};
const clean=value=>String(value||'').replace(/\s+/g,' ').trim();
const generic=value=>/^(?:pdf(?:\s+(?:à imprimer|enseignants?|cp|ce[12]|cm[12]))?|fiche(?:s)?(?:\s+pdf)?|(?:printable\s+)?worksheets?|download|ouvrir le pdf|télécharger(?: le pdf)?|exercices(?: et corrigés?)?)\s*[↗↓]?$/i.test(clean(value));
function filenameTitle(url){
 let name=new URL(url).pathname.split('/').pop().replace(/\.pdf$/i,'');
 try{name=decodeURIComponent(name)}catch(_){}
 name=clean(name.replace(/[_-]+/g,' ').replace(/\s+v\d+$/i,'').replace(/\s*\(\d+\)$/,''));
 return name?name[0].toUpperCase()+name.slice(1):tr('Fiche d’exercices','Practice worksheet');
}
function printableLabel(item,url){
 const basename=new URL(url).pathname.split('/').pop();
 let decoded=basename;try{decoded=decodeURIComponent(basename)}catch(_){}
 const named=french?printableTitles[decoded]:null;
 if(named)return named;
 const label=clean(item.label);
 const card=item.anchor?.closest('.game-card,.resource,.game,.content-block');
 const heading=clean(card?.querySelector('.card-title,h3,h2')?.textContent);
 const levels=clean(card?.querySelector('.card-levels,.eyebrow')?.textContent);
 const context=heading&&levels&&!heading.toLowerCase().includes(levels.toLowerCase())?heading+' · '+levels:heading;
 const detail=label.replace(/^PDF\s*[·:–—-]\s*/i,'');
 if(context){
  if(!label||generic(label)||generic(detail))return context+' — '+filenameTitle(url);
  if(detail.toLowerCase().includes(heading.toLowerCase()))return detail;
  return context+' — '+detail;
 }
 if(label&&!generic(label))return label;
 return filenameTitle(url);
}
async function start(){
 const existing=[...document.querySelectorAll('a[href]')].map(a=>({url:pdfURL(a.href),label:(a.textContent||'').trim(),anchor:a})).filter(x=>x.url);
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);
 let configured=[];
 try{const r=await fetch(new URL('pdf-par-jeu.json',assetBase),{cache:'no-cache',signal:ctrl.signal});if(r.ok){const map=await r.json();for(const [path,items]of Object.entries(map))if(route(path)===here&&Array.isArray(items))configured.push(...items)}}catch(_){}
 const unique=new Map();for(const item of [...configured,...existing]){const url=pdfURL(item.url);if(url&&!unique.has(url))unique.set(url,{url,label:printableLabel(item,url).slice(0,200)})}
 if(!unique.size){clearTimeout(timer);return}
 const verified=await Promise.all([...unique.values()].map(async item=>{try{const r=await fetch(item.url,{method:'HEAD',cache:'no-cache',signal:ctrl.signal});const type=r.headers.get('content-type')||'';return r.ok&&/application\/pdf/i.test(type)?item:null}catch(_){return null}}));clearTimeout(timer);
 const files=verified.filter(Boolean);if(!files.length||!document.body||document.getElementById('bleja-pdf-dock'))return;
 show(files,existing);
}
function show(files,existing){
 const style=node('style');style.id='bleja-pdf-style';style.textContent=`
#bleja-pdf-dock{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147481000;width:max-content;max-width:calc(100vw - 28px);margin:0;padding:0;box-sizing:border-box;font-family:Arial,sans-serif;text-align:left;line-height:1.3;isolation:isolate}
#bleja-pdf-dock *{box-sizing:border-box}
#bleja-pdf-dock .bp-action{appearance:none;display:flex;align-items:center;justify-content:center;gap:10px;margin:0;padding:10px 16px;min-height:58px;border:2px solid #fff1b6;border-bottom-color:#c18322;border-radius:15px;background:linear-gradient(160deg,#fff0a2 0%,#ffd154 48%,#f2ad2d 100%);box-shadow:0 6px 0 #9d5a09,0 11px 18px #0005,inset 0 2px 0 #fff9;color:#382606;text-decoration:none;font:700 16px/1.2 Arial,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;transition:transform .15s,box-shadow .15s;white-space:nowrap;opacity:1;filter:none}
#bleja-pdf-dock .bp-action:hover{transform:translateY(-2px);box-shadow:0 8px 0 #9d5a09,0 14px 22px #0005,inset 0 2px 0 #fff9}
#bleja-pdf-dock .bp-action:active{transform:translateY(4px);box-shadow:0 2px 0 #9d5a09,0 5px 9px #0004}
#bleja-pdf-dock .bp-action:focus-visible,#bleja-pdf-dock a:focus-visible,#bleja-pdf-dock .bp-close:focus-visible{outline:3px solid #087aaf;outline-offset:4px}
#bleja-pdf-dock .bp-paper{display:flex;align-items:center;justify-content:center;position:relative;flex-shrink:0;width:33px;height:38px;border:1px solid #e4b4a1;border-radius:4px 9px 4px 4px;background:linear-gradient(135deg,#fff,#fff6ee);color:#b42719;font:800 10px Arial,sans-serif;box-shadow:2px 3px 0 #ae6d3233;transform:rotate(-5deg)}
#bleja-pdf-dock .bp-paper:after{content:'';position:absolute;top:0;right:0;border-left:8px solid #ffe0c5;border-top:8px solid #f5be4a;border-bottom:0;border-radius:0 6px 0 0}
#bleja-pdf-dock .bp-words{display:block;text-align:left}
#bleja-pdf-dock .bp-sub{display:block;margin-top:3px;font:400 11px/1.2 Arial,sans-serif;color:#5d4318}
#bleja-pdf-dock .bp-panel{position:absolute;right:0;bottom:76px;width:min(350px,calc(100vw - 28px));max-height:min(65vh,420px);overflow:auto;padding:15px;border:2px solid #d89a32;border-radius:15px;background:#fffdf6;color:#283946;box-shadow:0 12px 36px #0005;font:14px/1.4 Arial,sans-serif;white-space:normal}
#bleja-pdf-dock .bp-panel[hidden]{display:none!important}
#bleja-pdf-dock .bp-panel-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 10px}
#bleja-pdf-dock h2{margin:0;color:#283946;text-align:left;font:700 17px/1.3 Arial,sans-serif;text-transform:none;letter-spacing:0;text-shadow:none}
#bleja-pdf-dock .bp-close{appearance:none;margin:0;min-width:32px;min-height:32px;padding:4px;border:1px solid #e2c58a;border-radius:7px;background:#fff0cc;color:#493413;font:700 20px/1 Arial,sans-serif;box-shadow:none;cursor:pointer}
#bleja-pdf-dock .bp-panel ul{margin:0;padding:0;list-style:none}
#bleja-pdf-dock .bp-panel li{margin:7px 0;padding:0;list-style:none}
#bleja-pdf-dock .bp-file{display:block;padding:11px 12px;border:1px solid #d6dfdf;border-radius:9px;background:#f3f8f5;color:#204e3c;text-decoration:none;font:700 13px/1.4 Arial,sans-serif;white-space:normal;box-shadow:none;text-transform:none;letter-spacing:0}
#bleja-pdf-dock .bp-file:hover{background:#e6f2e9;border-color:#87b49a}
#bleja-pdf-dock .bp-hint{margin:11px 0 0;padding:0;color:#67717a;font:400 11px/1.4 Arial,sans-serif}
[data-bleja-pdf-replaced]{display:none!important}
@media(max-width:480px){#bleja-pdf-dock{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px))}#bleja-pdf-dock .bp-action{font-size:14px;padding:9px 12px;gap:8px;min-height:54px}#bleja-pdf-dock .bp-paper{width:29px;height:34px}#bleja-pdf-dock .bp-sub{font-size:10px}}
@media(prefers-reduced-motion:reduce){#bleja-pdf-dock .bp-action{transition:none}}
@media print{#bleja-pdf-dock{display:none!important}}
`;
 document.head.append(style);
 const dock=node('aside');dock.id='bleja-pdf-dock';dock.setAttribute('aria-label',tr('Exercices PDF du jeu','Printable practice worksheets'));
 const action=node(files.length===1?'a':'button','bp-action');if(files.length>1)action.type='button';
 const icon=node('span','bp-paper','PDF');icon.setAttribute('aria-hidden','true');const words=node('span','bp-words',tr('PDF à imprimer','Printable PDF'));words.append(node('span','bp-sub',files.length===1?tr('Exercices du jeu','Practice worksheets'):files.length+tr(' fiches au choix',' worksheets to choose from')));action.append(icon,words);
 if(files.length===1){action.href=files[0].url;action.target='_blank';action.rel='noopener';action.type='application/pdf';action.setAttribute('aria-label',tr('PDF à imprimer — exercices du jeu, nouvel onglet','Printable PDF — practice worksheets, new tab'));action.title=files[0].label;action.dataset.goatcounterClick='pdf-jeu-'+here.replace(/[^a-z0-9]+/g,'-');}
 else{
  const panel=node('section','bp-panel');panel.id='bleja-pdf-panel';panel.hidden=true;panel.setAttribute('aria-label',tr('Choisir la fiche PDF','Choose a printable PDF'));const head=node('div','bp-panel-head');head.append(node('h2','', tr('Choisis ta fiche PDF','Choose your worksheet')));const close=node('button','bp-close','×');close.type='button';close.setAttribute('aria-label',tr('Fermer le choix des PDF','Close worksheet selection'));head.append(close);panel.append(head);const list=node('ul');
  for(const file of files){const li=node('li'),a=node('a','bp-file',file.label+' ↗');a.href=file.url;a.target='_blank';a.rel='noopener';a.type='application/pdf';a.dataset.goatcounterClick='pdf-jeu-'+here.replace(/[^a-z0-9]+/g,'-');a.addEventListener('click',()=>setOpen(false));li.append(a);list.append(li)}panel.append(list,node('p','bp-hint',tr('Chaque PDF s’ouvre dans un nouvel onglet pour être imprimé.','Each PDF opens in a new tab for printing.')));dock.append(panel);
  action.setAttribute('aria-controls',panel.id);action.setAttribute('aria-expanded','false');
  function setOpen(open){panel.hidden=!open;action.setAttribute('aria-expanded',String(open))}
  action.addEventListener('click',()=>setOpen(panel.hidden));close.addEventListener('click',()=>{setOpen(false);action.focus()});document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))setOpen(false)});dock.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);action.focus();e.stopPropagation()}});
 }
 dock.append(action);document.body.append(dock);
 const pad=parseFloat(getComputedStyle(document.body).paddingBottom)||0;document.body.style.paddingBottom=(pad+94)+'px';
 if(files.length===1)for(const item of existing)if(item.url===files[0].url)item.anchor.setAttribute('data-bleja-pdf-replaced','');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>start().catch(()=>{}),{once:true});else start().catch(()=>{});
})();