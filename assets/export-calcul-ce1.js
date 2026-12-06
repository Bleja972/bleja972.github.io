/* Export des séries de calcul mental CE1, sans réponses. */
(()=>{"use strict";
window.exportCalculCE1=function(title,items,options={}){
 const locale=(options.lang||document.documentElement.lang||"fr").toLowerCase().split("-")[0];
 const labels={
 fr:["Commence une série avant de l’exporter.","Autorise les fenêtres contextuelles pour exporter la fiche.","CE1","Imprimer / Enregistrer en PDF","MATHÉMATIQUES • CE1 • CALCUL MENTAL","Prénom : __________________    Date : ______________","Calcule et complète les réponses.","Calcul mental CE1"],
 en:["Start a set before exporting.","Allow pop-ups to export the worksheet.","Year 3","Print / Save as PDF","MATHEMATICS • YEAR 3 • MENTAL MATHS","Name: __________________    Date: ______________","Calculate and fill in the answers.","Year 3 mental maths"],
 es:["Inicia una serie antes de exportarla.","Permite las ventanas emergentes para exportar la ficha.","2.º de Primaria","Imprimir / Guardar como PDF","MATEMÁTICAS • 2.º DE PRIMARIA • CÁLCULO MENTAL","Nombre: __________________    Fecha: ______________","Calcula y completa las respuestas.","Cálculo mental de 2.º de Primaria"],
 zh:["请先开始一组练习，再导出。","请允许弹出窗口以导出练习。","二年级","打印 / 保存为 PDF","数学 • 二年级 • 心算","姓名：__________________    日期：______________","请计算并填写答案。","二年级心算"]
 };
 const t=(labels[locale]||labels.fr).slice();
 if(options.grade===3||options.grade===4){const levels=options.grade===3?{fr:'CE2',en:'Year 4',es:'3.º de Primaria',zh:'三年级'}:{fr:'CM1',en:'Grade 4',es:'4.º de Primaria',zh:'四年级'};const g=levels[locale]||levels.fr;for(const i of [4,7]){t[i]=t[i].split(t[2]).join(g).split(t[2].toUpperCase()).join(g.toUpperCase());}t[2]=g;}

 const perPage=options.chain?5:options.compact?20:16;
 const rows=items.map(x=>typeof x==="string"?x:x.text).filter(x=>typeof x==="string"&&x.includes("_"));
 if(!rows.length){alert(t[0]);return;}
 const w=window.open("","_blank");if(!w){alert(t[1]);return;}
 const d=w.document;d.documentElement.lang=locale;d.title=title+" – "+t[2];
 const st=d.createElement("style");st.textContent="@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111;background:white;margin:0}h1{font-size:25pt;margin:5mm 0 2mm}header{border-bottom:2px solid #222;padding-bottom:5mm}.meta{display:flex;justify-content:space-between;font-size:13pt;margin:7mm 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4mm 7mm}.q{border-bottom:1px solid #bbb;min-height:19mm;display:flex;align-items:center;gap:3mm;break-inside:avoid;font-size:25pt;font-variant-numeric:tabular-nums}.n{font-size:10pt;color:#555;align-self:flex-start;margin-top:3mm}.blank{display:inline-block;border-bottom:1.5px solid #111;min-width:17mm;height:9mm;vertical-align:baseline}.formula{font-size:clamp(18pt,3vw,25pt)}footer{margin-top:7mm;font-size:10pt;border-top:1px solid #bbb;padding-top:3mm}.sheet{break-after:page}.sheet:last-child{break-after:auto}@media print{.tools{display:none}.formula{font-size:24pt}}@media screen{body{max-width:210mm;margin:15px auto;padding:10mm}.tools{margin-bottom:8mm}}";d.head.append(st);
 const button=d.createElement("button");button.className="tools";button.textContent=t[3];button.onclick=()=>w.print();d.body.append(button);
 for(let start=0;start<rows.length;start+=perPage){const sheet=d.createElement("section");sheet.className="sheet";const h=d.createElement("header");const label=d.createElement("small");label.textContent=t[4];const heading=d.createElement("h1");heading.textContent=title;h.append(label,heading);sheet.append(h);const meta=d.createElement("div");meta.className="meta";meta.textContent=t[5];sheet.append(meta);const p=d.createElement("p");p.textContent=t[6];sheet.append(p);const grid=d.createElement("div");grid.className="grid";if(options.chain){grid.style.gridTemplateColumns="1fr";grid.style.gap="7mm";}rows.slice(start,start+perPage).forEach((q,i)=>{const el=d.createElement("div");el.className="q";if(options.compact)el.style.minHeight='15mm';const f=d.createElement("span");f.className="formula";if(options.chain){f.style.fontSize="19pt";el.style.minHeight="27mm";}q.split(/(_+)/).forEach(part=>{if(/^_+$/.test(part)){const b=d.createElement("span");b.className="blank";if(options.chain){b.style.minWidth="12mm";b.style.height="7mm";}f.append(b)}else f.append(d.createTextNode(part))});el.append(f);grid.append(el)});sheet.append(grid);const footer=d.createElement("footer");footer.textContent=t[7]+" — bleja972.github.io   •   "+(Math.floor(start/perPage)+1)+" / "+Math.ceil(rows.length/perPage);sheet.append(footer);d.body.append(sheet)}
 w.focus();
};
})();
/* Shared mental maths home navigation. */
(function(){if(document.querySelector('script[data-mental-home-loader]'))return;var s=document.createElement('script');s.src='/assets/mental-home.js?v=20261206';s.setAttribute('data-mental-home-loader','');document.head.appendChild(s);})();
