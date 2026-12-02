const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs/promises');
const games = [
['divisions-galactiques','[data-start="0"]','.orb'],
['vallee-des-moities','[data-start="0"]','.orb'],
['complements-a-10-le-defi-de-laraignee','#start','#answers button'],
['complements-a-100-le-defi-de-laraignee','#start','#answers button'],
['complements-a-1-000-le-defi-de-laraignee','#start','#answers button'],
['chronomaths-enchantes-ce1','#start','#bubble'],
['les-poissons-des-nombres',null,'#fishGrid input'],
['soustraire-un-nombre-a-10','[data-skill="7"]','#calcGrid input']
];
(async()=> {
await fs.mkdir('capture-preview',{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
for(const [slug,start,ready] of games){
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1,locale:'es-ES'});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
try{
await page.route('https://bleja972.github.io/**',async route=>{
  try {
    const url=route.request().url().replace('https://bleja972.github.io','http://127.0.0.1:8765');
    const response=await page.request.get(url);
    await route.fulfill({response});
  } catch(e) { await route.abort(); }
});
await page.goto('http://127.0.0.1:8765/es/games/'+slug+'/',{waitUntil:'domcontentloaded'});
if(start)await page.locator(start).first().click({timeout:15000});
await page.locator(ready).first().waitFor({state:'visible',timeout:15000});
await page.evaluate(()=>document.fonts.ready);
await page.waitForTimeout(500);
if(errors.length)throw Error(errors.join('; '));
const crop=slug==='chronomaths-enchantes-ce1'?'.shell':slug==='soustraire-un-nombre-a-10'?'#gamePage':null;
const png=crop?await page.locator(crop).screenshot():await page.screenshot({fullPage:true});
await sharp(png).webp({quality:88}).toFile('capture-preview/'+slug+'.webp');
report.push({slug,status:'captured'});
}catch(e){report.push({slug,status:'failed',error:String(e),errors});}
finally{await page.close();}
}
await browser.close();
await fs.writeFile('capture-preview/report.json',JSON.stringify(report,null,2));
console.log(report);
if(report.some(x=>x.status==='failed'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
