/* Navigation commune aux jeux du catalogue. */
(()=>{
'use strict';
if(window.__accueilBlanc)return;
window.__accueilBlanc=true;
const names={fr:'Accueil',en:'Home',es:'Inicio',zh:'首页'};
const path=location.pathname;
function language(){
 const candidates=[new URLSearchParams(location.search).get('lang'),path.match(/^\/(en|es|zh)\//)?.[1],path.match(/-(en|es|zh)(?:\.html|\/$)/)?.[1]];
 try{if(document.referrer){const r=new URL(document.referrer);if(r.origin===location.origin)candidates.push(r.pathname.match(/^\/(en|es|zh)\//)?.[1])}}catch{}
 candidates.push(document.documentElement.lang.split('-')[0]);
 return candidates.find(x=>Object.hasOwn(names,x))||'fr'
}
const lang=language(),title=names[lang],dest=lang==='fr'?'/':'/'+lang+'/';
const style=document.createElement('style');
style.textContent=`
html body [data-ancien-accueil],html body #bleja-blog-home,html body a.arcade-player-home{display:none!important}
html body a#retour-blog-blanc#retour-blog-blanc{
 all:initial!important;position:fixed!important;z-index:2147483646!important;
 top:calc(env(safe-area-inset-top,0px) + 7px + var(--ab-y,0px))!important;
 left:calc(env(safe-area-inset-left,0px) + 7px + var(--ab-x,0px))!important;
 display:inline-flex!important;box-sizing:border-box!important;align-items:center!important;justify-content:center!important;gap:6px!important;
 height:34px!important;padding:0 11px!important;color:#252525!important;background:rgba(255,255,255,.94)!important;
 border:1px solid #0002!important;border-radius:20px!important;
 font:600 13px/1 system-ui,sans-serif!important;white-space:nowrap!important;text-decoration:none!important;
 cursor:pointer!important;pointer-events:auto!important;box-shadow:0 2px 8px #0003,inset 0 1px #fff!important;
}
html body a#retour-blog-blanc#retour-blog-blanc:is(:hover,:focus-visible){background:white!important;outline:2px solid #987133!important;outline-offset:1px!important}
#retour-blog-blanc::before,#retour-blog-blanc::after{content:none!important}
html body #retour-blog-blanc svg{all:initial!important;display:block!important;width:17px!important;height:17px!important;pointer-events:none!important}
html body #retour-blog-blanc span{all:unset!important;pointer-events:none!important}
@media(max-width:760px),(max-height:510px){
 html body a#retour-blog-blanc#retour-blog-blanc{width:36px!important;height:36px!important;padding:0!important}
 html body a#retour-blog-blanc#retour-blog-blanc span{display:none!important}
}
@media print{html body a#retour-blog-blanc#retour-blog-blanc{display:none!important}}`;
const link=document.createElement('a');
link.id='retour-blog-blanc';link.target='_top';link.href=location.origin+dest;
link.title=title;link.setAttribute('aria-label',title);link.lang=lang;
link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path style="fill:none!important;stroke:#262626!important;stroke-width:2!important;stroke-linecap:round;stroke-linejoin:round" d="M2 11 12 3 22 11 M5 10V21H10V14H14V21H19V10"/></svg><span>'+title+'</span>';
function old(a){
 if(a===link||a.closest('#retour-blog-blanc'))return false;
 const label=[a.getAttribute('aria-label'),a.title,a.textContent].filter(Boolean).join(' ').trim();
 const home=/accueil|\bhome\b|\binicio\b|首页|主页|⌂|🏠|🏡|le blog/i.test(label);
 if(a.tagName==='A'&&a.hasAttribute('href')){
  let u;try{u=new URL(a.href,location.href)}catch{return false}
  if(u.origin!==location.origin||a.id==='catalogue-link')return false;
  const root=/^\/(?:fr\/|en\/|es\/|zh\/)?(?:index\.html)?$/.test(u.pathname);
  if(root&&(!u.hash||u.hash==='#catalogue')&&(home||(!u.hash&&!u.searchParams.has('niveau'))))return true;
  if(home&&/^\/(?:en\/|es\/|zh\/)?(?:catalogue|level|nivel|grade|niveau)\//.test(u.pathname))return true;
 }
 if(home&&/location(?:\.href)?\s*=\s*['"]\/(?:en\/|es\/|zh\/)?(?:catalogue\/)?[?#'"]/.test(a.getAttribute('onclick')||''))return true;
 return false
}
function clean(node){
 if(node.nodeType!==1||node===link)return;
 const selector='a[href],button[onclick]';
 function check(a){
  if(a.matches('button[onclick="home()"]')&&/^(⌂ )?(Accueil|Home|Inicio|主页|首页)$/.test(a.textContent.trim())){
   a.textContent=({fr:'Menu',en:'Menu',es:'Menú',zh:'菜单'})[lang]
  }
  const hide=old(a);
  if(hide!==a.hasAttribute('data-ancien-accueil'))a.toggleAttribute('data-ancien-accueil',hide);
 }
 if(node.matches(selector))check(node);
 node.querySelectorAll(selector).forEach(check)
}
let pending=false;
function place(){
 pending=false;
 const fs=document.fullscreenElement;
 const dialog=Array.from(document.querySelectorAll('dialog[open]')).filter(d=>d.matches(':modal')).pop();
 const mount=dialog||(fs&&!/CANVAS|IMG|VIDEO|IFRAME/.test(fs.tagName)?fs:document.body);
 if(!mount)return;
 let outer=false;
 try{outer=window!==top&&!fs&&!!parent.document.querySelector('#retour-blog-blanc,.arcade-player-home')}catch{}
 if(outer){link.remove();return}
 if(link.parentElement!==mount)mount.append(link);
 const r=link.getBoundingClientRect(),x=r.left-(parseInt(link.style.getPropertyValue('--ab-x'))||0),y=r.top-(parseInt(link.style.getPropertyValue('--ab-y'))||0);
 const boxes=[];
 for(const a of mount.querySelectorAll('button,a[href],select,input,[role=button],[onclick],summary')){
  if(a===link||link.contains(a))continue;
  const b=a.getBoundingClientRect();
  if(!b.width||!b.height||b.left>250||b.top>165||b.right<0||b.bottom<0||b.width*b.height>innerWidth*innerHeight*.45||getComputedStyle(a).visibility==='hidden')continue;
  boxes.push(b)
 }
 const fits=(dx,dy)=>!boxes.some(b=>b.left<x+dx+r.width+3&&b.right>x+dx-3&&b.top<y+dy+r.height+3&&b.bottom>y+dy-3);
 let dx=0,dy=0;
 if(!fits(0,0)){
  const choices=boxes.flatMap(b=>[[Math.ceil(b.right-x+5),0],[0,Math.ceil(b.bottom-y+5)]]).filter(([a,b])=>a>=0&&b>=0&&a<150&&b<125&&a+x+r.width<innerWidth&&fits(a,b)).sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  if(choices.length)[dx,dy]=choices[0]
 }
 link.style.setProperty('--ab-x',dx+'px');link.style.setProperty('--ab-y',dy+'px')
}
function later(){if(!pending){pending=true;setTimeout(place,75)}}
function start(){
 document.head.append(style);clean(document.body);place();
 new MutationObserver(records=>{
  for(const rec of records){
   if(rec.target===link)continue;
   if(rec.type==='attributes'){clean(rec.target);later();continue}
   for(const n of rec.addedNodes)if(n.nodeType===1&&n!==link){clean(n);if(n.matches('button,a,select,input,[onclick]')||n.querySelector('button,a,select,input,[onclick]'))later()}
   if(!link.isConnected&&window===top)later()
  }
 }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href','hidden','open']});
 addEventListener('resize',later);addEventListener('load',later);document.addEventListener('fullscreenchange',place);document.addEventListener('click',later,true);setTimeout(place,650)
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true})
})();
