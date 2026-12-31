// Rebuild crawlable pathways before the fiche-to-pathway reverse index is computed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {parcours,pathSlugs,internationalSlugs,pathGrades,pathLevels,pathRoute}=require('../assets/parcours-auto.js');
process.chdir(path.join(__dirname,'..'));
const check=process.argv.includes('--check'),site='https://bleja972.github.io';
const read=p=>fs.readFileSync(p,'utf8');
function save(p,value){
  if(fs.existsSync(p)&&read(p)===value)return;
  if(check)throw Error('Out of date: '+p);
  fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,value);
}
const topics={
 mental:['pool','Calcul mental','Mental maths','Cálculo mental','口算'],
 numeration:['maya','Numération','Number sense','Numeración','数与数位'],
 pose:['gear','Calcul posé','Written calculations','Cálculo escrito','竖式计算'],
 problemes:['castle','Problèmes','Word problems','Problemas','应用题'],
 mesures:['atelier','Grandeurs et mesures','Measurement','Magnitudes y medidas','量与测量'],
 geometrie:['moai','Géométrie','Geometry','Geometría','几何'],
 lines:['bay','Lignes graduées','Number lines','Rectas numéricas','数轴'],
 fractions:['choco','Partages, fractions et décimaux','Sharing, fractions and decimals','Repartos, fracciones y decimales','平均分、分数与小数'],
 tables:['wheel','Tables de multiplication','Times tables','Tablas de multiplicar','乘法表'],
 logique:['logic','Logique','Logic','Lógica','逻辑推理'],
 codage:['robot','Codage','Coding','Programación','编程'],
 conjugaison:['magic','Conjugaison'],grammaire:['guardian','Grammaire'],
 lecture:['library','Lecture'],ecriture:['writing','Production d’écrits'],
 vocabulaire:['pen','Vocabulaire'],orthographe:['desk','Orthographe']
};
const gradeNames=[pathGrades,['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6'],
 ['1.º','2.º','3.º','4.º','5.º','6.º'],['一年级','二年级','三年级','四年级','五年级','六年级']];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json=s=>JSON.stringify(s).replaceAll('<','\\u003c');
