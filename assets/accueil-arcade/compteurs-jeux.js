/* Compteurs des accueils et des pages de classe. Même sélection que le catalogue. */
(() => {
  'use strict';
  const lang = document.documentElement.lang.split('-')[0];
  const files = {fr:'catalogue.json', en:'catalogue-en.json', es:'catalogue-es.json', zh:'catalogue-zh.json'};
  if (!files[lang]) return;
  const url = '/assets/catalogue-v2/' + files[lang];
  function select(source) {
    const subjects = new Set(['numeration','mental','pose','problemes','geometrie','mesures','codage']);
    const exceptions = new Set(['gauss-cinq-secrets-ce1','gauss-defis-6-10-ce1','galilee-six-eclipses','mission-demineur']);
    return source.filter(g => lang === 'fr' || exceptions.has(g.slug) ||
      g.skill === 'memoire-visuelle' || subjects.has(g.group)).map(g =>
      lang === 'fr' && /^Chronomaths\b.*\bCE1\b/.test(g.title) ? {...g,levels:['CE1']} : g);
  }
  function totals(source) {
    const counts = new Map();
    function add(key) { counts.set(key,(counts.get(key)||0)+1); }
    for (const game of select(source)) {
      add('all/'+game.group);
      for (const grade of new Set(game.levels)) {
        add(grade);
        add(grade+'/'+game.group);
      }
    }
    return counts;
  }
  window.blejaCatalogue = {select, totals};
  function render(el,n) {
    const text = el.textContent;
    const value = text.replace(/\d+(?: (?:jeux?|games?|juegos?|个游戏|aventures?|activités?))?/, part => {
      if (!part.includes(' ')) return String(n);
      if (part.includes('aventure')) return n + (n===1?' aventure':' aventures');
      if (part.includes('activité')) return n + (n===1?' activité':' activités');
      return n + ' ' + ({fr:n===1?'jeu':'jeux',en:n===1?'game':'games',es:n===1?'juego':'juegos',zh:'个游戏'})[lang];
    });
    if (value !== text) el.textContent = value;
  }
  async function response(path) {
    const res = await fetch(path,{cache:'no-cache'});
    if (!res.ok) throw Error(path+' '+res.status);
    return res;
  }
  async function syncCounts() {
    const nodes = document.querySelectorAll('[data-game-count]');
    if (!nodes.length) return;
    const source = await (await response(url)).json();
    if (!Array.isArray(source) || !source.every(g=>g && Array.isArray(g.levels) && g.group)) return;
    const counts = totals(source);
    for (const el of nodes) render(el,counts.get(el.dataset.gameCount)||0);
  }
  async function collection(el) {
    const html = await (await response(el.dataset.collectionCount)).text();
    const template = document.createElement('template');
    template.innerHTML = html;
    if (!template.content.querySelector('main, h1')) return;
    const count = template.content.querySelectorAll('article.game').length;
    // Le catalogue recrée la grille pendant le chargement.
    for (const target of document.querySelectorAll('[data-collection-count]'))
      if (target.dataset.collectionCount === el.dataset.collectionCount) render(target,count);
  }
  let pending;
  function refresh() {
    if (pending) return;
    const jobs = [syncCounts(), ...Array.from(document.querySelectorAll('[data-collection-count]'),collection)];
    pending = Promise.allSettled(jobs).then(results=>{
      for (const r of results) if (r.status==='rejected') console.warn('Compteur inchangé',r.reason);
      pending = null;
    });
  }
  refresh();
  window.addEventListener('pageshow', e=>{if(e.persisted)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
