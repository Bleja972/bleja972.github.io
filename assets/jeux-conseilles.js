/* Jeux conseillés : affichés uniquement au bilan de la partie. */
(()=>{'use strict';
const loader=document.currentScript;
if(!loader||document.getElementById('jeux-conseilles'))return;
let config;try{config=JSON.parse(loader.dataset.recommendations)}catch(e){return}
const panel=document.createElement('section');panel.id='jeux-conseilles';panel.hidden=true;panel.setAttribute('aria-labelledby','jeux-conseilles-title');
const style=document.createElement('style');style.textContent='#jeux-conseilles{box-sizing:border-box;clear:both;width:100%;max-width:100%;margin:22px auto;padding:20px;border:2px solid #785a34;border-radius:18px;background:#100d08;color:#ffe5af;font:16px/1.5 Arial,sans-serif;text-align:left;overflow-wrap:anywhere}#jeux-conseilles[hidden]{display:none!important}#jeux-conseilles h2{font:700 23px/1.25 Arial,sans-serif;margin:0 0 8px;color:#ffe5af}#jeux-conseilles p{margin:0 0 14px}#jeux-conseilles .jc-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px}#jeux-conseilles a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:48px;padding:12px;border-radius:12px;background:linear-gradient(155deg,#2c2114,#0c0906);border:1px solid #bd9557;color:#fff;text-decoration:none;font:700 16px/1.4 Arial,sans-serif;text-align:center;white-space:normal}#jeux-conseilles a:hover{background:#483214}#jeux-conseilles a:focus-visible{outline:3px solid #df9600;outline-offset:3px}#jeux-conseilles .jc-home{margin-top:14px;background:white;color:#221f1a;border:1px solid #bf9c65}';
document.head.append(style);
const title=document.createElement('h2');title.id='jeux-conseilles-title';title.textContent='Pour continuer à apprendre';
const intro=document.createElement('p');intro.textContent='Choisis un autre jeu pour poursuivre ton entraînement.';
const links=document.createElement('div');links.className='jc-links';
for(const game of config.games){const a=document.createElement('a');a.href=game.url;a.target='_top';a.textContent=game.title;links.append(a)}
const home=document.createElement('a');home.href='https://bleja972.github.io/?lang=fr';home.target='_top';home.className='jc-home';home.textContent='🏠 Tous les jeux du blog';
panel.append(title,intro,links,home);
function visible(el){if(!el||!el.isConnected)return false;for(let p=el;p&&p!==document;p=p.parentElement){if(p.hidden)return false;const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden')return false}return true}
let queued=false;
const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(update)}});
function observe(){observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style','disabled']})}
function update(){queued=false;observer.disconnect();
const anchor=document.querySelector(config.selector);
let finished=visible(anchor)&&(!config.match||new RegExp(config.match,'i').test(anchor.textContent));
if(finished&&config.questions){const choices=[...anchor.querySelectorAll('.choice')];finished=choices.length>0&&choices.every(b=>b.disabled)}
if(finished){if(config.match){if(panel.previousElementSibling!==anchor)anchor.after(panel)}else if(panel.parentElement!==anchor){anchor.append(panel)}panel.hidden=false}
else panel.hidden=true;
observe()}
update();
})();

/* Les PDF du jeu, lorsqu’ils sont disponibles. */
(()=>{if(window.blejaPdfReady||document.querySelector('script[data-bleja-pdf-loader]'))return;const s=document.createElement('script');s.src='https://bleja972.github.io/assets/pdf-jeux.js?v=pdf3d-en-20261202';s.dataset.blejaPdfLoader='';s.defer=true;document.head.append(s)})();