const special={
 fr:{'complements-a-10-cp':'Compléments à 10 · CP','additions-posees-ce1':'Additions posées · CE1','dominos-tables-multiplication':'Dominos des tables · CE1 et CE2'},
 en:{'bonds-10':'Number bonds to 10','column-arithmetic':'Column arithmetic','word-problems':'Year 2 word problems','mental-maths':'Mental maths'},
 es:{'bonds-10':'Complementos de 10',addition:'Sumas en columna',domino:'Dominó de las tablas','mental-maths':'Cálculo mental','number-lines':'Rectas numéricas'},
 zh:{'bonds-10':'凑十',addition:'竖式加法',domino:'乘法多米诺','mental-maths':'口算','number-lines':'数轴'}
};
const marker='<!-- paths:generated -->',start='<!-- paths:start -->',end='<!-- paths:end -->';
for(const [i,lang] of ['fr','en','es','zh'].entries()){
 const fr=i===0,home=fr?'/':'/'+lang+'/',prefix=home+(fr?'parcours/':'skills/');
 const catalogue=JSON.parse(read('assets/catalogue-v2/catalogue'+(fr?'':'-'+lang)+'.json'));
 const games=catalogue.filter(g=>fr||g.subject!=='Français');
 const title=['Parcours par compétence','Learning paths by skill','Itinerarios por habilidad','按技能练习'][i];
 const all=['Tous les jeux','All games','Todos los juegos','全部游戏'][i];
 const also=['À approfondir','More practice','Para practicar más','专项练习'][i];
 const other=['Autres compétences','Other skills','Otras habilidades','其他技能'][i];
 const grades=grade=>gradeNames[i][pathGrades.indexOf(grade)];
 const routes=[],seen=new Set(),cards=[];
 const url=r=>prefix+r+'/';
 for(const [key,[art,...names]] of Object.entries(topics)){
   if(!(key in (fr?pathSlugs:internationalSlugs)))continue;
   const name=names[i],buttons=[];
   for(const level of pathGrades){
     const slug=pathRoute(lang,key,level),data=parcours(games,lang,slug);
     if(!data.games.length)continue;
     const heading=name+' · '+grades(level);
     routes.push({slug,key,name,art,level,heading,data});
     buttons.push('<a href="'+url(slug)+'" aria-label="'+heading+'">'+grades(level)+'</a>');
     for(const g of data.games)if(g.group===key)seen.add(g.id+'|'+level);
   }
   if(buttons.length)cards.push('<article><img class="path-art" loading="lazy" decoding="async" alt="" src="/assets/cinema/posters/'+art+'.webp"><h3>'+name+'</h3><div>'+buttons.join('')+'</div></article>');
 }
 for(const g of games){
  assert(pathLevels(g,lang).length,g.id);
  for(const l of pathLevels(g,lang))assert(seen.has(g.id+'|'+l),'Missing '+lang+' '+g.id+' '+l);
  assert(g.ficheUrl&&fs.existsSync(g.ficheUrl.slice(1).replace(/\/$/,'')+'/index.html'),'Missing fiche '+g.id);
 }
 for(const [slug,heading] of Object.entries(special[lang])){
   if(routes.some(x=>x.slug===slug))continue;
   const data=parcours(games,lang,slug);
   assert(data.games.length,slug);routes.push({slug,heading,data});
 }
 const homeFile=home.slice(1)+'index.html';
 let src=read(homeFile);
 const links=Object.entries(special[lang]).filter(([slug])=>!routes.some(x=>x.slug===slug&&x.level)).map(([slug,t])=>'<a href="'+url(slug)+'">'+t+'</a>').join(' ');
 const section=start+'<section class="path-section" id="parcours" aria-labelledby="path-title"><div class="section-heading"><h2 id="path-title">'+title+'</h2></div><div class="routes">'+cards.join('\n')+'</div><div class="path-extra" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:18px 0"><strong>'+also+'</strong>'+links+'</div></section>'+end;
 if(src.includes(start)){
   assert(src.includes(end));src=src.slice(0,src.indexOf(start))+section+src.slice(src.indexOf(end)+end.length);
 }else if(lang==='en'){
   const at=src.indexOf('<section class="path-section" id="column-arithmetic-english"');assert(at>=0);
   src=src.slice(0,at)+section+'\n'+src.slice(at);
 }else{
   const at=src.indexOf('<section class="path-section" id="parcours"'),to=src.indexOf('</section>',at);
   assert(at>=0&&to>at);src=src.slice(0,at)+section+src.slice(to+10);
 }
 save(homeFile,src);
 for(const r of routes){
   const {slug,heading,data,level,key,art}=r;
   const file=url(slug).slice(1)+'index.html';
   const items=data.games.map((g,n)=>({'@type':'ListItem',position:n+1,name:g.title,url:new URL(g.url,site).href}));
   const more=routes.filter(x=>x!==r&&x.level&&x.key===key).map(x=>'<a href="'+url(x.slug)+'">'+grades(x.level)+'</a>');
   const related=routes.filter(x=>x!==r&&level&&x.level===level).map(x=>'<a href="'+url(x.slug)+'">'+x.name+'</a>');
   const nav='<!-- siblings:start --><nav class="path-switch"><a href="'+home+'#parcours">'+title+'</a>'+more.join('')+'</nav><!-- siblings:end -->';
   const bottom=related.length?'<h2>'+other+' · '+grades(level)+'</h2><nav>'+related.join('')+'</nav>':'';
   let html=fs.existsSync(file)?read(file):'';
   if(!html||html.includes(marker)){
     assert(key,'Missing original '+file);
     const description=data.count+' · '+heading;
     const schema={'@context':'https://schema.org','@type':'ItemList',name:heading,numberOfItems:items.length,itemListElement:items};
     html='<!doctype html>'+marker+'<html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+heading+' | '+title+'</title><meta name="description" content="'+description+'"><link rel="canonical" href="'+site+url(slug)+'"><link rel="stylesheet" href="/assets/cinema/skills.css"><style>body{--land:url(/assets/cinema/posters/'+art+'.webp)}</style><script type="application/ld+json">'+json(schema)+'</script><script defer data-route="'+slug+'" src="/assets/parcours-auto.js?v=2"></script><script async data-goatcounter="https://lesjeuxdemathsetdefrancais.goatcounter.com/count" src="https://gc.zgo.at/count.js"></script></head><body><main><nav><a href="'+home+'">'+['Accueil','Home','Inicio','首页'][i]+'</a><a href="'+home+'catalogue/?niveau='+level+'#catalogue">'+all+' · '+grades(level)+'</a></nav><header class="parcours-hero"><p class="parcours-kicker">'+data.count+'</p><h1>'+heading+'</h1></header>'+nav+'<div class="grid" data-path-grid>'+data.html[0]+'</div>'+bottom+'</main></body></html>';
   }else{
     let n=0;
     html=html.replace(/(<div [^>]*data-path-grid[^>]*>)[\s\S]*?<\/article>\s*<\/div>/g,(_,tag)=>tag+data.html[n++]+'</div>');
     assert.equal(n,data.html.length,file);
     html=html.replace(/<!-- siblings:start -->[\s\S]*?<!-- siblings:end -->/g,'')
      .replace(/(<header class="parcours-hero"[^>]*>[\s\S]*?<\/header>)/,m=>m+nav)
      .replace(/<p class="parcours-kicker">[^<]*<\/p>/,'<p class="parcours-kicker">'+data.count+'</p>')
      .replace(/(content=")\d+ jeux? HD/g,'$1'+data.count)
      .replace('/assets/parcours-auto.js?v=1','/assets/parcours-auto.js?v=2')
      .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,(_,raw)=>{
        const d=JSON.parse(raw),page=Array.isArray(d)?d[0]:d,list=page.mainEntity||page;
        assert.equal(list['@type'],'ItemList',file);
        if(page.description)page.description=page.description.replace(/^\d+ jeux? HD/,data.count);
        list.numberOfItems=items.length;list.itemListElement=items;
        return '<script type="application/ld+json">'+json(d)+'</script>';
      });
   }
   if(bottom&&!html.includes(marker)){
     html=html.replace(/<!-- related-paths:start -->[\s\S]*?<!-- related-paths:end -->/g,'')
       .replace('</main>',()=>'<!-- related-paths:start -->'+bottom+'<!-- related-paths:end --></main>');
   }
   assert.equal((html.match(/data-game="/g)||[]).length,items.length,file);
   assert(html.includes(nav),file);
   save(file,html);
 }
 console.log(lang,games.length,'games,',seen.size,'game/grade pairs,',routes.length,'paths');
}
