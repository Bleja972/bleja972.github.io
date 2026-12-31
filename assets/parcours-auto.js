'use strict';
// The static publisher and the browser use the same catalogue and membership rules.
const pathSlugs={
  mental:'calcul-mental',numeration:'numeration',pose:'calcul-pose',problemes:'problemes',
  geometrie:'geometrie',mesures:'grandeurs-mesures',logique:'logique',codage:'codage',
  conjugaison:'conjugaison',grammaire:'grammaire',orthographe:'orthographe',
  lecture:'lecture',ecriture:'production-ecrits',vocabulaire:'vocabulaire',
  lines:'lignes-graduees',fractions:'fractions-decimaux',tables:'tables-multiplication'
};
const internationalSlugs={mental:'mental-maths',numeration:'number-sense',pose:'column-arithmetic',
  problemes:'word-problems',geometrie:'geometry',mesures:'measurement',logique:'logic',
  codage:'coding',lines:'number-lines',fractions:'fractions-decimals',tables:'times-tables'};
const pathGrades=['CP','CE1','CE2','CM1','CM2','6e'];
function pathLevels(g,lang){
  return lang==='fr'&&/^Chronomaths\b.*\bCE1\b/.test(g.title)?['CE1']:g.levels;
}
function pathRoute(lang,topic,grade){
  const full=(lang==='fr'?pathSlugs:internationalSlugs)[topic]+'-'+grade.toLowerCase();
  // Keep the URLs of established grade-specific paths.
  if(lang==='en' && ['column-arithmetic-ce1','word-problems-cp'].includes(full))return internationalSlugs[topic];
  if(['es','zh'].includes(lang) && ['mental-maths-ce2','number-lines-ce1'].includes(full))return internationalSlugs[topic];
  return full;
}
function parcours(source,lang,route){
  const fr=lang==='fr', en=lang==='en';
  const [play,notes,unit]={
    fr:['Jouer','Fiche','jeux HD'],en:['Play','Teaching notes','games'],
    es:['Jugar','Ficha','juegos'],zh:['开始游戏','学习指南','个游戏']
  }[lang];
  const hints={"jeu-12":"Trouve le nombre qui manque pour faire 10 avant la fin du chronomètre.","mine-aux-diamants-cp":"Choisis la grille 1 « Faire 10 ». Cherche deux nombres qui font 10 ensemble.","chronomaths-enchantes-cp":"Choisis la cinquième série, « Faire 10 ». Retrouve les nombres manquants dans 15 calculs.","tresor-barbe-noire-cp":"Dans la cabine d’Anne Bonny, trouve le nombre qui manque pour faire 10.","jeu-28":"Choisis le défi 8 pour travailler les compléments à 10.","calcul-mental-cp-neon-un-calcul":"Choisis le défi 8 pour travailler les compléments à 10. Un calcul à la fois, avec des aides visuelles.","calcul-mental-cp-pygame":"Choisis le défi 8 pour travailler les compléments à 10. Entraîne-toi en mode arcade pendant trois minutes.","jeu-62":"Retrouve les compléments à 10 parmi les calculs de la course. Le nombre manquant peut être à gauche ou à droite.","jeu-63":"Choisis le niveau 1 pour travailler uniquement les compléments à 10."};
  // sourceId relie les traductions. Les identifiants ci-dessous conservent
  // les étapes historiques et les missions secondaires sans limiter la sélection.
  const key=g=>g.sourceId||g.id;
  const steps={
    'column-arithmetic':['jeu-50','jeu-51','jeu-52','soustractions-sans-echange-en-orbite','jeu-48','jeu-49'],
    'word-problems':['jeu-87','jeu-86','jeu-88'],
    'mental-maths':['jeu-90','jeu-91','jeu-89']
  }[route]||[];
  const ten=['jeu-9','jeu-15','naissance-tortues-cp','jeu-12','jeu-57'];
  const mixed=['mine-aux-diamants-cp','chronomaths-enchantes-cp','tresor-barbe-noire-cp','train-des-dizaines-cp','jeu-28','calcul-mental-cp-neon-un-calcul','calcul-mental-cp-pygame','jeu-62'];
  const extra=['jeu-14','jeu-63'];
  const bonds=['complements-a-10-cp','bonds-10'].includes(route);
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const local=s=>String(s||'').replace(/^https:\/\/bleja972\.github\.io\//,'/');
  const safe=s=>/^\/(?!\/)|^https:\/\//.test(local(s))?esc(local(s)):'';
  const slugs=lang==='fr'?pathSlugs:internationalSlugs;
  const grade=pathGrades.find(l=>route.endsWith('-'+l.toLowerCase()));
  const topic=grade&&Object.keys(slugs).find(k=>route===pathRoute(lang,k,grade));
  function bucket(g){
    const id=key(g),group=g.group;
    const grades=pathLevels(g,lang);
    const has=grade=>grades.includes(grade);
    const tags=Array.isArray(g.parcours)?g.parcours:[];
    const label=[g.skill,g.slug,g.title].join(' ').toLowerCase();
    if(bonds){
      const target=ten.includes(id)||tags.includes('bonds-10')||/(?:compl[eé]ments?|number bonds?|complementos?)[ -]+(?:(?:a|à|de|to)[ -]+)?10(?!\d)|凑满?(?:10(?!\d)|十(?!法|加法))|faire 10\b/.test(label);
      if(!target&&!mixed.includes(id)&&!extra.includes(id)&&!tags.includes('bonds-10-mission'))return -1;
      if(!has('CP'))return has('CE1')||has('CE2')?2:-1;
      return mixed.includes(id)||tags.includes('bonds-10-mission')?1:0;
    }
    if(topic){
      if(!has(grade))return -1;
      if(group===topic||tags.includes(route))return 0;
      const code=[id,g.slug,g.skill].join(' ').toLowerCase();
      if(topic==='conjugaison'&&(tags.includes('conjugaison')||/conjugu|conjugaison|mission-(etre-avoir|verbes-premier-groupe|imparfait|passe-present-futur)/.test(code+' '+g.short)))return 0;
      if(topic==='lines'){
        const line=id==='jeu-103'||tags.includes('number-lines')||/droites?(-graduee|-numerique|s?\b)|ligne[s-]*grad|number.line|recta.num|数轴|temple-du-jaguar|chantier-leonard/.test(code+' '+label);
        if(line||grade==='CE1'&&['jeu-103','jeu-95','jeu-40','jeu-41'].includes(id))return 0;
      }
      if(topic==='fractions'&&/fractions?|decimaux|patisserie-partages|chantier-leonard/.test(code))return 0;
      if(topic==='tables'&&(tags.includes('tables')||g.skill==='tables'||/vallee-des-cristaux|grille-mystere-ce[12]|tables-|times.tables|tablas.de.multiplicar|乘法表|tables de multiplication/.test(code+' '+label)))return 0;
      return -1;
    }
    switch(route){
      case 'mental-maths':return group==='mental'&&(en||has('CE2'))?0:-1;
      case 'word-problems':return group==='problemes'&&has('CP')?0:-1;
      case 'column-arithmetic':return group==='pose'&&has('CE1')?0:-1;
      case 'addition':case 'additions-posees-ce1':
        return has('CE1')&&(tags.includes('addition')||group==='pose'&&(/addition|sumas? en columna|加法/.test(label)||['jeu-52','jeu-106','machine-leonard-retenues-ce1'].includes(id)))?0:-1;
      case 'number-lines':
        return has('CE1')&&(tags.includes('number-lines')||['jeu-103','jeu-95','temple-du-jaguar-ce1','jeu-40','jeu-41','mission-droites-graduees-ce1'].includes(id)||/droite|ligne.grad|number.line|recta.num|数轴/.test(label))?0:-1;
      case 'domino':case 'dominos-tables-multiplication':
        return (has('CE1')||has('CE2'))&&(tags.includes('tables')||['jeu-81','jeu-89','jeu-92','jeu-82','grille-mystere-ce1','grille-mystere-ce2','mission-tables-multiplication-ce1','mission-tables-multiplication-ce2'].includes(id)||/tables-|^tables |times tables|tablas de multiplicar|乘法表/.test(label))?0:-1;
      default:return -1;
    }
  }
  const frenchGame=g=>en&&g.contentLanguage==='fr'&&g.subject!=='Français';
  const seen=new Set(),groups=bonds?[[],[],[]]:[[]];
  for(const g of source){
    const b=bucket(g),url=local(g.url);
    if(!fr&&!frenchGame(g)&&/^\/(?:jeux|jouer)\//.test(url)&&!url.includes('/'+lang+'/')&&!url.includes('lang='+lang)&&!url.includes('-'+lang+'/')&&!url.includes('-'+lang+'.'))continue;
    if(b<0||!safe(url)||seen.has(url)||seen.has('id:'+g.id))continue;
    seen.add(url);seen.add('id:'+g.id);groups[b].push(g);
  }
  const priority=bonds?[...ten,...mixed,...extra]:en?steps:route==='additions-posees-ce1'||route==='addition'?['jeu-50','machine-leonard-retenues-ce1','jeu-51','jeu-52','jeu-106']:[];
  const rank=g=>priority.indexOf(key(g))<0?Infinity:priority.indexOf(key(g));
  groups.forEach(list=>list.sort((a,b)=>rank(a)-rank(b)));
  const games=groups.flat();
  function card(g){
    const title=esc(g.title)+(frenchGame(g)?" (game in French)":""),id=key(g),step=en?steps.indexOf(id)+1:0;
    const url=safe(g.url),img=safe(g.thumb||g.screenshotUrl||g.image),pdf=safe(g.pdfUrl),fiche=safe(g.ficheUrl);
    const desc=esc((fr&&bonds&&hints[id])||g.short||g.description||g.objective);
    const media=img?'<img src="'+img+'" alt="'+title+'" loading="lazy" decoding="async">':'<div style="display:grid;place-items:center;aspect-ratio:16/9;color:#f8d993;font:italic 1.5rem Georgia">'+(fr&&id==='mission-imparfait-etre-avoir-ce1'?'J’étais · J’avais':title)+'</div>';
    return '<article '+(step?'id="step'+step+'" ':'')+'data-game="'+esc(g.id)+'"><a href="'+url+'" aria-label="'+play+' · '+title+'">'+media+'</a><div class="body"><h3>'+title+'</h3><p>'+desc+'</p><div class="actions"><a href="'+url+'" target="_blank" rel="noopener" data-goatcounter-click="jouer-'+esc(g.id)+'">'+play+'</a>'+(pdf?'<a class="pdf pdf-teacher" href="'+pdf+'" target="_blank" rel="noopener">PDF</a>':'')+(fiche?'<a href="'+fiche+'">'+notes+'</a>':'')+'</div></div></article>';
  }
  const count=games.length+(lang==='zh'?'':' ')+(games.length===1?({fr:'jeu HD',en:'game',es:'juego'})[lang]||unit:unit);
  return {count,games,html:(fr?groups:[games]).map(list=>list.map(card).join('\n'))};
}
// Recalcul à l'ouverture, à la restauration d'onglet et au retour sur la page.
// Les cartes HTML publiées restent visibles si le catalogue est indisponible.
if(typeof module!=='undefined' && module.exports)
  module.exports={parcours,pathSlugs,internationalSlugs,pathGrades,pathLevels,pathRoute};
if(typeof document!=='undefined') (() => {
  const script=document.currentScript;
  const route=script.dataset.route;
  const lang=document.documentElement.lang.split('-')[0];
  const file='/assets/catalogue-v2/catalogue'+(lang==='fr'?'':'-'+lang)+'.json';
  let busy=false;
  async function refresh(){
    if(busy)return;
    busy=true;
    try{
      const response=await fetch(file,{cache:'no-cache'});
      if(!response.ok)throw Error(response.status);
      const source=await response.json();
      if(!Array.isArray(source)||!source.every(g=>g&&g.id&&g.title&&g.url&&Array.isArray(g.levels)))throw Error('catalogue');
      const {html,count,games}=parcours(source,lang,route);
      const grids=[...document.querySelectorAll('[data-path-grid]')];
      if(html.length!==grids.length)throw Error('grids');
      const hash=location.hash;
      const jump=/^#step\d+$/.test(hash)&&document.getElementById(hash.slice(1));
      const keep=jump&&Math.abs(jump.getBoundingClientRect().top)<100;
      grids.forEach((grid,i)=>{
        const tmpl=document.createElement('template');
        tmpl.innerHTML=html[i];
        if(grid.innerHTML!==tmpl.innerHTML)grid.replaceChildren(tmpl.content);
        if(grids.length>1)grid.closest('section').hidden=!html[i]&&games.length>0;
      });
      document.querySelector('.parcours-kicker').textContent=count;
      for(const meta of document.querySelectorAll('meta[name=description],meta[property="og:description"]'))
        meta.content=meta.content.replace(/^\d+ jeux? HD/,count);
      for(const el of document.querySelectorAll('script[type="application/ld+json"]')){
        const data=JSON.parse(el.textContent);
        const page=Array.isArray(data)?data[0]:data;
        const list=page.mainEntity||page;
        if(list['@type']!=='ItemList')continue;
        if(page.description)page.description=page.description.replace(/^\d+ jeux? HD/,count);
        list.itemListElement=games.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.title,url:new URL(g.url,location.origin).href}));
        el.textContent=JSON.stringify(data);
      }
      if(keep)document.getElementById(hash.slice(1))?.scrollIntoView();
    }catch(error){console.warn('Parcours',error)}
    finally{busy=false}
  }
  refresh();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();