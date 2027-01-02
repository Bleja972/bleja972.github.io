'use strict';

const isEnglish = document.documentElement.lang.startsWith('en');
const isChinese = document.documentElement.lang.startsWith('zh');
const isSpanish = document.documentElement.lang.startsWith('es');
const hasMathsOnly = isChinese || isSpanish;
const language = isChinese ? 'zh' : isSpanish ? 'es' : isEnglish ? 'en' : 'fr';
const localise = (french, english, chinese, spanish) => isChinese ? chinese : isSpanish ? spanish : isEnglish ? english : french;
const languageLinks = document.querySelector('.language-links');

function playHref(id, href, selectedLevel) {
  if(id==='boucans-de-la-baie-ce1'||id==='en-boucans-de-la-baie-ce1'||id==='pesees-du-marche-ce1'||id==='pesees-du-marche-ce2'||id==='pesees-du-marche-cm1'||id==='pesees-du-marche-cm2'||id==='pesees-du-marche-6e'||id==='laboratoire-leonard-cm1'||id==='laboratoire-leonard-ce2'||id==='laboratoire-leonard-5e'||id==='chocolaterie-pourcentages-5e'||id==='chocolaterie-pourcentages-6e'||id==='boulangerie-fractions-6e'||id==='boulangerie-fractions-2-6e'||id==='boulangerie-operations-6e'||id==='banque-leonard-6e'||id==='observatoire-leonard-6e'||id==='laboratoire-leonard-6e'||id==='patisserie-proportionnalite-6e'||id==='patisserie-fractions-6e'||id==='cabinet-leonard-6e'||id==='palais-leonard-6e'||id==='palais-leonard-cm2'||id==='palais-leonard-cm1'||id==='palais-leonard-ce2'||id==='laboratoire-leonard-cm2'||id==='chantier-leonard-cm2'||id==='chantier-leonard-cm1'||id==='cabinet-leonard-cm2') return href;
  if(id==='atelier-du-menuisier-ce1'||id==='atelier-du-menuisier-ce2'||id==='atelier-du-menuisier-cm1'||id==='patisserie-decimaux-cm2')return href;
    if (id === 'mission-ajouter-9-19-29' || id === 'en-mission-ajouter-9-19-29') return href;
  if(language==="fr" && id==="mission-problemes-ce2-periode-2")return "/jeux/mission-problemes-ce2-periode-2/";
  if(id==='pirates-caraibes-soustractions')return '/jeux/pirates-des-caraibes/';
  if(id==='galilee-six-eclipses' && href)return href;
  if(id==='gauss-defis-6-10-ce1' && href)return href;
  if(id==='gauss-cinq-secrets-ce1' && href)return href;
  if(href && ['volcano','abyss','pulse'].some(n=>href.startsWith('/jeux/'+n+'/'))) return href;
  if (href && href.startsWith('/jeux/vallee-des-cristaux/')) return href;
  if (["/jeux/train-des-milliers-ce2/","/jeux/droite-numerique-t-rex-ce2/","/jeux/naissance-tortues-ce2/","/jeux/tour-yoles-ce2/","/jeux/secret-du-diamant-ce2/","/jeux/royaume-doubles-moities-ce2/","/jeux/bulles-duo-ce2/","/jeux/crabes-tombolo-ce2/","/jeux/nombres-espace-ce2/","/jeux/cinq-eclats-temps-ce2/","/en/games/train-des-milliers-ce2/","/en/games/droite-numerique-t-rex-ce2/","/en/games/naissance-tortues-ce2/","/en/games/tour-yoles-ce2/","/en/games/secret-du-diamant-ce2/","/en/games/royaume-doubles-moities-ce2/","/en/games/bulles-duo-ce2/","/en/games/crabes-tombolo-ce2/","/en/games/nombres-espace-ce2/","/en/games/cinq-eclats-temps-ce2/","/es/games/train-des-milliers-ce2/","/es/games/droite-numerique-t-rex-ce2/","/es/games/naissance-tortues-ce2/","/es/games/tour-yoles-ce2/","/es/games/secret-du-diamant-ce2/","/es/games/royaume-doubles-moities-ce2/","/es/games/bulles-duo-ce2/","/es/games/crabes-tombolo-ce2/","/es/games/nombres-espace-ce2/","/es/games/cinq-eclats-temps-ce2/","/zh/games/train-des-milliers-ce2/","/zh/games/droite-numerique-t-rex-ce2/","/zh/games/naissance-tortues-ce2/","/zh/games/tour-yoles-ce2/","/zh/games/secret-du-diamant-ce2/","/zh/games/royaume-doubles-moities-ce2/","/zh/games/bulles-duo-ce2/","/zh/games/crabes-tombolo-ce2/","/zh/games/nombres-espace-ce2/","/zh/games/cinq-eclats-temps-ce2/"].includes(href)) return href;
  if (["/jeux/chocolaterie-extraordinaire-ce2/","/en/games/chocolate-factory-ce2/","/es/games/chocolate-factory-ce2/","/zh/games/chocolate-factory-ce2/"].includes(href)) return href;
  if (href && href.endsWith('/mission-demineur/')) return href;
  if (["/en/games/tens-train-cp/","/en/games/chocolate-factory-cp/","/en/games/leonardo-solids-cp/","/en/games/diamond-mine-cp/","/en/games/number-machine-cp/","/en/games/enchanted-maths-cp/","/en/games/martinique-yoles-cp/","/en/games/sea-turtles-cp/","/en/games/pirate-treasure-cp/","/en/games/number-fish-cp/","/es/games/tens-train-cp/","/es/games/chocolate-factory-cp/","/es/games/leonardo-solids-cp/","/es/games/diamond-mine-cp/","/es/games/number-machine-cp/","/es/games/enchanted-maths-cp/","/es/games/martinique-yoles-cp/","/es/games/sea-turtles-cp/","/es/games/pirate-treasure-cp/","/es/games/number-fish-cp/","/zh/games/tens-train-cp/","/zh/games/chocolate-factory-cp/","/zh/games/leonardo-solids-cp/","/zh/games/diamond-mine-cp/","/zh/games/number-machine-cp/","/zh/games/enchanted-maths-cp/","/zh/games/martinique-yoles-cp/","/zh/games/sea-turtles-cp/","/zh/games/pirate-treasure-cp/","/zh/games/number-fish-cp/"].includes(href)) return href;
  if (language === "fr" && ["/jeux/marche-fort-de-france-cp/","/jeux/train-des-dizaines-cp/","/jeux/chocolaterie-extraordinaire-cp/","/jeux/atelier-leonard-cp/","/jeux/mine-aux-diamants-cp/","/jeux/machine-extraordinaire-cp/","/jeux/chateau-verbes-cp/","/jeux/grimoire-magicien-cp/","/jeux/station-hexagone-cp/","/jeux/chronomaths-enchantes-cp/","/jeux/tour-yoles-rondes-cp/","/jeux/naissance-tortues-cp/","/jeux/tresor-des-pirates-cp/","/jeux/recif-poissons-cp/","/jeux/marche-fort-de-france-ce1/"].includes(href)) return href;
 if (href && /\/grille-mystere-ce1\/$/.test(href)) return href+'?v=basalte2412';
  if(id==='les-cinq-eclats-du-temps-ce1')return '/jeux/les-cinq-eclats-du-temps-ce1/';
if (["/jeux/mission-soustraire-a-100.html","/jeux/mission-complements-100-deux-niveaux.html"].includes(href)) return href+'?v=billes100hd';
if(["/jeux/mission-tables-multiplication-ce2.html","/jeux/mission-tables-multiplication-cm1.html","/jeux/mission-tables-multiplication-cm2.html","/en/games/mission-multiplication-ce2/","/en/games/mission-multiplication-cm1/","/en/games/mission-multiplication-cm2/","/es/games/mission-multiplication-ce2/","/es/games/mission-multiplication-cm1/","/es/games/mission-multiplication-cm2/","/zh/games/mission-multiplication-ce2/","/zh/games/mission-multiplication-cm1/","/zh/games/mission-multiplication-cm2/"].includes(href)) return href;
  if (id === language + '-lucius-roman-numerals') return '/' + language + '/games/lucius-roman-numerals/';
  if (language === 'fr' && id === 'lucius-chiffres-romains') return '/jeux/lucius-chiffres-romains/';
  if (/^\/(en|es|zh)\/games\/blackbeard-(cp|ce1|ce2|cm1)\/$/.test(href)) return href;
  if (language === 'fr' && id === 'tresor-barbe-noire-cm1') return '/jeux/tresor-barbe-noire-cm1/';
  if (language === 'fr' && id === 'tresor-barbe-noire-ce2') return '/jeux/tresor-barbe-noire-ce2/';
  if (language === 'fr' && id === 'tresor-barbe-noire-cp') return '/jeux/tresor-barbe-noire-cp/';
  if ((language === 'en' && id === 'en-1') || (hasMathsOnly && id === 'jeu-15')) return ({"en":"/en/games/complements1_a_10/?v=hibiscus","es":"/es/games/complements-a-10-le-defi-de-laraignee/?v=hibiscus","zh":"/zh/games/complements-a-10-le-defi-de-laraignee/?v=hibiscus"})[language];
  if(id === 'jeu-15' && language === 'fr') return '/jeux/complements-10-toile-realiste/?v=bananier';
  if(id === 'jeu-16' || (id === 'en-42' && language === 'en')) return ({"fr":"/jeux/defi-araignee-100-arcade/","en":"/en/games/complements_a_100/","es":"/es/games/complements-a-100-le-defi-de-laraignee/","zh":"/zh/games/complements-a-100-le-defi-de-laraignee/"})[language] + '?v=yoles';
  if(id === 'jeu-17' || (id === 'en-43' && language === 'en')) return ({"en":"/en/games/complements_a_1000/","es":"/es/games/complements-a-1-000-le-defi-de-laraignee/","zh":"/zh/games/complements-a-1-000-le-defi-de-laraignee/","fr":"/jeux/complements-1000-toile-realiste/"})[language] || href;
  if (["/jeux/le-memory-des-couleurs/","/en/games/colour-memory/","/es/games/memoria-de-colores/","/zh/games/le-memory-des-couleurs/"].includes(href)) return href;
  if (id === 'jeu-102' && language === 'fr') {
    const grade = selectedLevel || new URLSearchParams(location.search).get('niveau');
    return '/jeux/crabes-des-salines/?' + new URLSearchParams({ niveau: ['CP','CE1','CE2'].includes(grade) ? grade : 'CE1', v: 'fc7e345c' });
  }
  if (id === 'mission-droites-graduees-ce2') return '/jeux/mission-droites-graduees-ce2/';
  if (id === 'mission-droites-graduees-cp') return '/jeux/mission-droites-graduees-cp/';
  if (id === 'mission-droites-graduees-ce1') return '/jeux/mission-droites-graduees-ce1/';
  if (id === 'mission-listes-ce1') return '/jeux/mission-listes-ce1/';
  if (/^mission-geometrie-expert-cm1(?:-en|-es|-zh)?$/.test(id)) return '/' + id + '.html';
  const target = new URL(href, location.href);
  if (target.origin === location.origin && /^\/(?:en\/games\/(?:addition|subtraction)-mission-8-18-28-up-to-999|es\/games\/mision-(?:sumar|restar)-8-18-28-hasta-999)\/?$/.test(target.pathname)) return target.pathname + target.search + target.hash;
  if (/^(?:en-)?(?:grille-mystere|le-compte-est-bon)-ce[12]$/.test(id) && target.origin === location.origin) return target.pathname + target.search + target.hash;
  if (target.origin === location.origin && /^\/jeux\/mission-calcul-(?:ce2-periode|cm1-livret)-[1-5]\/?$/.test(target.pathname)) return target.pathname + target.search + target.hash;
  if (target.pathname.startsWith('/jouer/') || ((isEnglish || isSpanish || isChinese) && target.origin !== location.origin)) return href;
  return '/jouer/?' + new URLSearchParams({ lang: language, jeu: id });
}

