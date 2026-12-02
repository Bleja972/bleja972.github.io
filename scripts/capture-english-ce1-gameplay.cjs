// Capture real English gameplay, never overwrite existing thumbnails.
const {chromium}=require('playwright');
const sharp=require('sharp');
const fs=require('node:fs/promises');
const games=[
['complements1_a_10','#start','#play:not(.hidden) .equation'],
['complements_a_100','#start','#play:not(.hidden) .equation'],
['complements_a_1000','#start','#play:not(.hidden) .equation'],
['divisions-galactiques','[data-start="0"]','.dock:not([hidden]) input'],
['maths-lab','[data-start="0"]','.dock:not([hidden]) input'],
['vallee-des-moities','[data-start="0"]','.dock:not([hidden]) input'],
['temple-des-doubles','[data-start="0"]','.dock:not([hidden]) input'],
['number-fish',null,'#fishGrid input'],
['mission-multiplication',null,'#answer'],
];
(async()=>{const browser=await chromium.launch({headless:true});const report=[];await fs.mkdir('english-gameplay-preview',{recursive:true});try{for(const [slug,start,active] of games){const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,locale:'en-GB'});try{const response=await page.goto((process.env.CAPTURE_BASE||'https://bleja972.github.io')+'/en/games/'+slug+'/',{waitUntil:'domcontentloaded',timeout:30000});if(!response?.ok())throw Error('HTTP '+response?.status());await page.evaluate(()=>document.fonts.ready);if(start)await page.locator(start).first().click({timeout:8000});await page.locator(active).first().waitFor({state:'visible',timeout:8000});await page.waitForTimeout(350);const png=await page.screenshot({animations:'disabled'});const stats=await sharp(png).stats();if(stats.channels.slice(0,3).every(c=>c.stdev<8))throw Error('Nearly uniform screenshot');const file='english-gameplay-preview/'+slug+'-english-gameplay.webp';await sharp(png).webp({quality:88}).toFile(file);report.push({slug,status:'captured',file});}catch(e){report.push({slug,status:'failed',error:String(e)});}finally{await page.close();}}}finally{await browser.close();await fs.writeFile('english-gameplay-preview/report.json',JSON.stringify(report,null,2));}if(report.some(x=>x.status==='failed'))process.exitCode=1;})();
