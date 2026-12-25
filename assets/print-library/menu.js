const lang=document.documentElement.lang.slice(0,2)
const label=({fr:'Panier',en:'Basket',es:'Cesta',zh:'打印篮'})[lang]
const key='bleja.print.1.'+lang
function mount(){
 const menu=document.querySelector('.top-nav,.guide-top,.cbar nav:last-of-type,body>header .wrap nav,body>nav')
 if(!label||!menu||document.getElementById('pdf-basket-nav'))return
 const link=document.createElement('a'),count=document.createElement('span')
 link.id='pdf-basket-nav'
 link.href=(lang==='fr'?'/ressources-a-imprimer/':'/'+lang+'/printables/')+'#basket'
 link.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h20l-3 11H5L2 9Zm4 0 4-6m8 6-4-6M9 13v3m6-3v3"/></svg>'
 link.append(label,count)
 count.setAttribute('aria-live','polite')
 const style=document.createElement('style')
 style.textContent=`
 body #pdf-basket-nav{display:inline-flex!important;align-items:center;justify-content:center;gap:.45em;white-space:nowrap;flex:none;color:#ffe4a3!important;background:linear-gradient(140deg,#332510,#130d07)!important;border:1px solid #b78a47!important;border-radius:11px;text-decoration:none;padding:7px 12px;min-height:42px;font:600 16px/1.2 system-ui,sans-serif;box-sizing:border-box}
 body #pdf-basket-nav span{display:inline-grid!important;place-items:center;align-self:center;line-height:1.2!important;background:linear-gradient(120deg,#d59e4e,#fff0be,#efbf68);color:#281706!important;border-radius:2em;padding:3px 6px;min-width:1.55em;text-align:center;font:700 14px/1.2 system-ui;box-sizing:border-box}
 body #pdf-basket-nav:hover,body #pdf-basket-nav:focus-visible{outline:2px solid #ffdc94;outline-offset:2px}
 body #pdf-basket-nav svg{width:19px;height:19px}
 body>nav:has(#pdf-basket-nav),body .guide-top:has(#pdf-basket-nav),body .top-nav:has(#pdf-basket-nav),body>header .wrap nav:has(#pdf-basket-nav){flex-wrap:wrap}
 @media(max-width:1300px){#cine .cbar nav{gap:1.3vw}#cine .cbar{flex-wrap:wrap}body.repertoire .header-inner{column-gap:8px}}
 @media(max-width:900px){body #pdf-basket-nav{font-size:14px;min-height:38px;gap:5px;padding:5px 8px}#cine .cbar nav:last-of-type{gap:10px}}
 @media(max-width:540px){#cine #pdf-basket-nav svg{display:none}#cine .cbar{padding:0 2%;gap:3px}#cine .cbar .clogo{font-size:1em!important}#cine .cbar nav:last-of-type{margin-left:auto}}
 `
 document.head.append(style)
 menu.insertBefore(link,menu.querySelector(':scope > details'))
 function update(n){
  if(typeof n!=='number'){
   try{n=new Map(JSON.parse(localStorage.getItem(key)||'[]')).size}catch{n=0}
  }
  count.textContent=n
  link.setAttribute('aria-label',label+' · '+n+' PDF')
 }
 update()
 addEventListener('pageshow',update)
 addEventListener('storage',e=>{if(!e.key||e.key===key)update()})
 addEventListener('bleja-basket',e=>update(e.detail))
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true})
else mount()