document.querySelectorAll('article[data-game] a.play, article[data-ranked-game] a[data-goatcounter-click^="jouer-top10-"]').forEach(link => {
  const card = link.closest('article');
  link.href = playHref(card.dataset.game || card.dataset.rankedGame, link.getAttribute('href'));
  link.removeAttribute('target');
});
try {
  localStorage.setItem('bleja-blog-language', language);
} catch {}
languageLinks?.addEventListener('click', event => {
  const link = event.target.closest('a[lang]');
  if (link) {
    try {
      localStorage.setItem('bleja-blog-language', link.lang.split('-')[0]);
    } catch {}
  }
});

async function enhanceHome() {
  const file = localise('catalogue.json', 'catalogue-en.json', 'catalogue-zh.json', 'catalogue-es.json');
  const version = document.getElementById('catalogue')?.dataset.catalogueVersion || document.querySelector('script[src*="/accueil-arcade/home.js"]')?.src.split('?v=')[1];
  const query = version ? '?' + new URLSearchParams({ v: version }) : '';
  const response = await fetch('/assets/catalogue-v2/' + file + query, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Catalogue indisponible');
  const source = await response.json();
  if (!Array.isArray(source) || !source.length) throw new Error('Catalogue vide');
  activateCatalogue(source);
}

function activateCatalogue(source) {

  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const staticCards = new Map(all('#catalog-grid [data-game]').map(card => [card.dataset.game, card]));
  const previousPaths = new Set(["/fiches/patisserie-fractions-cm2/","/fiches/patisserie-partages-cp/","/fiches/patisserie-fractions-ce2/","/fiches/patisserie-fractions-cm1/","/fiches/droite-numerique-t-rex-ce2/","/fiches/mission-enlever-8-18-28-ce1/","/fiches/mission-ajouter-8-18-28-ce1/","/fiches/mission-ajouter-9-19-29-ce1/","/fiches/mission-enlever-9-19-29-ce1/","/fiches/mission-ajouter-9-19-29/","/fiches/mission-fractions-ce1-revisions/","/fiches/le-genre-des-noms-masculin-ou-feminin/","/fiches/ours-de-la-banquise-neon/","/fiches/le-chemin-du-kangourou/","/fiches/les-droites-du-t-rex-ce1/","/fiches/mission-accord-groupe-nom-ce1/","/en/fiches/patisserie-fractions-cm2/","/en/fiches/patisserie-partages-cp/","/en/fiches/patisserie-fractions-ce2/","/en/fiches/patisserie-fractions-cm1/","/en/fiches/droite-numerique-t-rex-ce2/","/en/fiches/mission-ajouter-8-18-28-ce1/","/en/fiches/mission-enlever-8-18-28-ce1/","/en/fiches/mission-ajouter-9-19-29-ce1/","/en/fiches/mission-enlever-9-19-29-ce1/","/en/fiches/mission-ajouter-9-19-29/","/en/fiches/mission-fractions-ce1-revisions/","/en/fiches/ours-de-la-banquise-neon/","/en/fiches/le-chemin-du-kangourou/","/en/fiches/les-droites-du-t-rex-ce1/","/es/fiches/patisserie-fractions-cm2/","/es/fiches/patisserie-partages-cp/","/es/fiches/patisserie-fractions-ce2/","/es/fiches/patisserie-fractions-cm1/","/es/fiches/droite-numerique-t-rex-ce2/","/es/fiches/mission-ajouter-8-18-28-ce1/","/es/fiches/mission-enlever-8-18-28-ce1/","/es/fiches/mission-ajouter-9-19-29-ce1/","/es/fiches/mission-enlever-9-19-29-ce1/","/es/fiches/mission-ajouter-9-19-29/","/es/fiches/mission-fractions-ce1-revisions/","/es/fiches/ours-de-la-banquise-neon/","/es/fiches/le-chemin-du-kangourou/","/es/fiches/les-droites-du-t-rex-ce1/","/zh/fiches/patisserie-fractions-cm2/","/zh/fiches/patisserie-partages-cp/","/zh/fiches/patisserie-fractions-ce2/","/zh/fiches/patisserie-fractions-cm1/","/zh/fiches/droite-numerique-t-rex-ce2/","/zh/fiches/mission-enlever-8-18-28-ce1/","/zh/fiches/mission-ajouter-8-18-28-ce1/","/zh/fiches/mission-ajouter-9-19-29-ce1/","/zh/fiches/mission-enlever-9-19-29-ce1/","/zh/fiches/mission-ajouter-9-19-29/","/zh/fiches/mission-fractions-ce1-revisions/","/zh/fiches/ours-de-la-banquise-neon/","/zh/fiches/le-chemin-du-kangourou/","/zh/fiches/les-droites-du-t-rex-ce1/"]);
  function relatedCard(g) {
    if (!g.ficheUrl) return '';
    const anchor = previousPaths.has(g.ficheUrl) ? '#parcours-jeux' : '#jeux-lies';
    const label = localise('Jeux associés','Related games','相关游戏','Juegos relacionados');
    return '<a class="quiet-link related-card" target="_blank" rel="noopener" href="'+escape(g.ficheUrl+anchor)+'" aria-label="'+escape(label+' · '+g.title)+'">'+label+'</a>';
  }
  const extraLinks = '.card-extra, .card-actions a:not(.play)';
  const catalogueSelection = window.blejaCatalogue ? window.blejaCatalogue.select(source) : source.filter(game => language === 'fr' || game.slug === 'gauss-cinq-secrets-ce1' || game.slug === 'gauss-defis-6-10-ce1' || game.slug === 'galilee-six-eclipses' || game.slug === 'mission-demineur' || game.skill === 'memoire-visuelle' || ['numeration','mental','pose','problemes','geometrie','mesures','codage'].includes(game.group));
  const catalogue = catalogueSelection.map(game => {
    const card = staticCards.get(game.id);
    const extras = card ? all(extraLinks, card).filter(link=>!link.classList.contains("related-card")).map(link => {
      const copy = link.cloneNode(true);
      delete copy.dataset.goatcounterBound;
      return copy;
    }) : [];
    return {
      ...game,
      levels: language === 'fr' && /^Chronomaths\b.*\bCE1\b/.test(game.title) ? ['CE1'] : game.levels,
      ficheUrl: game.ficheUrl || card?.querySelector('a[href*="/fiches/"]')?.getAttribute('href'),
      image: game.thumb || game.image || card?.querySelector('img')?.getAttribute('src'),
      capture: game.screenshotUrl || game.image,
      alt: game.imageAlt,
      short: (isEnglish || isSpanish || isChinese) ? (game.short || game.description || card?.querySelector('.card-description')?.textContent.trim() || '') : (game.short || card?.querySelector('.card-description')?.textContent.trim() || game.description),
      pdf: game.pdfUrl || extras.find(link => link.dataset.kind === 'pdf' || link.classList.contains('pdf'))?.getAttribute('href'),
      plays: game.playClicks,
      tracking: card?.querySelector('a.play')?.dataset,
      extras,
    };
  });

  function isPdfLink(link) {
    return /\.pdf(?:[?#]|$)/i.test(link.getAttribute('href') || '') || link.dataset.kind === 'pdf' || link.classList.contains('pdf');
  }
  function gradePdfs(game) {
    return (game.pdfResources || []).filter(r => (!r.language || r.language === language) && (!r.level || state.niveau === 'tous' || r.level === state.niveau))
      .map(r => r.level && state.niveau === 'tous' ? {...r,label:levelLabel(r.level)+' · '+r.label} : r);
  }
  function cardPdfLinks(game) {
    const resources = gradePdfs(game);
    if (game.pdf && !game.pdfResources?.length) resources.push({url:game.pdf});
    for (const link of game.extras.filter(isPdfLink)) resources.push({url:link.getAttribute('href')});
    const seen = new Set();
    const links = resources.filter(r => {
      if (!r.url || !/\.pdf(?:[?#]|$)/i.test(r.url)) return false;
      const key = new URL(r.url, location.href).href;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).map(r => `<a class="control control-outline card-pdf" data-pdf-title="${escape(game.title)}" href="${escape(r.url)}" target="_blank" rel="noopener" aria-label="${escape((r.label || 'PDF')+' — '+game.title)}">PDF${resources.length>1 && r.label && r.label!=='PDF'?' · '+escape(r.label):''}</a>`) ;
    const printText=localise('Imprimer','Print','打印','Imprimir');
    if(links.length<2)return links.join('').replace(/>PDF[^<]*<\/a>/, '>'+printText+'</a>');
    const caption = localise('Documents PDF','PDF documents','PDF 文档','Documentos PDF');
    return `<button type="button" class="pdf-menu" aria-haspopup="dialog" aria-label="${caption} · ${links.length} · ${escape(game.title)}">${printText} <span>${links.length}</span> ⌄</button><template class="pdf-files" data-pdf-title="${escape(game.title)}">${links.join('')}</template>`;
  }

  document.addEventListener('click', event => {
    const opener = event.target.closest('.pdf-menu');
    if (!opener) return;
    const entries=[...opener.nextElementSibling.content.querySelectorAll('a')].map(a=>({url:new URL(a.getAttribute("href"),location.href).href,label:a.textContent.replace(/^PDF · /,'')}));
    import('/assets/print-library/shelf.js?v=lab5v1').then(m=>m.choose(opener.closest('.game-card').querySelector('.card-title').textContent,entries)).catch(fallback);
    function fallback(){
    const modal = document.createElement('dialog');
    modal.className = 'film-papers';
    modal.setAttribute('aria-labelledby','papers-name');
    modal.innerHTML = `<form method="dialog"><button autofocus aria-label="${localise('Fermer','Close','关闭','Cerrar')}">×</button></form>
      <strong>${localise('Documents PDF','PDF documents','PDF 文档','Documentos PDF')}</strong><h2 id="papers-name"></h2><div class="paper-list"></div>`;
    modal.querySelector('h2').textContent = opener.closest('.game-card').querySelector('.card-title').textContent;
    const list = modal.querySelector('.paper-list');
    list.append(opener.nextElementSibling.content.cloneNode(true));
    for (const link of list.children) {
      const label = link.textContent.replace(/^PDF · /,'').trim();
      link.textContent = label === 'PDF' ? decodeURI(new URL(link.href).pathname.split('/').pop()) : label;
      link.setAttribute('aria-label',link.textContent);
      link.className = 'paper-link';
    }
    modal.addEventListener('click', e => {
      const box = modal.getBoundingClientRect();
      if (e.target === modal && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) modal.close();
    });
    modal.addEventListener('close', () => { modal.remove(); opener.focus({preventScroll:true}); });
    document.body.append(modal);
    modal.showModal();}
  });


  const legacySubjects = { maths: 'Mathématiques', francais: 'Français' };
  const subjects = {
    tous: localise('Toutes les matières', 'All subjects', '所有科目', 'Todas las asignaturas'),
    maths: localise(legacySubjects.maths, 'Maths', '数学', 'Matemáticas'),
    ...(!hasMathsOnly && { francais: localise(legacySubjects.francais, 'French') }),
  };
  const subjectIcons = { tous: 'grid', maths: 'math', francais: 'book' };
  const levels = ['CP', 'CE1', 'CE2', 'CM1', 'CM2'];
  levels.push('6e','5e');
  const yearLabels = { CP: 'Year 2', CE1: 'Year 3', CE2: 'Year 4', CM1: 'Year 5', CM2: 'Year 6', '6e':'Year 7', '5e':'Year 8' };
  const chineseYears = { CP: '一年级', CE1: '二年级', CE2: '三年级', CM1: '四年级', CM2: '五年级', '6e':'六年级', '5e':'七年级' };
  const spanishYears = { CP: '1.º', CE1: '2.º', CE2: '3.º', CM1: '4.º', CM2: '5.º', '6e': '6.º', '5e':'1.º ESO' };
  const levelLabel = level => localise(level, yearLabels[level] || level, chineseYears[level] || level, spanishYears[level] || level);
  const levelLine = game => state.niveau === 'tous' ? game.levels.map(levelLabel).join(' · ') : levelLabel(state.niveau);
  const groupOrder = ['numeration', 'mental', 'pose', 'problemes', 'geometrie', 'mesures', 'codage', 'logique', 'lecture', 'orthographe', 'grammaire', 'conjugaison', 'vocabulaire', 'ecriture'];
  const groups = new Map(catalogue.map(game => [
    game.group, isEnglish && game.group === 'numeration' ? 'Number skills' : game.groupName,
  ]));
  const games = new Map(catalogue.map(game => [game.id, game]));
  const defaults = { niveau: 'tous', matiere: 'tous', domaine: 'tous', competence: '', q: '', tri: 'catalogue', collection: '', aide: '', patrimoine: '' };
  const collectionLabels = {
    favoris: localise('Mes jeux favoris', 'My favourite games', '我的收藏', 'Mis favoritos'),
    semaine: localise('Les jeux de la semaine', 'This week’s games', '本周游戏', 'Juegos de la semana'),
    nouveautes: localise('Les nouveautés', 'New games', '新游戏', 'Novedades'),
  };
  const pageSize = 12;
  const storageKey = 'bleja-discovery-favorites-v1';
  const grid = $('#catalog-grid');
  const search = $('#search');
  const dialog = $('#preview-dialog');
  const htmlMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => htmlMap[character]);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const gameCount = count => isChinese ? count + ' 个游戏' : count + ' ' + (count === 1 ? localise('jeu', 'game', '', 'juego') : localise('jeux', 'games', '', 'juegos'));
  const shownLabel = (shown, total) => isChinese ? `已显示 ${shown} / ${total} 个游戏` : shown + localise(' sur ', ' of ', '', ' de ') + gameCount(total);
  const previewLabel = localise('Agrandir la capture de ', 'Enlarge screenshot of ', '放大截图：', 'Ampliar la captura de ');
  const subjectOf = game => game.subject === legacySubjects.maths ? 'maths' : 'francais';
  const subjectValues = new Map([...Object.entries(subjects), ...Object.entries(legacySubjects)].map(([key, label]) => [label, key]));
  const trackingAttributes = data => data?.goatcounterClick
    ? ` data-goatcounter-click="${escape(data.goatcounterClick)}" data-goatcounter-title="${escape(data.goatcounterTitle)}"`
    : '';
  const normalize = value => String(value).toLocaleLowerCase(language).normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/[^a-z0-9\p{Script=Han}]+/gu, ' ').trim();
  const searchIndex = new Map(catalogue.map(game => {
    const content = [game.title, game.subject, subjects[subjectOf(game)], game.groupName, game.skillName, game.short, game.description, game.objective, game.levels.join(' '), game.levels.map(levelLabel).join(' · '), ...(game.accessibility || []), game.localHeritage].join(' ');
    return [game.id, normalize(content)];
  }));

  let favorites = readFavorites();
  let state = readState();
  let visibleCount = pageSize;
  let previewTrigger;

  function readFavorites() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Set(Array.isArray(stored) ? stored.filter(id => typeof id === 'string').map(id => {
      if (id === 'en-41') return 'en-1';
      if (id === 'en-2') return 'en-calcul-mental-cp-pygame';
      return id;
    }) : []);
    } catch {
      return new Set();
    }
  }

  function readState() {
    const params = new URLSearchParams(location.search);
    const next = { ...defaults };
    if (levels.includes(params.get('niveau'))) next.niveau = params.get('niveau');
    const subject = params.get('matiere');
    if (subjectValues.has(subject) && Object.hasOwn(subjects, subjectValues.get(subject))) next.matiere = subjectValues.get(subject);
    else if (Object.hasOwn(subjects, subject)) next.matiere = subject;
    if (groups.has(params.get('domaine'))) next.domaine = params.get('domaine');
    if (catalogue.some(game => game.skill === params.get('competence'))) next.competence = params.get('competence');
    if (params.get('tri') === 'az' || (!isEnglish && params.get('tri') === 'popularite')) next.tri = params.get('tri');
    const collection = params.get('collection') || params.get('vue');
    if (Object.hasOwn(collectionLabels, collection)) next.collection = collection;
    if (language === 'fr' && ['audio','dys'].includes(params.get('aide'))) next.aide = params.get('aide');
    if (language === 'fr' && params.get('patrimoine') === 'martinique') next.patrimoine = 'martinique';
    next.q = (params.get('q') || '').slice(0, 150);
    if (isEnglish && !params.has('domaine')) {
      const hash = location.hash.slice(1);
      const legacyGroup = { calculs: 'mental', numeration: 'numeration', problemes: 'problemes' }[hash];
      if (legacyGroup && groups.has(legacyGroup)) {
        next.domaine = legacyGroup;
        next.matiere = 'maths';
        next.niveau = 'tous';
      } else if (hash === 'cp' || hash === 'ce2') {
        next.niveau = hash.toUpperCase();
      } else if (hash === 'francais' || hash === 'maths') {
        next.matiere = hash;
        next.niveau = 'tous';
      }
    }
    return next;
  }

  function getLink(next, fragment = location.hash) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value !== defaults[key]) params.set(key, key === 'matiere' ? legacySubjects[value] || value : value);
    }
    return location.pathname + (params.toString() ? '?' + params : '') + fragment;
  }

  function setState(patch, { jump = false, replace = false, focus = '' } = {}) {
    state = { ...state, ...patch };
    validateFilters();
    visibleCount = pageSize;
    const url = getLink(state, jump ? '#catalogue' : location.hash);
    if (url !== location.pathname + location.search + location.hash) {
      history[replace ? 'replaceState' : 'pushState'](null, '', url);
    }
    render();
    if (focus === 'filter') search.focus({ preventScroll: true });
    if (jump) {
      $('#catalogue').scrollIntoView({ block: 'start' });
      $('#catalogue-title').focus({ preventScroll: true });
    }
  }

  function levelMatches(game) {
    return state.niveau === 'tous' || game.levels.includes(state.niveau);
  }

  function subjectMatches(game) {
    return state.matiere === 'tous' || subjectOf(game) === state.matiere;
  }

  function eligibleGroups() {
    const available = new Set(catalogue.filter(game => levelMatches(game) && subjectMatches(game)).map(game => game.group));
    return groupOrder.filter(group => available.has(group));
  }

  function eligibleSkills() {
    const matches = catalogue.filter(game => levelMatches(game) && subjectMatches(game) && (state.domaine === 'tous' || game.group === state.domaine));
    return [...new Map(matches.map(game => [game.skill, game.skillName]))].sort((a, b) => a[1].localeCompare(b[1], language));
  }

  function validateFilters() {
    if (state.domaine !== 'tous' && !eligibleGroups().includes(state.domaine)) state.domaine = 'tous';
    if (state.competence && !eligibleSkills().some(([key]) => key === state.competence)) state.competence = '';
  }

  function visibleGames() {
    const terms = normalize(state.q).split(' ').filter(Boolean);
    const matching = catalogue.filter(game =>
      levelMatches(game) && subjectMatches(game) &&
      (state.domaine === 'tous' || game.group === state.domaine) &&
      (!state.competence || game.skill === state.competence) &&
      (state.collection !== 'favoris' || favorites.has(game.id)) &&
      (state.collection !== 'semaine' || game.weekly) &&
      (state.collection !== 'nouveautes' || game.new) &&
      (!state.aide || game.accessibility?.includes(state.aide)) &&
      (!state.patrimoine || game.localHeritage === 'Martinique') &&
      terms.every(term => searchIndex.get(game.id).includes(term))
    );
    if (state.tri === 'az') matching.sort((first, second) => first.title.localeCompare(second.title, language));
    if (state.tri === 'popularite') {
      const visits = new Map(Array.from(document.querySelectorAll('article[data-ranked-game][data-play-clicks]'), el=>[el.dataset.rankedGame,Number(el.dataset.playClicks)]));
      matching.sort((a,b)=>(visits.get(b.id)??-1)-(visits.get(a.id)??-1)||(b.plays??-1)-(a.plays??-1));
    }
    return matching;
  }

  function renderFeatured() {
    const holder = $('#hero-display');
    if (!holder) return;
    const game = games.get(holder.dataset.featuredGame || 'jeu-109');
    if (!game?.image) return;
    holder.innerHTML = `
      <button class="featured-game" type="button" data-preview="${game.id}" aria-label="${previewLabel}${escape(game.title)}">
        <span class="featured-head"><span>${localise('JEU EN VEDETTE', 'FEATURED GAME', '精选游戏', 'JUEGO DESTACADO')}</span><span>${escape(levelLine(game).toLocaleUpperCase(language))} · ${subjects[subjectOf(game)].toLocaleUpperCase(language)}</span></span>
        <img class="featured-image" src="${escape(game.image)}" alt="${escape(game.alt)}" fetchpriority="high">
        <span class="featured-foot"><strong>${escape(game.title)}</strong><span class="featured-zoom">${icon('zoom')} <span>${localise('Agrandir', 'Enlarge', '放大', 'Ampliar')}</span></span></span>
      </button>`;
  }

  function renderLevelLinks() {
    const allAgesLink = $('#level-grid').querySelector('.level-button--all-ages');
    $('#level-grid').innerHTML = levels.map(level => {
      const count = catalogue.filter(game => game.levels.includes(level)).length;
      return `<a class="level-button" href="${language === 'fr' && ['CP', 'CE1', 'CE2', 'CM1'].includes(level) ? '/niveau/' + level.toLowerCase() + '/' : '?niveau=' + level + '#catalogue'}" data-level-link="${level}">
        <span class="level-mark" aria-hidden="true"></span><strong class="level-name">${levelLabel(level)}</strong>
        <span class="level-count">${gameCount(count)}</span>
      </a>`;
    }).join('');
    if (allAgesLink) $('#level-grid').append(allAgesLink);
  }

  const playLabel = game => localise('Jouer', game.contentLanguage === 'fr' ? 'Play in French' : 'Play', game.contentLanguage === 'fr' ? '法语游戏' : '开始游戏', game.contentLanguage === 'fr' ? 'Jugar en francés' : 'Jugar');

  function forLevel(game) {
    if (!game || language !== 'fr' || state.niveau === 'tous') return game;
    const extras = game.extras.filter(link => {
      const grades = link.textContent.match(/\b(?:CP|CE1|CE2|CM1|CM2|6e|5e)\b/g);
      return !grades || grades.includes(state.niveau);
    });
    const short = (game.short || '').replace('Choisis le niveau CP, CE1 ou CE2.', 'Choisis le niveau ' + state.niveau + '.');
    return {...game, extras, title:game.title.replace(/ · CE1 et CE2$/, ''),
      short:state.niveau === 'CP' ? short : short.replace(/\. Au CP[ :,].*$/, '.')};
  }
  function card(game, eager = false) {
    game = forLevel(game);
    const image = game.image
      ? `<button data-preview="${game.id}" class="image-button" type="button" aria-label="${previewLabel}${escape(game.title)}">
           <img src="${escape(game.image)}" alt="${escape(game.alt || game.title)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
           <span class="image-expand">${icon('zoom')}</span>
         </button>`
      : `<span class="image-placeholder" aria-hidden="true">${icon(subjectIcons[subjectOf(game)])}</span>`;
    return `<article class="game-card" data-game="${escape(game.id)}" data-card-subject="${subjectOf(game)}">
      <div class="game-image">
        ${image}
        ${(isEnglish || isSpanish || isChinese) ? `<span class="game-language-badge" data-game-language="${game.contentLanguage === 'fr' ? 'fr' : isChinese ? 'zh' : isSpanish ? 'es' : 'en'}" aria-label="${isChinese ? '游戏语言：' : isSpanish ? 'Idioma del juego: ' : 'Game language: '}${game.contentLanguage === 'fr' ? (isChinese ? '法语' : isSpanish ? 'Francés' : 'French') : isChinese ? '中文' : isSpanish ? 'Español' : 'English'}"><span class="game-language-flag" aria-hidden="true"></span>${game.contentLanguage === 'fr' ? (isChinese ? '法语' : isSpanish ? 'Francés' : 'French') : isChinese ? '中文' : isSpanish ? 'Español' : 'English'}</span>` : ''}
        
      </div>
      <div class="card-body">
        <p class="card-meta"><span class="card-levels">${escape(levelLine(game))}</span><span aria-hidden="true">/</span><span>${escape(game.groupName)}</span></p>
        <h3 class="card-title"><a style="color:inherit;text-decoration:inherit" href="${escape(game.ficheUrl || playHref(game.id, game.url, state.niveau))}">${escape(game.title)}</a></h3>
        <p class="card-description">${escape(game.short)}</p>
        ${language === 'fr' && game.localHeritage === 'Martinique' ? '<p style="margin:5px 0"><span style="display:inline-block;font-size:.78rem;border:1px solid #e8b15b;border-radius:6px;padding:3px 8px;color:#ffd18c">🌴 Création Martinique</span></p>' : ''}
        ${language === 'fr' && game.accessibility?.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">${game.accessibility.map(a => `<span style="font-size:.78rem;border:1px solid #769bdd;border-radius:6px;padding:3px 7px">${a === 'audio' ? '🔊 Audio' : 'Aide DYS'}</span>`).join('')}</div>` : ''}
        <div class="card-actions">
          <a class="control control-outline play" href="${escape(playHref(game.id, game.url, state.niveau))}" aria-label="${playLabel(game)}: ${escape(game.title)}"${trackingAttributes(game.tracking)}>${icon('play')} ${playLabel(game)}</a>
          ${cardPdfLinks(game)}${relatedCard(game)}
          <button class="icon-button fav-button" data-favorite="${game.id}" type="button" aria-pressed="false" style="position:static;inset:auto;transform:none;width:44px;height:44px;color:#ffdf99;background:#17110b;border:1px solid #916835">${icon('heart')}</button>
          ${game.extras.filter(link=>!isPdfLink(link)).map(link => link.outerHTML).join('')}
          ${language === 'fr' && game.ficheUrl && !game.extras.some(link => link.getAttribute('href') === game.ficheUrl) ? `<a class="quiet-link" href="${escape(game.ficheUrl)}" aria-label="${escape('Fiche pédagogique de '+game.title)}">Fiche</a>` : ''}

        </div>
      </div>
    </article>`;
  }

  function syncFavorites() {
    $('#favorite-count').textContent = catalogue.filter(game => favorites.has(game.id)).length;
    all('[data-favorite]').forEach(button => {
      const id = button.dataset.favorite;
      const active = favorites.has(id);
      button.setAttribute('aria-pressed', active);if(button.classList.contains('fav-button'))button.style.color=active?'#ff8cb0':'#ffdf99';
      button.setAttribute('aria-label', (active ? localise('Retirer des favoris : ', 'Remove from favourites: ', '取消收藏：', 'Quitar de favoritos: ') : localise('Ajouter aux favoris : ', 'Add to favourites: ', '添加到收藏：', 'Añadir a favoritos: ')) + games.get(id).title);
    });
  }

  function favorite(button) {
    const id = button.dataset.favorite;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch {}

    if (state.collection === 'favoris') {
      const remaining = visibleGames();
      const index = all('[data-favorite]', grid).indexOf(button);
      renderResults(remaining);
      if (index >= 0) {
        const buttons = all('[data-favorite]', grid);
        (buttons[Math.min(index, buttons.length - 1)] || $('[data-reset]', $('#empty-state'))).focus({ preventScroll: true });
      }
    }
    syncFavorites();
  }

  function option(value, label) {
    return `<option value="${escape(value)}">${escape(label)}</option>`;
  }

  function filterButton(type, key, label, count, selected) {
    return `<button type="button" data-${type}="${escape(key)}" aria-pressed="${selected}"><span>${escape(label)}</span><span class="side-count">${count}</span></button>`;
  }

  function renderFilters() {
    const focus = document.activeElement;
    const focusType = focus?.dataset?.subject ? 'subject' : focus?.dataset?.skill ? 'skill' : '';
    const focusValue = focusType ? focus.dataset[focusType] : '';
    const levelGames = catalogue.filter(levelMatches);
    const potential = levelGames.filter(subjectMatches);
    const groupOptions = eligibleGroups();

    $('#subject-list').innerHTML = Object.entries(subjects).map(([key, label]) => {
      const count = key === 'tous' ? levelGames.length : levelGames.filter(game => subjectOf(game) === key).length;
      return filterButton('subject', key, label, count, state.matiere === key);
    }).join('');
    $('#skill-list').innerHTML = filterButton('skill', 'tous', localise('Toutes les compétences', 'All skill areas', '所有技能', 'Todas las habilidades'), potential.length, state.domaine === 'tous') +
      groupOptions.map(group => filterButton('skill', group, groups.get(group), potential.filter(game => game.group === group).length, state.domaine === group)).join('');

    const skillFilter = $('#skill-filter');
    const skillOptions = option('tous', localise('Toutes les compétences', 'All skill areas', '所有技能', 'Todas las habilidades')) + groupOptions.map(group => option(group, groups.get(group))).join('');
    if (skillOptions !== skillFilter.dataset.options) {
      skillFilter.innerHTML = skillOptions;
      skillFilter.dataset.options = skillOptions;
    }
    $('#level-filter').value = state.niveau;
    $('#subject-filter').value = state.matiere;
    skillFilter.value = state.domaine;
    $('#exercise-filter').innerHTML = option('', localise('Tous les exercices', 'All skills', '所有练习', 'Todos los ejercicios')) +
      eligibleSkills().map(([key, label]) => option(key, label)).join('');
    $('#exercise-filter').value = state.competence;
    $('#exercise-control').toggleAttribute('hidden', state.domaine === 'tous' && !state.competence);
    $('#sort-filter').value = state.tri;
    if ($('#access-filter')) $('#access-filter').value = state.aide;
    if ($('#heritage-filter')) $('#heritage-filter').checked = state.patrimoine === 'martinique';
    if (search.value !== state.q) search.value = state.q;
    $('#clear-search').hidden = !state.q;
    all('[data-level-link]').forEach(link => {
      if (link.dataset.levelLink === state.niveau) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    if (focusType) {
      const replacement = all('button', $(focusType === 'skill' ? '#skill-list' : '#subject-list'))
        .find(button => button.dataset[focusType] === focusValue);
      replacement?.focus({ preventScroll: true });
    }
  }

  const familyTitles = { halloween: 'Happy Halloween — Compléments', sorciere: 'La course de la sorcière — Compléments', araignee: 'Le défi de l’araignée — Compléments', 'cm1-livrets': 'Mission Calcul CM1 — Les livrets' };
  function groupResults(results) {
    const entries = [], families = new Map();
    for (const game of results) {
      if (language !== 'fr' || !game.family || state.collection === 'favoris') { entries.push([game]); continue; }
      if (!families.has(game.family)) { const list = []; families.set(game.family,list); entries.push(list); }
      families.get(game.family).push(game);
    }
    return entries;
  }
  function familyCard(list) {
    if (list.length === 1) return card(list[0]);
    const sorted = [...list].sort((a,b) => a.variantLabel.localeCompare(b.variantLabel,'fr',{numeric:true}));
    const first = sorted[0];
    return '<article class="game-card" data-card-subject="'+subjectOf(first)+'"><div class="game-image"><button class="image-button" type="button" data-preview="'+escape(first.id)+'" aria-label="'+escape(previewLabel+first.title)+'"><img src="'+escape(first.image)+'" alt="'+escape(first.alt || first.title)+'" loading="lazy" decoding="async"></button></div><div class="card-body"><p class="card-meta">'+escape(state.niveau === 'tous' ? [...new Set(sorted.flatMap(g=>g.levels))].join(' · ') : levelLine(first))+' / '+escape(first.groupName)+'</p><h3 class="card-title">'+escape(familyTitles[first.family])+'</h3><p class="card-description">'+sorted.length+' variantes disponibles. Choisis ton exercice.</p><div style="display:grid;gap:6px">'+sorted.map(g=>'<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><a class="control control-outline play" style="flex:1" href="'+escape(playHref(g.id,g.url,state.niveau))+'" rel="noopener"'+trackingAttributes(g.tracking)+'>'+icon('play')+' '+escape(g.variantLabel)+'</a>' +cardPdfLinks(g)+relatedCard(g)+(g.ficheUrl ? '<a class="quiet-link" href="'+escape(g.ficheUrl)+'" aria-label="'+escape('Fiche pédagogique de '+g.title)+'">'+escape(g.title)+'</a>' : '')+'<button type="button" class="icon-button" data-preview="'+escape(g.id)+'" aria-label="'+escape(previewLabel+g.title)+'">'+icon('zoom')+'</button><button type="button" class="icon-button" data-favorite="'+escape(g.id)+'" aria-pressed="false">'+icon('heart')+'</button></div>').join('')+'</div></div></article>';
  }
  function renderResults(results = visibleGames()) {
    const entries = state.niveau !== 'tous' && state.domaine !== 'tous' ? results.map(game => [game]) : groupResults(results);
    const total = results.length;
    const displayed = Math.min(entries.length, visibleCount);
    grid.innerHTML = entries.slice(0, displayed).map(familyCard).join('');
    import('/assets/print-library/shelf.js?v=lab5v1').then(m=>m.attachCart(document));
    $('#result-count').textContent = gameCount(total) + localise(total === 1 ? ' trouvé' : ' trouvés', ' found', '', total === 1 ? ' encontrado' : ' encontrados');
    $('#clear-filters').hidden = Object.keys(defaults).every(key => state[key] === defaults[key]);
    $('#more-area').hidden = displayed >= entries.length;
    $('#shown-count').textContent = shownLabel(entries.slice(0,displayed).reduce((n,list)=>n+list.length,0), total);
    $('#empty-state').hidden = total !== 0;
    if (total === 0) {
      const noFavorites = state.collection === 'favoris' && !catalogue.some(game => favorites.has(game.id));
      $('#empty-title').textContent = noFavorites ? localise('Tu n’as pas encore de favoris', 'You have no favourite games yet', '你还没有收藏游戏', 'Todavía no tienes favoritos') : localise('Aucun jeu trouvé', 'No games found', '未找到游戏', 'No se encontraron juegos');
      $('#empty-description').textContent = noFavorites
        ? localise('Utilise le cœur sur un jeu pour le retrouver ici.', 'Tap the heart on a game to save it here.', '点击游戏旁的爱心，即可在这里找到它。', 'Pulsa el corazón de un juego para guardarlo aquí.')
        : localise('Essaie un autre mot ou change de niveau, de matière ou de compétence.', 'Try a different search or change your year or subject filters.', '试试其他关键词，或切换年级、科目或技能。', 'Prueba otra búsqueda o cambia de curso, asignatura o habilidad.');
      $('#empty-icon use').setAttribute('href', noFavorites ? '#i-heart' : '#i-search');
    }
    syncFavorites();
    window.goatcounter?.bind_events?.();
  }

  function render() {
    const selection = weekly.filter(levelMatches);
    $('#weekly-grid').innerHTML = selection.map(game => card(game, true)).join('');
    const section = $('#weekly-grid').closest('section');
    if (section) section.hidden = !selection.length;
    for (const link of all('#cine .csubjects a, #cine a[href*="#search"]')) {
      const url = new URL(link.href);
      if (url.pathname !== location.pathname) continue;
      if (state.niveau === 'tous') url.searchParams.delete('niveau');
      else url.searchParams.set('niveau', state.niveau);
      link.href = url.href;
    }
    $('#catalogue-title').textContent = collectionLabels[state.collection] || localise('Le catalogue des jeux', 'Game catalogue', '游戏目录', 'Catálogo de juegos');
    $('#catalogue-intro').textContent = state.collection === 'favoris'
      ? localise('Retrouve les jeux enregistrés sur cet appareil.', 'Find the games you saved on this device.', '在这里查看你在此设备上收藏的游戏。', 'Encuentra los juegos guardados en este dispositivo.')
      : state.collection === 'semaine'
        ? localise('Retrouve les jeux mis en avant dans le blog.', 'Explore this week’s selection.', '探索本周的精选游戏。', 'Descubre la selección de esta semana.')
        : localise('Trouve un jeu par niveau, matière ou compétence.', 'Find a game by school year, subject or skill.', '按年级、科目或技能查找游戏。', 'Busca un juego por curso, asignatura o habilidad.');
    const favoritesLink = $('[data-favorites-link]');
    if (state.collection === 'favoris') favoritesLink.setAttribute('aria-current', 'location');
    else favoritesLink.removeAttribute('aria-current');
    renderFilters();
    renderResults();
  }

  function setOptionalLink(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }

  function openPreview(button) {
    const game = forLevel(games.get(button.dataset.preview));
    previewTrigger = button;
    $('#preview-title').textContent = game.title;
    $('#preview-meta').textContent = levelLine(game) + ' / ' + game.groupName;
    $('#preview-description').textContent = game.short;
    const preview = $('#preview-image');
    preview.setAttribute('src', game.image);
    preview.alt = game.alt || game.title;
    const play = $('#preview-play');
    play.href = playHref(game.id, game.url, state.niveau);
    play.removeAttribute('target');
    play.lastChild.textContent = ' ' + playLabel(game);
    const tracking = game.tracking;
    if (tracking?.goatcounterClick) {
      play.dataset.goatcounterClick = tracking.goatcounterClick;
      play.dataset.goatcounterTitle = tracking.goatcounterTitle || game.title;
    } else {
      delete play.dataset.goatcounterClick;
      delete play.dataset.goatcounterTitle;
    }
    setOptionalLink($('#preview-pdf'), game.pdf || (state.niveau !== 'tous' && gradePdfs(game).find(r=>r.level)?.url));
    setOptionalLink($('#preview-original'), game.capture && game.capture !== game.image ? game.capture : '');
    window.goatcounter?.bind_events?.();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else location.href = play.href;
  }

  function intercept(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('[data-level-link], [data-all-classes], [data-favorites-link], [data-weekly-link], [data-new-link], [data-popular-link]');
    if (link) {
      if (language === 'fr' && link.hasAttribute('data-level-link') && link.getAttribute('href')?.startsWith('/niveau/')) return;
      event.preventDefault();
      const patch = { ...defaults, niveau: link.dataset.levelLink || (link.hasAttribute('data-all-classes') ? 'tous' : state.niveau) };
      if ('favoritesLink' in link.dataset) patch.collection = 'favoris';
      if ('weeklyLink' in link.dataset) patch.collection = 'semaine';
      if ('newLink' in link.dataset) patch.collection = 'nouveautes';
      if ('popularLink' in link.dataset) patch.tri = 'popularite';
      setState(patch, { jump: true });
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.preview) openPreview(button);
    if (button.dataset.favorite) favorite(button);
    if (button.dataset.subject) setState({ matiere: button.dataset.subject, domaine: 'tous', competence: '' });
    if (button.dataset.skill) setState({ domaine: button.dataset.skill, competence: '' });
    if ('reset' in button.dataset) setState(defaults, { focus: 'filter' });
  }

  document.addEventListener('click', intercept);
  $('#search-form').addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', () => {
    const firstChange = !state.q && Boolean(search.value);
    setState({ q: search.value.slice(0, 150) }, { replace: !firstChange });
  });
  $('#clear-search').addEventListener('click', () => setState({ q: '' }, { focus: 'filter' }));
  $('#level-filter').addEventListener('change', event => setState({ niveau: event.target.value }));
  $('#subject-filter').addEventListener('change', event => setState({ matiere: event.target.value, domaine: 'tous', competence: '' }));
  $('#skill-filter').addEventListener('change', event => setState({ domaine: event.target.value, competence: '' }));
  $('#exercise-filter').addEventListener('change', event => setState({ competence: event.target.value }));
  $('#sort-filter').addEventListener('change', event => setState({ tri: event.target.value }));
  $('#access-filter')?.addEventListener('change', event => setState({ aide: event.target.value }));
  $('#heritage-filter')?.addEventListener('change', event => setState({ patrimoine: event.target.checked ? 'martinique' : '' }));
  $('#load-more').addEventListener('click', () => {
    const previous = grid.children.length;
    visibleCount += pageSize;
    renderResults();
    const nextCard = grid.children[previous];
    if (nextCard) $('button, a', nextCard)?.focus({ preventScroll: false });
  });
  dialog.addEventListener('close', () => previewTrigger?.focus({ preventScroll: true }));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  window.addEventListener('popstate', () => {
    state = readState();
    validateFilters();
    visibleCount = pageSize;
    render();
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      favorites = readFavorites();
      if (state.collection === 'favoris') renderResults();
      else syncFavorites();
    }
  });

  $('#level-filter').innerHTML = option('tous', localise('Tous les niveaux', 'All years', '所有年级', 'Todos los cursos')) + levels.map(level => option(level, levelLabel(level))).join('');
  $('#subject-filter').innerHTML = Object.entries(subjects).map(([key, label]) => option(key, label)).join('');
  validateFilters();
  renderFeatured();
  renderLevelLinks();
  const weeklyIds = $('#weekly-grid').dataset.weeklyGames?.split(' ') || ['jeu-1', 'jeu-3', 'jeu-4'];
  const weekly = weeklyIds.map(id => games.get(id)).filter(Boolean);

  render();
  $('#catalogue').classList.add('catalogue-ready');
  if (location.hash === '#search') {
    search.scrollIntoView({ block: 'center' });
    search.focus({ preventScroll: true });
  }
  $('#catalogue-availability').hidden = true;
  if (isEnglish && ['#calculs', '#numeration', '#problemes', '#cp', '#ce2', '#francais', '#maths'].includes(location.hash)) {
    history.replaceState(null, '', getLink(state, '#catalogue'));
    $('#catalogue').scrollIntoView({ block: 'start' });
  }
}
enhanceHome().catch(error => {
  console.error('Catalogue:', error);
  document.querySelector('#catalogue-availability').textContent = localise(
    'Les filtres sont temporairement indisponibles. Tu peux toujours ouvrir les jeux ci-dessous.',
    'Filters are temporarily unavailable. You can still play the games below.', '筛选暂时不可用，你仍然可以打开下方的游戏。', 'Los filtros no están disponibles por el momento. Puedes abrir los juegos de abajo.'
  );
});

;import('/assets/print-library/menu.js');
