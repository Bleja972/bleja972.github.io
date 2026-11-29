import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const base='https://bleja972.github.io';
const lang=['fr','en','es','zh'];
const browser=await chromium.launch({headless:true});
const results=[];
for(const l of lang){
 const file='assets/catalogue-v2/catalogue'+(l==='fr'?'':'-'+l)+'.json';
 const games=JSON.parse(await fs.readFile(file,'utf8')).filter(g=>g.group==='mental');
 for(const device of ['desktop','mobile']){
  const context=await browser.newContext(device==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1366,height:768}});
  let cursor=0;
  await Promise.all(Array.from({length:4},async()=>{
   const page=await context.newPage();
   while(cursor<games.length){
    const g=games[cursor++], errors=[],bad=[];
    const onError=e=>errors.push(String(e.message||e));
    const onResponse=r=>{if(r.status()>=400&&r.url().startsWith(base)&&r.request().resourceType()==='document')bad.push(r.status()+' '+r.url())};
    page.on('pageerror',onError);page.on('response',onResponse);
    const row={language:l,device,id:g.id,title:g.title,url:base+'/jouer/?lang='+l+'&jeu='+encodeURIComponent(g.id),errors,bad};
    try{
     const response=await page.goto(row.url,{waitUntil:'domcontentloaded',timeout:30000});
     row.http=response?.status();await page.waitForTimeout(1200);
     const frame=page.frames().find(f=>f!==page.mainFrame()&&f.url().startsWith(base))||page.mainFrame();
     row.gameUrl=frame.url();row.loaded=frame!==page.mainFrame();
     if(!row.loaded){row.playerMessage=await page.locator('#missing').textContent({timeout:1000}).catch(()=>null);}
     row.initial=await frame.evaluate(()=>({title:document.title,arcade:!!document.getElementById('mental-arcade-shared'),overflow:document.documentElement.scrollWidth>innerWidth+5,pads:document.querySelectorAll('bleja-number-pad,#keypad,#mobileKeypad,.numeric-pad,.keypad,.numpad,[data-keypad]').length}));
     // Only operate on an already visible, explicitly numeric answer field.
     const field=frame.locator('input[inputmode="numeric"],input[inputmode="none"],input[type="number"],input[data-answer],input[data-keypad-number]').filter({visible:true}).first();
     if(await field.count()){
      await field.click({timeout:2000});
      const key=frame.locator('bleja-number-pad button, #keypad button, #mobileKeypad button,.numeric-pad button,.keypad button,.numpad button').filter({hasText:/^1$/}).filter({visible:true}).first();
      row.keypadVisible=await key.count()>0;
      if(row.keypadVisible){const before=await field.inputValue();await key.click({timeout:2000});row.digitChanged=(await field.inputValue().catch(()=>before))!==before;}
      row.validation='not tested: no known answer';
     }else{row.keypadVisible=null;row.validation='not tested: answer not visible on initial screen';}
     row.overflow=await frame.evaluate(()=>document.documentElement.scrollWidth>innerWidth+5);
    }catch(e){row.failure=String(e.message||e)}
    finally{page.off('pageerror',onError);page.off('response',onResponse);results.push(row);console.log(JSON.stringify(row));}
   }
   await page.close();
  }));
  await context.close();
 }
}
await browser.close();
await fs.mkdir('test-results',{recursive:true});
await fs.writeFile('test-results/mental-arcade.json',JSON.stringify(results,null,2));
const issues=results.filter(r=>r.failure||r.http>=400||!r.loaded||r.errors.length||r.bad.length||r.overflow||r.keypadVisible===false||r.digitChanged===false);
const summary=['# Audit calcul mental','',results.length+' visites (ordinateur et mobile)',issues.length+' visites avec anomalie potentielle','',...issues.map(r=>'- '+r.language+' / '+r.device+' / '+r.id+': '+JSON.stringify({failure:r.failure,http:r.http,loaded:r.loaded,errors:r.errors,bad:r.bad,overflow:r.overflow,keypadVisible:r.keypadVisible,digitChanged:r.digitChanged})), '', 'Les menus initiaux sans champ de réponse ne constituent pas un échec. La validation mathématique n’est pas testée automatiquement.'];
await fs.writeFile('test-results/summary.md',summary.join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,summary.join('\n'));
