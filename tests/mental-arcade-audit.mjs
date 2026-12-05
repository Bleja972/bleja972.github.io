import { chromium, webkit, devices } from 'playwright';
import fs from 'node:fs/promises';
const base='https://bleja972.github.io';
const lang=['fr','en','es','zh'];
const browser=await chromium.launch({headless:true});
const safari=await webkit.launch({headless:true});
async function waitGameFrame(page){
 await page.locator('#game-container iframe').first().waitFor({state:'attached',timeout:15000});
 const deadline=Date.now()+15000;
 while(Date.now()<deadline){
  const element=await page.locator('#game-container iframe').first().elementHandle().catch(()=>null);
  const frame=element?await element.contentFrame().catch(()=>null):null;
  if(frame&&frame.url().startsWith(base)){
   await frame.waitForLoadState('domcontentloaded',{timeout:10000});
   return frame;
  }
  await page.waitForTimeout(100);
 }
 throw Error('Cadre du jeu non chargé');
}
const results=[];
for(const l of lang){
 const file='assets/catalogue-v2/catalogue'+(l==='fr'?'':'-'+l)+'.json';
 const games=JSON.parse(await fs.readFile(file,'utf8')).filter(g=>g.group==='mental');
 for(const device of ['desktop','mobile','landscape','ipad-portrait','ipad-landscape']){
  const ipad=device.startsWith('ipad-');
  const context=await (ipad?safari:browser).newContext(ipad?{...devices['iPad (gen 7)'],viewport:device==='ipad-landscape'?{width:1080,height:810}:{width:810,height:1080},reducedMotion:'reduce'}:device==='desktop'?{viewport:{width:1366,height:768}}:{viewport:device==='landscape'?{width:844,height:390}:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  let cursor=0;
  await Promise.all(Array.from({length:ipad?1:4},async()=>{
   const page=await context.newPage();
   while(cursor<games.length){
    const g=games[cursor++], errors=[],bad=[];
    const onError=e=>errors.push(String(e.message||e));
    const onResponse=r=>{if(r.status()>=400&&r.url().startsWith(base)&&r.request().resourceType()==='document')bad.push(r.status()+' '+r.url())};
    page.on('pageerror',onError);page.on('response',onResponse);
    const row={language:l,device,engine:ipad?'webkit':'chromium',id:g.id,title:g.title,url:base+'/jouer/?lang='+l+'&jeu='+encodeURIComponent(g.id),errors,bad};
    try{
     const response=await page.goto(row.url,{waitUntil:'domcontentloaded',timeout:30000});
     row.http=response?.status();await page.waitForTimeout(1200);
     const frame=await waitGameFrame(page).catch(()=>page.mainFrame());
     row.gameUrl=frame.url();row.loaded=frame!==page.mainFrame();
     if(!row.loaded){row.playerMessage=await page.locator('#missing').textContent({timeout:1000}).catch(()=>null);}
     row.initial=await frame.evaluate(()=>({title:document.title,arcade:!!document.getElementById('mental-arcade-shared'),overflow:document.documentElement.scrollWidth>innerWidth+5,pads:document.querySelectorAll('bleja-number-pad,#keypad,#mobileKeypad,.numeric-pad,.keypad,.numpad,[data-keypad]').length}));
     // Select only explicit start/level controls, never submit a score or change settings.
     const fields='input[inputmode="numeric"],input[inputmode="none"],input[type="number"],input[data-answer],input[data-keypad-number],input#answer';
     const keys='bleja-number-pad button, #keypad button, #mobileKeypad button,.numeric-pad button,.keypad button,.numpad button,.number-pad button,.numeric-keyboard button,.keys button,[data-digit],[data-num]';
     const findField=()=>frame.locator(fields).filter({visible:true}).and(frame.locator('input:not(:disabled):not([readonly])')).first();
     const findKey=()=>frame.locator(keys).filter({hasText:/^1$/}).filter({visible:true}).first();
     const clickSafe=async loc=>{if(!await loc.count()||!await loc.isEnabled())return false;try{if(ipad)await loc.tap({timeout:3500});else await loc.click({timeout:3500});return true}catch{return false}};
     const enablePad=async()=>{if(await findKey().count())return;await clickSafe(frame.locator('#keypadToggle,[aria-controls="keypad"][aria-expanded="false"],[data-toggle-keypad]').filter({visible:true}).first())};
     row.startActions=[];
     for(let step=0;step<3;step++){
      await enablePad();
      const f=findField(),k=findKey();
      if(await f.count()&&(!await k.count()||await k.isEnabled())){
       try{if(ipad){await f.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));break;}await f.scrollIntoViewIfNeeded({timeout:2000});await f.click({trial:true,timeout:1500});break}catch{}
      }
      const controls=[
        '#level2,[data-level="2"],[data-mode="mental"]',
        '[data-start],[data-play],#startBtn,#startButton,#startGame,#btnStart,#start,#startCover button',
        'button'
      ];
      let started=false;
      for(const selector of controls){
       let options=frame.locator(selector).filter({visible:true});
       if(selector==='button')options=options.filter({hasText:/^(?:▶\s*)?(?:jouer|commencer|démarrer|lancer la partie|start(?: game)?|play(?: now)?|begin|empezar|comenzar|jugar|开始(?:游戏)?|进入游戏|niveau\s*[1-4]|level\s*[1-4]|nivel\s*[1-4]|第[一二三四1-4]关)(?:\s|$)/i});
       const first=options.first();
       if(await first.count()){
        const label=(await first.innerText().catch(()=>selector)).trim().slice(0,120);
        if(await clickSafe(first)){row.startActions.push(label);started=true;await page.waitForTimeout(250);break}
       }
      }
      if(!started)break;
     }
     await enablePad();
     const field=findField();
     if(await field.count()){
      let focused=false;
      try{if(ipad){await field.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));await field.tap({timeout:5000});}else{await field.scrollIntoViewIfNeeded({timeout:3500});await field.click({timeout:3500});}focused=true}catch(e){row.interactionBlocked=String(e.message).split('\n')[0];row.interactionDetails=String(e.message).slice(0,1600);row.hitTest=await field.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},viewport:{w:innerWidth,h:innerHeight},hit:hit?hit.tagName+'#'+hit.id+'.'+String(hit.className).slice(0,120):null}}).catch(()=>null);}
      if(focused){
       await enablePad();
       const key=findKey();
       row.keypadVisible=await key.count()>0;
       if(row.keypadVisible){
        if(!await key.isEnabled())row.interactionBlocked='Visible keypad disabled by game rules';
        else{
         const before=await field.inputValue();
         const score=frame.locator('#score');
         const scoreBefore=await score.count()?await score.textContent():null;
         await field.evaluate(el=>{
          window.__auditInput=null;
          const record=e=>{if(e.target===el){window.__auditInput=el.value;document.removeEventListener('input',record,true)}};
          document.addEventListener('input',record,true);
         });
         if(await clickSafe(key)){
          const after=await field.inputValue().catch(()=>null);
          const inputEvent=await frame.evaluate(()=>window.__auditInput??null);
          const scoreAfter=await score.count()?await score.textContent():null;
          const changed=after!==null&&after!==before;
          const emitted=inputEvent!==null&&inputEvent!==before&&inputEvent.endsWith('1');
          row.digitChanged=changed||emitted;
          row.saisie={before,after,inputEvent,scoreBefore,scoreAfter};
          if(emitted&&!changed&&scoreBefore!==null&&scoreAfter!==scoreBefore)row.autoAccepted=true;
         }else row.interactionBlocked='Digit button could not be clicked';
        }
       }
      }else row.keypadVisible=null;
      row.validation='not tested: no known answer';
     }else{row.keypadVisible=null;row.validation='not tested: no accessible numeric field after start attempts';}
     row.overflow=await frame.evaluate(()=>document.documentElement.scrollWidth>innerWidth+5);
    }catch(e){row.failure=String(e.message||e)}
    finally{page.off('pageerror',onError);page.off('response',onResponse);results.push(row);console.log(JSON.stringify(row));}
   }
   await page.close();
  }));
  await context.close();
 }
}

 // Diagnostic WebKit isolé : chaque page est au premier plan et comparée à son URL directe.
 const diagnostic=[];
 for(const device of ['ipad-portrait','ipad-landscape']){
  const context=await safari.newContext({...devices['iPad (gen 7)'],viewport:device==='ipad-landscape'?{width:1080,height:810}:{width:810,height:1080},reducedMotion:'reduce'});
  const page=await context.newPage();
  for(const [id,path] of [['mission-calcul-ce2-periode-1','/jeux/mission-calcul-ce2-periode-1/'],['jeu-47','/jeux/chronomaths-ce1-arcade/'],['jeu-62','/jeux/course-calculs-arcade/']]){
   for(const mode of ['embedded','direct']){
    const row={device,id,mode,errors:[]};
    const err=e=>row.errors.push(String(e.message||e));page.on('pageerror',err);
    try{
     await page.bringToFront();
     await page.goto(base+(mode==='embedded'?'/jouer/?lang=fr&jeu='+id:path),{waitUntil:'domcontentloaded',timeout:30000});
     const f=mode==='embedded'?await waitGameFrame(page):page.mainFrame();
     if(!f)throw Error('Cadre absent');
     await f.waitForLoadState('domcontentloaded');
     await page.waitForTimeout(600);
     if(id==='jeu-62')await f.locator('#startBtn').tap({timeout:5000});
     const field=f.locator('input[inputmode="numeric"],input[inputmode="none"],input#answer').filter({visible:true}).and(f.locator('input:not(:disabled):not([readonly])')).first();
     await field.waitFor({state:'visible',timeout:5000});
     await field.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
     const hit=await field.evaluate(el=>{let b=el.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el});
     row.hit=hit;
     await field.tap({timeout:6000});row.tap=true;
     const key=f.locator('bleja-number-pad button,#keys button,.keys button,#keypad button,.numeric-pad button').filter({hasText:/^1$/}).filter({visible:true}).first();
     await key.waitFor({state:'visible',timeout:5000});
     const before=await field.inputValue();
     await field.evaluate(el=>{window.__auditDigit=null;el.addEventListener('input',()=>window.__auditDigit=el.value,{once:true})});
     await key.tap({timeout:6000});
     row.digit=(await field.inputValue())!==before||(await f.evaluate(()=>window.__auditDigit))!==null;
    }catch(e){row.failure=String(e.message).slice(0,2000)}
    finally{page.off('pageerror',err);diagnostic.push(row);console.log('IPAD_DIAGNOSTIC '+JSON.stringify(row));}
   }
  }
  await context.close();
 }
 await fs.mkdir('test-results',{recursive:true});
 await fs.writeFile('test-results/ipad-diagnostic.json',JSON.stringify(diagnostic,null,2));

