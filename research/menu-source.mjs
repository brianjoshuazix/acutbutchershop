import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();
await page.goto('https://www.acabutchershop.com/menu',{waitUntil:'domcontentloaded',timeout:45000});
await page.waitForTimeout(6000);
const data=await page.evaluate(()=>({text:document.body.innerText,links:[...document.querySelectorAll('a')].map(a=>({text:a.textContent,url:a.href})),iframes:[...document.querySelectorAll('iframe')].map(i=>i.src),images:[...document.querySelectorAll('img')].map(i=>({src:i.src,alt:i.alt}))}));
await fs.writeFile('research/menu-current.json',JSON.stringify(data,null,2));
console.log(JSON.stringify(data,null,2));
for(const frame of page.frames().slice(1)){
 const embedded=await frame.evaluate(()=>({text:document.body.innerText.slice(0,10000),links:[...document.querySelectorAll('a,iframe,embed,object')].map(i=>({tag:i.tagName,url:i.href||i.src||i.data,text:i.textContent?.slice(0,100)})),pdfs:document.documentElement.innerHTML.match(/https[^"<>\s]+\.pdf[^"<>\s]*/g)})).catch(()=>null);
 if(embedded){await fs.writeFile('research/embedded-menu.json',JSON.stringify(embedded,null,2));console.log('EMBED',JSON.stringify(embedded,null,2));}
}
await browser.close();
