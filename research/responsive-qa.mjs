import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
const results=[];
for(const width of [320,375,390,650,768,1000,1024,1280,1440,1920]){
 await page.setViewportSize({width,height:900});
 await page.waitForTimeout(100);
 results.push(await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,headerOverflow:document.querySelector('.header').scrollWidth>innerWidth})));
}
const manifest=JSON.parse(await fs.readFile('public/assets/manifest.json','utf8'));
for(const item of manifest){const response=await page.request.get('http://127.0.0.1:5173'+item.local);if(!response.ok())throw Error('Missing asset '+item.local);}
await page.setViewportSize({width:1440,height:1000});
await page.locator('#butcher').scrollIntoViewIfNeeded();await page.waitForTimeout(600);
await page.screenshot({path:'research/butcher.png'});
await page.locator('#gallery').scrollIntoViewIfNeeded();await page.waitForTimeout(600);
await page.screenshot({path:'research/gallery.png'});
console.log(JSON.stringify({results,verifiedAssets:manifest.length},null,2));
await browser.close();
if(results.some(r=>r.documentWidth>r.width||r.headerOverflow))process.exitCode=1;