await browser.close();
await safari.close();
await fs.mkdir('test-results',{recursive:true});
await fs.writeFile('test-results/mental-arcade.json',JSON.stringify(results,null,2));
const testedGames=new Set(results.map(r=>r.language+'/'+r.id));
const issues=results.filter(r=>r.failure||r.http>=400||!r.loaded||r.errors.length||r.bad.length||r.overflow||r.keypadVisible===false||r.digitChanged===false||r.interactionBlocked);
const summary=['# Audit calcul mental','',testedGames.size+' entrées distinctes du catalogue',results.length+' visites (ordinateur, mobile portrait et paysage, iPad portrait et paysage (WebKit simulé))',issues.length+' visites avec anomalie potentielle','',...issues.map(r=>'- '+r.language+' / '+r.device+' / '+r.id+': '+JSON.stringify({failure:r.failure,http:r.http,loaded:r.loaded,errors:r.errors,bad:r.bad,overflow:r.overflow,keypadVisible:r.keypadVisible,digitChanged:r.digitChanged,interactionBlocked:r.interactionBlocked,interactionDetails:r.interactionDetails,hitTest:r.hitTest,startActions:r.startActions})), '', 'Les menus sans champ de réponse après les tentatives de démarrage restent non testés. Les contrôles bloqués sont signalés séparément. La validation mathématique générale n’est pas testée automatiquement ; les réponses immédiatement acceptées sont distinguées lorsque le score change.'];
await fs.writeFile('test-results/summary.md',summary.join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,summary.join('\n'));
