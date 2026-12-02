// Capture real English gameplay, never overwrite existing thumbnails.
const {chromium}=require('playwright');
const sharp=require('sharp');
const fs=require('node:fs/promises');
const games=[
  [
    "halloween-complements-100",
    "#start",
    "#play:not([hidden]) #answers button"
  ],
  [
    "halloween-complements-1000",
    "#start",
    "#play:not([hidden]) #answers button"
  ],
  [
    "sorciere-complements-100",
    "#start",
    "#play:not([hidden]) #answers button"
  ],
  [
    "sorciere-complements-1000",
    "#start",
    "#play:not([hidden]) #answers button"
  ],
  [
    "near-doubles",
    "#start",
    "#game:not([hidden]) #questions input"
  ],
  [
    "the-calculation-race",
    "#startBtn",
    "#answer"
  ],
  [
    "ce1-chronomaths-20-challenges",
    null,
    "#questions input"
  ],
  [
    "chronomaths-enchantes-ce1",
    "#start",
    "#game:not([hidden]) #answer"
  ]
];
(async()=>{const browser=await chromium.launch({headless:true});const report=[];await fs.mkdir('english-gameplay-preview',{recursive:true});try{for(const [slug,start,active] of games){const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,locale:'en-GB'});try{const response=await page.goto((process.env.CAPTURE_BASE||'https://bleja972.github.io')+'/en/games/'+slug+'/',{waitUntil:'domcontentloaded',timeout:30000});if(!response?.ok())throw Error('HTTP '+response?.status());await page.evaluate(()=>document.fonts.ready);if(start)await page.locator(start).first().click({timeout:8000});await page.locator(active).first().waitFor({state:'visible',timeout:8000});await page.waitForTimeout(900);const dock=page.locator('#bleja-pdf-dock');if(await dock.count() && /PDF à imprimer|Exercices du jeu/.test(await dock.innerText()))throw Error('Untranslated PDF dock');const png=await page.screenshot({animations:'disabled'});const stats=await sharp(png).stats();if(stats.channels.slice(0,3).every(c=>c.stdev<8))throw Error('Nearly uniform screenshot');const file='english-gameplay-preview/'+slug+'-english-gameplay.webp';await sharp(png).webp({quality:88}).toFile(file);report.push({slug,status:'captured',file});}catch(e){report.push({slug,status:'failed',error:String(e)});}finally{await page.close();}}}finally{await browser.close();await fs.writeFile('english-gameplay-preview/report.json',JSON.stringify(report,null,2));}if(report.some(x=>x.status==='failed'))process.exitCode=1;})();
