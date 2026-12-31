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
function pdfURL(value){try{const u=new URL(value,origin);return [origin,'https://bleja972-github-io.pages.dev'].includes(u.origin)&&u.pathname.startsWith('/pdf/')&&/\.pdf$/i.test(u.pathname)?u.href:null}catch(_){return null}}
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
 if(document.querySelector('#catalogue,.game-card')||/^\/(?:en\/|es\/|zh\/)?(?:catalogue|fiches|printables|ressources-a-imprimer|generateurs|generators)(?:\/|$)/.test(here)||here==='/'||/^\/(en|es|zh)$/.test(here))return;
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
 const host=document.querySelector('header nav,header,.toolbar,.topbar');
 if(!host||existing.length&&files.every(f=>existing.some(i=>i.url===f.url)))return;
 const label=({en:'Print',es:'Imprimir',zh:'打印'})[document.documentElement.lang.slice(0,2)]||'Imprimer';
 const b=node(files.length===1?'a':'button','game-printed',label+(files.length>1?' ('+files.length+')':''));
 b.style.cssText='display:inline-flex;align-items:center;padding:6px 12px;border:1px solid #bc9257;border-radius:9px;color:#ffe5af;background:#17100a;cursor:pointer;font:600 15px system-ui;text-decoration:none';
 if(files.length===1){b.href=files[0].url;b.target='_blank';b.rel='noopener'}
 else{b.type='button';b.onclick=()=>import('/assets/print-library/shelf.js?v=1').then(m=>m.choose(document.title,files))}
 host.append(b)
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>start().catch(()=>{}),{once:true});else start().catch(()=>{});
})();