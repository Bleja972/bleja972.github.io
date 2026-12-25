// Ces six jeux historiques sont déployés depuis des dépôts indépendants.
// Attendre le chargement pour donner la priorité au compteur du jeu.
(() => {
  const games = new Set(["CHRONOMATHS_CE2","CHRONOMATHS_CE22","dictee5","dictee_5a","lecturegrainderizdys","problemes_CE2"]);
  document.addEventListener('load', event => {
    const frame = event.target;
    if (!(frame instanceof HTMLIFrameElement)) return;
    const doc = frame.contentDocument;
    if (!doc || !games.has(doc.location.pathname.split('/')[1])) return;
    if (doc.querySelector('script[data-visite-jeu],script[data-goatcounter],script[src*="gc.zgo.at/count.js"]')) return;
    const tag = doc.createElement('script');
    tag.dataset.visiteJeu = '';
    tag.src = location.origin + '/assets/visite-jeu.js?v=1';
    doc.head.appendChild(tag);
  }, true);
})();
