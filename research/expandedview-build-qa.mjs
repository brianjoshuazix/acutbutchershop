import { chromium,expect } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5174/expandedview?cut=sausage',{waitUntil:'networkidle'});
await expect(page.locator('body')).toHaveClass('expanded-body');
await expect(page.locator('#block-canvas')).toHaveAttribute('data-scene-state','ready');
await expect(page.locator('#block-title')).toHaveText('LINKED BY CRAFT.');
await expect(page).toHaveURL(/\/expandedview\/\?cut=sausage/);
const results=[];
for(const width of [320,390,600,768,1024,1440]){
  await page.setViewportSize({width,height:844});await page.waitForTimeout(100);
  results.push(await page.evaluate(()=>{
    const cut=document.querySelector('.viewer-cuts').getBoundingClientRect(),views=document.querySelector('.viewer-views').getBoundingClientRect();
    return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,controlsOverlap:cut.left<views.right&&cut.right>views.left&&cut.top<views.bottom&&cut.bottom>views.top};
  }));
}
await page.setViewportSize({width:390,height:844});await page.locator('[data-cut="ribeye"]').click();await page.waitForTimeout(400);await page.screenshot({path:'research/expanded-mobile-final.png'});
await page.locator('[data-block-back]').click();await expect(page.locator('#the-block')).toBeVisible();
await page.evaluate(()=>document.querySelector('#block-canvas').scrollIntoView({behavior:'instant',block:'center'}));await expect(page.locator('#block-canvas')).toHaveAttribute('data-scene-state','ready');
await page.screenshot({path:'research/showroom-mobile.png'});
await page.locator('[data-expand-link]').click();await expect(page.locator('body')).toHaveClass('expanded-body');await page.reload({waitUntil:'networkidle'});await expect(page.locator('#block-canvas')).toHaveAttribute('data-active-asset','ribeye');
console.log(JSON.stringify({productionRouting:'passed',selectionAndReload:'passed',results,errors},null,2));
await browser.close();if(errors.length||results.some(r=>r.documentWidth>r.width||r.controlsOverlap))process.exitCode=1;
