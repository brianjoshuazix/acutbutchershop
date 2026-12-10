import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
await page.waitForFunction(()=>getComputedStyle(document.body).fontFamily.includes('DM Sans'));
const widths=[];
for(const width of [320,375,390,650,768,1000,1024,1280,1440,1920]){
 await page.setViewportSize({width,height:900});
 widths.push(await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,headerWidth:document.querySelector('.header').scrollWidth})));
}
await page.setViewportSize({width:390,height:844});await page.locator('.menu-toggle').click();await page.locator('.mobile-menu-link').click();await expect(page.locator('#order-dialog')).toBeVisible();await expect(page.locator('#navigation')).not.toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.menu-toggle')).toBeFocused();
await page.setViewportSize({width:844,height:390});await page.locator('#ordering-info').scrollIntoViewIfNeeded();await page.locator('#ordering-info').click();await page.locator('[data-order-link]').scrollIntoViewIfNeeded();await expect(page.locator('[data-order-link]')).toBeInViewport();await page.screenshot({path:'research/menu-landscape.png'});await page.keyboard.press('Escape');
await page.setViewportSize({width:1440,height:1000});await page.locator('#shop-canvas').scrollIntoViewIfNeeded();await expect(page.locator('#shop-canvas')).toHaveAttribute('data-scene-state','ready',{timeout:30000});await page.waitForFunction(()=>getComputedStyle(document.body).fontFamily.includes('DM Sans'));await page.waitForTimeout(700);await page.screenshot({path:'research/shop-final.png'});
const shopCanvas=page.locator('#shop-canvas canvas');const rect=await shopCanvas.boundingBox();const pinBefore=await page.locator('.map-pin[data-stop="entrance"]').getAttribute('style');
await page.mouse.move(rect.x+rect.width*.7,rect.y+rect.height*.7);await page.mouse.down();await page.mouse.move(rect.x+rect.width*.85,rect.y+rect.height*.7,{steps:10});await page.mouse.up();await page.waitForTimeout(700);const pinAfter=await page.locator('.map-pin[data-stop="entrance"]').getAttribute('style');if(pinAfter===pinBefore)throw Error('Drag rotation did not move the map');
console.log(JSON.stringify({widths,errors,mobileMenu:'passed',landscapeMenu:'passed',dragRotation:'passed'},null,2));await browser.close();if(errors.length||widths.some(r=>r.documentWidth>r.width||r.headerWidth>r.width))process.exitCode=1;
