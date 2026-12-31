(() => {
 const title=document.querySelector('h1');
 if(!title)return;
 const lang=location.pathname.split('/')[1];
 const [guide,docs,close,back]=({
  en:['Teaching guide','PDF documents','Close','Catalogue'],
  es:['Guía didáctica','Documentos PDF','Cerrar','Catálogo'],
  zh:['教学指南','PDF 文档','关闭','游戏目录']
 })[lang]||['Fiche pédagogique','Documents PDF','Fermer','Catalogue'];
 const locale=lang==='fiches'?'fr':lang;
 const slug=location.pathname.split('/fiches/')[1].split('/')[0];
 const el=(name,cls,value)=>{const a=document.createElement(name);a.className=cls;if(value)a.textContent=value;return a};
 const body=document.body;
 body.classList.add('cinema-guide');
 const wrap=title.closest('main')||body;
 wrap.classList.add('guide-wrap');
 const top=el('div','guide-top');
 const home=el('a','guide-home','‹  '+back);
 home.href=(locale==='fr'?'':'/'+locale)+'/catalogue/#catalogue';
 top.append(home,el('span','guide-type',guide));
 wrap.prepend(top);
 const nav=top.nextElementSibling;
 if(nav?.matches('nav')&&nav.querySelectorAll('a').length===1&&nav.querySelector('a').href===home.href)nav.classList.add('guide-original');
 const pic=wrap.querySelector('img:not(.logo)');
 const hero=el('div','guide-hero'),copy=el('div','guide-copy'),controls=el('div','guide-buttons');
 const existing=title.closest('.detail-layout');
 const children=[];
 for(let node=title.nextElementSibling;node && !node.matches('h2,section,footer,aside,script');node=node.nextElementSibling)children.push(node);
 const actionLinks=children.flatMap(n=>n.matches('a')?[n]:[...n.querySelectorAll('a')]);
 const play=actionLinks.find(a=>!a.querySelector('img')&&!/\.pdf/i.test(a.href)&&a.matches('.go,.btn,.play,.action,.primary,.actions a'))||
 actionLinks.find(a=>!a.querySelector('img')&&!/\.pdf/i.test(a.href)&&/jouer|play|jugar|开始|游戏|进入/i.test(a.textContent));
 if(existing){
  existing.classList.add('guide-hero');
  title.parentElement.classList.add('guide-copy');
  (existing.querySelector('.detail-buttons')||title.parentElement).append(controls);
 }else{
  title.before(hero);hero.append(copy);copy.append(title);
  for(const n of children){
   if(n.matches('p')&&!n.querySelector('a,img,button')&&copy.children.length<3&&!n.textContent.includes('PDF'))copy.append(n);
  }
  copy.append(controls);
  if(pic){
   const image=pic.closest('figure')||pic.closest('a,button')||pic;
   if(!image.contains(hero)&&!image.querySelector('h1,h2')){
    const box=el('div','guide-picture');box.append(image);hero.append(box);
   }
  }
  if(play)controls.append(play);
 }
 if(play)play.classList.add('guide-play');
 const files=new Map();
 function add(url,label){
  if(!url)return;
  const u=new URL(url,location.href);
  if(![location.origin,'https://bleja972-github-io.pages.dev'].includes(u.origin)||!u.pathname.toLowerCase().endsWith('.pdf'))return;
  const key=decodeURI(u.pathname);
  const old=files.get(key);
  files.set(key,{url:u.href,label:label||old?.label||key.split('/').pop().replace(/\.pdf$/i,'').replace(/[_-]/g,' ')});
 }
 for(const a of wrap.querySelectorAll('a[href]')){
  if(![location.origin,'https://bleja972-github-io.pages.dev'].includes(a.origin)||!a.pathname.toLowerCase().endsWith('.pdf')||a.closest('.real-pdf-preview,.related,.game-card')||a.querySelector('img'))continue;
  const label=a.textContent.trim().replace(/^PDF\s*[·:–-]?\s*/i,'');
  add(a.href,label);
  a.classList.add('guide-original');
 }
 for(const section of wrap.querySelectorAll('section:has(a.guide-original)')){
  const temp=section.cloneNode(true);
  temp.querySelectorAll('h2,h3,.guide-original').forEach(n=>n.remove());
  if(!temp.textContent.trim()&&!temp.querySelector('img,button,a'))section.classList.add('guide-original');
 }
 const slot=el('span','guide-slot');controls.append(slot);
 function render(){
  if(!files.size)return;
  const btn=el(files.size===1?'a':'button','guide-pdf',({en:'Print',es:'Imprimir',zh:'打印'})[locale]||'Imprimer');
  if(files.size===1){btn.href=[...files.values()][0].url;btn.target='_blank';btn.rel='noopener'}
  else{
   btn.type='button';btn.append(el('span','guide-count',String(files.size)));btn.setAttribute('aria-haspopup','dialog');
   btn.onclick=()=>import('/assets/print-library/shelf.js?v=5').then(m=>m.choose(title.textContent,[...files.values()])).catch(()=>{
    const d=el('dialog','guide-modal'),x=el('button','guide-close','×');
    x.type='button';x.setAttribute('aria-label',close);x.onclick=()=>d.close();
    d.setAttribute('aria-label',docs+' · '+title.textContent);
    d.append(x,el('strong','guide-type',docs),el('h2','',title.textContent));
    for(const item of files.values()){
     const link=el('a','guide-file',item.label);link.href=item.url;link.target='_blank';link.rel='noopener';d.append(link);
    }
    d.addEventListener('close',()=>{d.remove();btn.focus({preventScroll:true})});
    d.onclick=e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()};
    body.append(d);d.showModal();
   });
  }
  slot.replaceChildren(btn);
  import('/assets/print-library/shelf.js?v=5').then(m=>{
   if(slot.firstChild===btn)slot.append(m.cartButton(title.textContent,[...files.values()]))
  });
 }
 render();
 fetch('/assets/catalogue-v2/catalogue'+(locale==='fr'?'':'-'+locale)+'.json').then(r=>r.json()).then(games=>{
  const game=games.find(g=>g.ficheUrl&&new URL(g.ficheUrl,location.href).pathname===location.pathname)||games.find(g=>(g.sourceId||g.id)===slug);
  if(!game)return;
  const resources=(game.pdfResources||[]).filter(r=>!r.language||r.language===locale);
  if(!resources.length)add(game.pdfUrl);
  for(const r of resources)add(r.url,[r.level,r.label].filter(Boolean).join(' · '));
  render();
 }).catch(()=>{/* Les liens de la fiche restent utilisables hors connexion. */});
})();

;import('/assets/print-library/menu.js');
