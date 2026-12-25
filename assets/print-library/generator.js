import {file} from './local-files.js'
const lang=document.documentElement.lang.slice(0,2),key='bleja.print.1.'+lang
const [add,added,busy,error,cart,pages]=({
 fr:['Ajouter au panier','Fiche ajoutée','Préparation…','Ajout impossible. Vérifiez le stockage du navigateur ou téléchargez le PDF.','Panier','p.'],
 en:['Add to basket','Worksheet added','Preparing…','Unable to save. Check browser storage or download the PDF.','Basket','pp.'],
 es:['Añadir a la cesta','Ficha añadida','Preparando…','No se pudo guardar. Comprueba el almacenamiento del navegador o descarga el PDF.','Cesta','pág.'],
 zh:['加入打印篮','已加入打印篮','正在准备…','无法保存。请检查浏览器存储空间或下载 PDF。','打印篮','页']
})[lang]
const pdf=document.querySelector('#pdf'),button=document.createElement('button'),link=document.createElement('a'),msg=document.createElement('div')
button.type='button';button.id='save-sheet';button.textContent=add
link.href=(lang==='fr'?'/ressources-a-imprimer/':'/'+lang+'/printables/')+'#basket'
msg.setAttribute('role','status')
const style=document.createElement('style')
style.textContent='@media screen{body .layout>aside #save-sheet{background:linear-gradient(115deg,#c99449,#ffedb9 42%,#e0a550);color:#251605;border:1px solid #ffe4a0;width:100%;font-weight:750}#save-sheet:disabled{opacity:.7}#save-sheet+div{font:600 14px/1.5 system-ui;color:#ffe0a2}.studio-head a.sheet-cart{display:inline-flex;margin-inline-start:1em;padding:4px 11px;background:#110d08dc;border:1px solid #b68b4c;border-radius:8px;text-decoration:none}}@media print{#save-sheet,#save-sheet+div,.sheet-cart{display:none!important}}'
document.head.append(style)
link.className='sheet-cart';document.querySelector('.studio-head :is(a,small,h1)').after(link)
pdf.after(button,msg)
const read=()=>new Map(JSON.parse(localStorage.getItem(key)||'[]'))
function update(){try{link.textContent=cart+' ('+read().size+')'}catch{link.textContent=cart}}
update();addEventListener('storage',update);addEventListener('pageshow',update)
async function thumbnail(sheet){
 const el=svg(sheet);el.setAttribute('width',300);el.setAttribute('height',424)
 const src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(el)],{type:'image/svg+xml'}))
 try{
  const img=new Image();img.src=src;await img.decode()
  const canvas=document.createElement('canvas');canvas.width=300;canvas.height=424
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,424);ctx.drawImage(img,0,0)
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.86))
 }finally{URL.revokeObjectURL(src)}
}
button.onclick=async()=>{
 if(button.disabled||!sheets.length)return
 button.disabled=true;msg.textContent=busy
 let url
 const aside=button.closest('aside')
 try{
  const title=document.getElementById('title')?.value?.trim()||document.querySelector('h1').textContent.trim()
  const level=document.querySelector('#level')?.selectedOptions?.[0]?.textContent.trim()
  const label=[level,sheets.length+' '+pages,new Date().toLocaleString(lang)].filter(Boolean).join(' · ')
  const pic=thumbnail(sheets[0]).catch(()=>null)
  aside.inert=true
  const blob=lang==='zh'?await localizedPdf():new Blob([pdfBytes()],{type:'application/pdf'})
  if(!blob.size)throw Error()
  url='/_worksheets/'+lang+'/'+crypto.randomUUID()+'.pdf'
  await file('put',url,{blob,pic:await pic})
  const map=read()
  map.set(url,{local:true,url,title,label})
  localStorage.setItem(key,JSON.stringify([...map]))
  update();msg.textContent='✓ '+added+' · '+label
 }catch(e){
  if(url)file('delete',url).catch(()=>{})
  msg.textContent=error;console.error(e)
 }finally{aside.inert=false;button.disabled=false}
}
