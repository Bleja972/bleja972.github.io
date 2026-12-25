window.exportCalculCE1=function(title,items){
 const lang=document.documentElement.lang,i=['fr','en','es','zh'].indexOf(lang),t=(...a)=>a[i]
 const print=t('Imprimer / Enregistrer en PDF','Print / Save as PDF','Imprimir / Guardar en PDF','打印 / 保存为 PDF')
 const grade=t('Calcul mental · CE1','Mental maths · Year 3','Cálculo mental · 2.º de primaria','心算 · 二年级')
 const key=t('Corrigé','Answer key','Soluciones','参考答案')
 const name=t('Prénom','Name','Nombre','姓名')+' ___________________　'+t('Date','Date','Fecha','日期')+' __________'
 const hint=t('Double le plus petit nombre et ajoute 1.','Double the smaller number and add 1.','Calcula el doble del número menor y suma 1.','先求较小数的两倍，再加1。')
 const w=window.open('','_blank')
 if(!w){alert(t('Autorise les fenêtres contextuelles pour imprimer.','Allow pop-ups to print.','Permite las ventanas emergentes para imprimir.','请允许弹出窗口以打印。'));return}
 const d=w.document;d.title=title+' · '+grade;d.documentElement.lang=lang
 const style=d.createElement('style');style.textContent=`
 @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0 auto;font:11pt Arial,sans-serif;color:#111;max-width:210mm}
 main{width:210mm;height:296mm;padding:14mm 17mm;break-after:page}main:last-child{break-after:auto}
 header,footer{display:flex;justify-content:space-between;border-bottom:1px solid;padding:2mm 0}
 h1{font-size:23pt;margin:6mm 0 2mm}p{margin:0 0 6mm}section{margin:5mm 0}
 h2{font-size:13pt;margin:0 0 1mm;padding:0 0 1.5mm;border-bottom:1.5px solid}
 .formula{display:grid;grid-template-columns:9mm 42mm 8mm 74mm 8mm auto;height:11mm;align-items:center;text-align:center;border-bottom:1px solid #ddd;font-size:16pt;font-variant-numeric:tabular-nums}
 small{font-size:9pt;color:#666;text-align:left}b{color:#145490}em{color:#a44910;font-style:normal}u{text-decoration:none;display:inline-block;width:11mm;border-bottom:1px solid;height:6mm}strong{color:#125b40}
 footer{border:0;border-top:1px solid;font-size:9pt;margin-top:8mm}button{padding:10px 24px;margin:12px auto;display:block;font-size:16px}
 @media print{button{display:none}}@media screen{body{background:#eee}main{background:white;margin-bottom:12px}}`;d.head.append(style)
 const button=d.createElement('button');button.textContent=print;button.onclick=()=>w.print();d.body.append(button)
 for(let k=0;k<2;k++){
 const page=d.createElement('main')
 page.innerHTML='<header><b>'+grade+'</b><span>'+(k?key:name)+'</span></header><h1>'+title+'</h1><p>'+hint+'</p>'
 for(let group=0;group<3;group++){
 const el=d.createElement('section')
 el.innerHTML='<h2>'+t('Série ','Set ','Serie ','第 ')+(group+1)+(lang==='zh'?' 组':'')+'</h2>'
 items.slice(group*5,group*5+5).forEach(({a,b},j)=>{
 const n=Math.min(a,b),v=k?n:'<u></u>'
 el.innerHTML+='<div class="formula"><small>'+(group*5+j+1)+'</small><span>'+a+' + '+b+'</span><span>=</span><span><b>'+v+' + '+v+'</b> <em>+ 1</em></span><span>=</span><strong>'+(k?a+b:'<u></u>')+'</strong></div>'
 });page.append(el)}
 page.innerHTML+='<footer>David Bleja　·　bleja972.github.io <span>'+(k+1)+' / 2</span></footer>';d.body.append(page)}
 w.focus()
}
