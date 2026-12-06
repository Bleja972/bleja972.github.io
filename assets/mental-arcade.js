(()=>{'use strict';
if(window.__mentalArcadeLoader)return;window.__mentalArcadeLoader=true;
const norm=p=>p.replace(/index\.html$/,'').replace(/\/?$/,'/');
const origin=location.origin;
const palette=['#65baff','#d092ff','#ffba65','#ff83ac','#ffdb72','#ff777f'];
const list=fetch('/assets/mental-arcade-paths.json?v=1').then(r=>r.ok?r.json():[]).then(a=>new Set(a)).catch(()=>new Set());
function install(doc,paths){
 if(!doc?.body||!doc.head||!paths.has(norm(new URL(doc.URL).pathname))||doc.getElementById('mental-arcade-shared'))return;
 const view=doc.defaultView;if(!view)return;
 const st=doc.createElement('style');st.id='mental-arcade-shared';
 st.textContent=`
 html.mental-arcade-outer,body.mental-arcade-outer{background:#000!important;color:#fff}
 .mental-arcade-chrome{background:#000!important}
 button.mental-arcade-key{--arcade-edge:#65baff; color:#fff06e!important;background:linear-gradient(155deg,#223452,#081126)!important;border:2px solid var(--arcade-edge)!important;border-radius:8px;box-shadow:0 3px 0 #02040b,0 0 8px color-mix(in srgb,var(--arcade-edge) 55%,transparent),inset 0 1px 1px #fff5!important;font-weight:750;touch-action:manipulation}
 button.mental-arcade-control{--arcade-edge:#65baff;background:linear-gradient(155deg,#25416b,#0b1429)!important;color:#fff!important;border:1px solid var(--arcade-edge)!important;box-shadow:0 3px 0 #040713,0 0 7px color-mix(in srgb,var(--arcade-edge) 45%,transparent),inset 0 1px 1px #fff4!important}
 button.mental-arcade-key:active,button.mental-arcade-control:active{transform:translateY(2px);filter:brightness(1.2)}
 button.mental-arcade-key:focus-visible,button.mental-arcade-control:focus-visible{outline:2px solid white;outline-offset:2px}
 `;
 doc.head.append(st);
 for(const el of [doc.documentElement,doc.body]){const cs=view.getComputedStyle(el);if(!/url\(|image-set\(|paint\(/i.test(cs.backgroundImage))el.classList.add('mental-arcade-outer')}
 for(const el of doc.querySelectorAll('body > .horizontal-tools,body > header,body > nav,body > footer')){if(!/url\(|image-set\(|paint\(/i.test(view.getComputedStyle(el).backgroundImage))el.classList.add('mental-arcade-chrome')}
 const scan=()=>{let i=0;for(const b of doc.querySelectorAll('button')){
 if(b.closest('.numeric-pad')||b.classList.contains('num-key'))continue;
 const t=b.textContent.trim();const native=b.closest('#keypad,#mobileKeypad,.keypad,[data-keypad],.number-pad,.numpad,.keyboard,.numeric-keyboard');
 const key=(native&&/^(?:[0-9]|⌫|C|CE|←)$/.test(t))||b.matches('[data-digit],[data-num]');
 const control=!key&&(b.matches('.primary,.secondary,.small,.mode,.btn,.tab,.level-btn,.control,[data-start],[data-check],[data-clear],[data-pause],[data-menu],[data-replay],[data-sound]')&&!b.matches('.choice,.option,.answer-option,[data-choice]')&&!b.closest('.choices,.options'));
 if(!key&&!control)continue;
 if(b.classList.contains('mental-arcade-key')||b.classList.contains('mental-arcade-control'))continue;
 b.classList.add(key?'mental-arcade-key':'mental-arcade-control');b.style.setProperty('--arcade-edge',palette[(key&&/^\d$/.test(t)?Number(t):i++)%palette.length]);
 }};
 scan();let pending=false;new view.MutationObserver(()=>{if(pending)return;pending=true;view.requestAnimationFrame(()=>{pending=false;scan()})}).observe(doc.body,{childList:true,subtree:true});
 const native=doc.querySelector('#keypad,#mobileKeypad,.numeric-pad,.keypad,[data-keypad],[data-digit],[data-num],.number-pad,.numpad,.keyboard,.numeric-keyboard,bleja-number-pad');
 if(!native&&!doc.querySelector('script[data-numeric-pad]')){const js=doc.createElement('script');js.src='/assets/pave-numerique.js?v=mental-arcade-3';js.dataset.numericPad='';js.dataset.gameNumericPad='';js.dataset.mentalArcade='';doc.head.append(js)}
}
function main(paths){install(document,paths);const seen=new WeakSet();function attach(){for(const f of document.querySelectorAll('iframe')){if(seen.has(f))continue;seen.add(f);const run=()=>{try{install(f.contentDocument,paths)}catch{}};f.addEventListener('load',run);run()}}attach();new MutationObserver(attach).observe(document.body,{subtree:true,childList:true});}
list.then(paths=>{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>main(paths),{once:true});else main(paths)});
})();
/* Shared mental maths home navigation. */
(function(){if(document.querySelector('script[data-mental-home-loader]'))return;var s=document.createElement('script');s.src='/assets/mental-home.js?v=20261206';s.setAttribute('data-mental-home-loader','');document.head.appendChild(s);})();
