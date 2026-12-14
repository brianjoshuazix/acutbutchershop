import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(20000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.goto(`${process.env.QA_URL||'http://127.0.0.1:5173'}/`,{waitUntil:'domcontentloaded'});
await expect(page.locator('#hero-image')).toHaveAttribute('src','/assets/hero-ribeye.webp');
await expect(page.locator('#hero-knife-layer')).toHaveCount(0);await expect(page.locator('.hero-journey canvas')).toHaveCount(0);
await page.locator('#hero-image').evaluate(img=>img.decode());
expect(await page.locator('#hero-image').evaluate(img=>img.naturalWidth>0)).toBe(true);
await page.waitForTimeout(2200);await page.screenshot({path:'research/hero-new-desktop.png'});
await page.evaluate(()=>scrollTo({top:650,behavior:'instant'}));await page.waitForTimeout(800);await expect(page.locator('.hero-journey canvas')).toHaveCount(0);
await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(800);
await page.locator('.hero-menu-link').click();await expect(page.locator('#order-dialog')).toBeVisible();await page.keyboard.press('Escape');
await expect(page.locator('.hero-new-actions a')).toHaveAttribute('href',/order.toasttab.com/);await page.locator('#the-block').scrollIntoViewIfNeeded();await expect(page.locator('[data-cutting-canvas]')).toHaveAttribute('data-scene-state','ready',{timeout:30000});
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(800);await page.screenshot({path:'research/hero-new-mobile.png'});
const layouts=[];
for(const width of [320,375,390,650,768,1024,1440,1920]){
 await page.setViewportSize({width,height:900});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(100);
 const layout=await page.evaluate(()=>{const title=document.querySelector('.hero-headline').getBoundingClientRect(),copy=document.querySelector('.hero-editorial-copy').getBoundingClientRect();return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,titleBottom:title.bottom,copyTop:copy.top};});
 expect(layout.documentWidth).toBeLessThanOrEqual(layout.width);expect(layout.titleBottom).toBeLessThan(layout.copyTop);layouts.push(layout);
}
await page.emulateMedia({reducedMotion:'reduce'});await page.reload({waitUntil:'domcontentloaded'});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
const before=await page.locator('.hero-photo').evaluate(el=>getComputedStyle(el).transform);await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));await page.waitForTimeout(400);expect(await page.locator('.hero-photo').evaluate(el=>getComputedStyle(el).transform)).toBe(before);
const report={checks:'Supplied hero image loaded, floating knife removed, menu dialog, cutting CTA, eight responsive layouts, reduced motion',layouts,errors};
console.log(JSON.stringify(report,null,2));await fs.writeFile('research/hero-qa-result.json',JSON.stringify(report,null,2));await browser.close();if(errors.length)process.exitCode=1;
