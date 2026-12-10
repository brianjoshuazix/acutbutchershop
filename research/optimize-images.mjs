// Generate delivery assets without changing the supplied originals.
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();
await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
const variants=[
  ['rustic-aged-ribeye-rosemary.png','hero-ribeye.webp',1810,.86],
  ['rustic-aged-ribeye-rosemary.png','hero-ribeye-960.webp',960,.84],
  ['gallery-13.jpg','cut-face.webp',1024,.86],
];
for(const [source,target,width,quality] of variants){
  const data=await page.evaluate(async({source,width,quality})=>{
    const img=new Image();img.src=`/assets/${source}`;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=Math.min(width,img.naturalWidth);canvas.height=Math.round(img.naturalHeight*canvas.width/img.naturalWidth);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',quality).split(',')[1];
  },{source,width,quality});
  const buffer=Buffer.from(data,'base64');await fs.writeFile(`public/assets/${target}`,buffer);console.log(`${target}: ${buffer.length} bytes`);
}
await browser.close();
