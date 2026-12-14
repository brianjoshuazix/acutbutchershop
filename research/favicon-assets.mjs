import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();
await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
for(const [file,size] of [['favicon-32.png',32],['apple-touch-icon.png',180]]){
  const result=await page.evaluate(async size=>{
    const logo=new Image();logo.src='/assets/logo.gif';await logo.decode();
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#f2efe7';ctx.fillRect(0,0,size,size);
    const scale=(size-2)/Math.max(logo.width,logo.height),w=logo.width*scale,h=logo.height*scale;
    ctx.drawImage(logo,(size-w)/2,(size-h)/2,w,h);
    return canvas.toDataURL('image/png').split(',')[1];
  },size);
  await fs.writeFile(`public/assets/${file}`,Buffer.from(result,'base64'));
}
await browser.close();
