window.exportCalculCE1=(title,rows)=>{
const l=document.documentElement.lang,i=['fr','en','es','zh'].indexOf(l),t=(...a)=>a[i],w=window.open('','_blank')
if(!w)return
const d=w.document;d.documentElement.lang=l;d.title=title
d.head.innerHTML='<meta charset=utf-8><style>@page{size:A4;margin:0}body{margin:0;color:#181313;background:#ddd;font:16px Arial,sans-serif}main{box-sizing:border-box;width:210mm;height:296mm;margin:0 auto 5mm;padding:15mm 17mm;background:white;break-after:page}main:last-child{break-after:auto}header,footer{display:flex;justify-content:space-between;border-bottom:1px solid;padding:2mm 0}footer{border:0;border-top:1px solid;margin-top:8mm;font-size:13px}h1{font-size:23px;margin:6mm 0 3mm}p{line-height:1.55}section{display:grid;grid-template-columns:1fr 1fr;gap:0 10mm}article{display:flex;align-items:center;gap:2mm;font:bold 23px Arial;height:17mm;border-bottom:1px solid #bbb}small{width:7mm;font:14px Arial}b{color:#254f93;min-width:9mm;text-align:right}strong{color:#a32b0b;display:inline-block;text-align:center;width:13mm;line-height:10mm;border:1px solid #999;height:10mm}button{display:block;margin:10px auto;padding:10px 24px;font-size:16px}@media print{body{background:white}button{display:none}main{margin:0}}</style>'
d.body.innerHTML='<button>'+t('Imprimer / Enregistrer en PDF','Print / Save as PDF','Imprimir / Guardar en PDF','打印或保存为 PDF')+'</button>';d.querySelector('button').onclick=()=>w.print()
let pages=Math.ceil(rows.length/22)
for(let key of [0,1])for(let page=0;page<pages;page++){
 let sheet=d.createElement('main')
 let tag=key?t('Corrigé','Answer key','Soluciones','参考答案'):t('Prénom','Name','Nombre','姓名')+' ______________　'+t('Date','Date','Fecha','日期')+' __________'
 sheet.innerHTML='<header>'+t('CE1 · CE2','Years 3–4','2.º y 3.º de primaria','二、三年级')+'<b>'+tag+'</b></header><h1>'+title+'</h1><p>'+(key?t('Chaque paire de nombres forme 100.','Each pair of numbers makes 100.','Cada pareja de números suma 100.','每组两个数相加等于100。'):t('Écris le nombre qui manque pour obtenir 100.','Write the missing number to make 100.','Escribe el número que falta para llegar a 100.','填入合适的数，使两个数的和为100。'))+'</p><section>'+rows.slice(page*22,page*22+22).map((r,j)=>{let x=parseInt(r);return '<article><small>'+(page*22+j+1)+'.</small><b>'+x+'</b> + <strong>'+(key?100-x:'')+'</strong> = 100</article>'}).join('')+'</section><footer>David Bleja · bleja972.github.io <span>'+(key*pages+page+1)+' / '+(2*pages)+'</span></footer>'
 d.body.append(sheet)
}
}