/* Une seule visite par ouverture. Une page traduite suivie reste propriétaire
   de sa visite. Un lecteur /jouer/ sans compteur laisse le jeu la compter. */
(() => {
  const selector = 'script[data-goatcounter],script[src*="gc.zgo.at/count.js"]';
  if (document.querySelector(selector) || window.goatcounter?.count) return;
  try {
    let frame = window;
    while (frame.parent !== frame) {
      frame = frame.parent;
      if (frame.document.querySelector(selector + ',script[data-visite-jeu]')) return;
    }
  } catch {
    // Une intégration sur un autre domaine ne peut pas lire son parent.
  }
  const tag = document.createElement('script');
  tag.async = true;
  tag.dataset.goatcounter = 'https://lesjeuxdemathsetdefrancais.goatcounter.com/count';
  tag.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(tag);
})();
