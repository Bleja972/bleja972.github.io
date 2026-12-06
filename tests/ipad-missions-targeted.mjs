import {webkit,devices} from 'playwright';
import fs from 'node:fs/promises';
await fs.mkdir('test-results',{recursive:true});
const base='https://bleja972.github.io',browser=await webkit.launch(),rows=[];
const fields='input[inputmode="none"],input[inputmode="numeric"],input#answer';
const keys='#keypad button,bleja-number-pad button,.numeric-pad button,.keys button,[data-digit],[data-num]';
for(const lang of ['fr','en','es','zh']){
 const catalog=JSON.parse(await fs.readFile('assets/catalogue-v2/catalogue'+(lang==='fr'?'':'-'+lang)+'.json','utf8'));
 for(const g of catalog.filter(g=>g.group==='mental'&&/^(?:en-)?mission-(?:ajouter-9-19-29|enlever-9-19-29-ce1|calcul-cm1-livret-1)$/.test(g.id))){
 for(const orientation of ['portrait','landscape'])for(const mode of ['direct','embedded']){
 const context=await browser.newContext({...devices['iPad (gen 7)'],viewport:orientation==='portrait'?{width:810,height:1080}:{width:1080,height:810},reducedMotion:'reduce'});
 const page=await context.newPage(),row={lang,id:g.id,orientation,mode,errors:[],httpErrors:[]};
 page.on('pageerror',e=>row.errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&['document','stylesheet','script'].includes(r.request().resourceType()))row.httpErrors.push(r.status()+' '+r.url())});
 try{
 await page.goto(base+(mode==='direct'?g.url:'/jouer/?lang='+lang+'&jeu='+encodeURIComponent(g.id)),{waitUntil:'domcontentloaded',timeout:30000});
 let frame=page.mainFrame();
 if(mode==='embedded'){
 const handle=await page.locator('#game-container iframe').first().elementHandle({timeout:15000});
 for(let i=0;i<100;i++){const f=await handle.contentFrame();if(f&&f.url().startsWith(base)){frame=f;break}await page.waitForTimeout(100)}
 if(frame===page.mainFrame())throw Error('Missing game frame');
 }
 await frame.waitForLoadState('domcontentloaded');
 await page.bringToFront();
 await page.waitForTimeout(1000);
 const field=frame.locator(fields).filter({visible:true}).and(frame.locator('input:not(:disabled):not([readonly])')).first();
 const key=frame.locator(keys).filter({hasText:/^1$/}).filter({visible:true}).first();
 const hit=async loc=>loc.evaluate(el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {rect:[r.x,r.y,r.width,r.height],hit:h?.tagName+'#'+h?.id,own:el===h||el.contains(h),viewport:[innerWidth,innerHeight]}});
 await field.waitFor({state:'visible',timeout:10000});
 await field.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
 row.fieldHit=await hit(field);
 await field.tap({timeout:10000});row.fieldTap=true;
 await key.waitFor({state:'visible',timeout:10000});
 await key.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
 row.keyHit=await hit(key);
 const before=await field.inputValue();
 await field.evaluate(el=>{window.__auditDigit=null;el.addEventListener('input',()=>window.__auditDigit=el.value,{once:true})});
 await key.tap({timeout:10000});row.keyTap=true;
 const after=await field.inputValue(),event=await frame.evaluate(()=>window.__auditDigit);
 row.digit=after!==before||(event!==null&&event!==before);
 row.before=before;row.after=after;row.event=event;
 row.material=await frame.evaluate(()=>[...document.querySelectorAll('.pieces .block1,.pieces .block10,.pieces .hundred-ten')].map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height}}));
 }catch(e){row.failure=String(e.message).slice(0,2000);await page.screenshot({path:'test-results/ipad-'+lang+'-'+g.id+'-'+orientation+'-'+mode+'.png',fullPage:true,timeout:5000}).catch(()=>{})}
 finally{rows.push(row);console.log('TARGET '+JSON.stringify(row));await context.close()}
 }
 }
}
await browser.close();
await fs.writeFile('test-results/ipad-targeted.json',JSON.stringify(rows,null,2));
const failed=rows.filter(r=>r.failure||!r.digit||r.errors.length||r.httpErrors.length||r.material?.some(m=>m.w===0||m.h===0));
console.log('SUMMARY '+JSON.stringify({total:rows.length,failed:failed.length}));
if(failed.length)process.exitCode=1;
