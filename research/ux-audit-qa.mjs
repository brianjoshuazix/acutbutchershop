import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {regularShopStatus} from '../src/shop-info.js';
const base=process.env.QA_URL||'http://127.0.0.1:5173';
for(const [date,shopOpen,lunchOpen] of [
  ['2026-12-14T20:00:00Z',false,false], // Monday
  ['2026-12-01T20:00:00Z',false,false], // First Tuesday
  ['2026-12-08T17:59:00Z',false,false], // 9:59 am PST
  ['2026-12-08T18:00:00Z',true,true],
  ['2026-12-09T00:00:00Z',true,false], // 4 pm PST
  ['2026-12-09T01:00:00Z',false,false],
  ['2026-07-14T17:00:00Z',true,true], // 10 am PDT
])assert.deepEqual(regularShopStatus(new Date(date)),{shopOpen,lunchOpen},date);
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({reducedMotion:'reduce'});page.setDefaultTimeout(20000);
const errors=[],layouts=[],findings=[];page.on('pageerror',error=>errors.push(error.message));
try{
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#gallery-preview .gallery-item')).toHaveCount(4);
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('#shop-map')).toHaveCount(0);
  await expect(page.locator('a[href*="original-sandwich-menu"],a[href="https://www.acabutchershop.com/menu"]')).toHaveCount(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href','/assets/favicon-32.png');
  for(const link of await page.locator('[data-order-link]').all())expect(await link.getAttribute('href')).toBe('https://order.toasttab.com/online/a-cut-above-butcher-shop-2453-santa-monica-blvd');
  await expect(page.locator('.reserve-cut')).toHaveCount(4);
  await expect(page.locator('.location-map')).toHaveAttribute('src',/output=embed/);
  await expect(page.locator('.shop-notice p')).toBeVisible();
  for(const [width,height] of [[320,568],[390,844],[650,900],[768,1024],[1024,768],[1440,900],[1920,1080],[844,390]]){
    await page.setViewportSize({width,height});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
    const layout=await page.evaluate(()=>{
      const issues=[];
      for(const el of document.querySelectorAll('h1,h2,h3,.hero-editorial-copy,.header')){
        if(!el.checkVisibility()||el.closest('.cut-card'))continue;
        const rect=el.getBoundingClientRect();
        if(rect.left< -1||rect.right>innerWidth+1)issues.push(`Outside viewport: ${el.className||el.id||el.tagName}`);
      }
      const header=document.querySelector('.header').getBoundingClientRect(),hero=document.querySelector('.hero-headline').getBoundingClientRect(),copy=document.querySelector('.hero-editorial-copy').getBoundingClientRect();
      return {width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,pageHeight:document.documentElement.scrollHeight,heroOverlap:hero.bottom>copy.top+1,headerHeight:header.height,issues};
    });
    layouts.push(layout);if(layout.documentWidth>width)findings.push(`Horizontal overflow at ${width}`);if(layout.heroOverlap)findings.push(`Hero overlap at ${width}`);findings.push(...layout.issues.map(issue=>`${width}: ${issue}`));
    if([390,768,1024,1440].includes(width))await page.screenshot({path:`research/ux-home-${width}.png`});
    if(width>=768){
      const cards=await page.locator('.cut-card').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {left:r.left,right:r.right};}));
      if(cards.some(rect=>rect.left<16||rect.right>width-16))findings.push(`Meat grid runs offscreen at ${width}`);
    }
    await page.locator('.hero-menu-link').click();await expect(page.locator('#order-dialog')).toBeVisible();
    const menu=await page.locator('.menu-results').evaluate(el=>({overflow:getComputedStyle(el).overflowY,height:el.clientHeight,scrollHeight:el.scrollHeight}));
    if(menu.overflow!=='visible'||menu.height<menu.scrollHeight-2)findings.push(`Nested menu scroll at ${width}`);
    await page.locator('.menu-group li').last().scrollIntoViewIfNeeded();await expect(page.locator('.menu-group li').last()).toBeVisible();
    await page.locator('.menu-content').evaluate(el=>el.scrollTop=0);
    if([390,768,1024,1440].includes(width))await page.screenshot({path:`research/ux-menu-${width}.png`});
    await page.locator('#menu-search').fill('beef');await expect(page.locator('#menu-count')).toContainText('across the menu');
    await page.locator('#menu-search').fill('');await page.locator('.dialog-close').click();
    await expect(page.locator('.hero-menu-link')).toBeFocused();
  }
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('.mobile-quick-actions')).toBeVisible();
  await page.locator('.menu-toggle').click();await expect(page.locator('#navigation .nav-mobile-action').first()).toBeVisible();
  await page.locator('#navigation [data-open-menu]').click();await expect(page.locator('#order-dialog')).toBeVisible();await expect(page.locator('#navigation')).not.toHaveClass(/is-open/);await page.locator('.dialog-close').click();
  await page.locator('.counter-window').scrollIntoViewIfNeeded();
  const before=await page.locator('.counter-window').evaluate(el=>el.scrollLeft);
  await page.locator('[data-cut-next]').click();await expect.poll(()=>page.locator('.counter-window').evaluate(el=>el.scrollLeft)).toBeGreaterThan(before+100);
  await page.locator('[data-cut-prev]').click();await expect.poll(()=>page.locator('.counter-window').evaluate(el=>el.scrollLeft)).toBeLessThan(2);
  for(const selector of ['.address>a','.footer-contact a','.footer-links a','.mobile-quick-actions a']){
    const targets=await page.locator(selector).evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().height));
    if(targets.some(height=>height<44))findings.push(`Small tap target: ${selector}`);
  }
  for(const width of [390,768,1024,1440]){
    await page.setViewportSize({width,height:900});
    for(const section of ['craft','sandwiches','gallery','visit']){
      await page.locator(`#${section}`).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));await page.waitForTimeout(150);
      await page.screenshot({path:`research/ux-${section}-${width}.png`});
      if(section==='sandwiches'){
        const lunch=await page.evaluate(()=>({content:document.querySelector('.sandwiches').clientWidth,heading:document.querySelector('.lunch-heading').getBoundingClientRect().width,photo:document.querySelector('.sandwich-card img').getBoundingClientRect().width}));
        if(lunch.heading<width*.75||lunch.photo<(width<=650?width*.75:width*.22))findings.push(`Lunch layout too narrow at ${width}`);
      }
    }
    await page.locator('#the-block').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
    await expect(page.locator('[data-cutting-canvas]')).toHaveAttribute('data-scene-state','ready',{timeout:60000});
    const overlaps=await page.evaluate(()=>{
      const text=document.querySelector('.cutting-copy').getBoundingClientRect(),scene=document.querySelector('.cutting-scene').getBoundingClientRect();
      return text.left<scene.right&&text.right>scene.left&&text.top<scene.bottom&&text.bottom>scene.top;
    });
    if(overlaps)findings.push(`Cutting caption overlaps canvas at ${width}`);
    await page.screenshot({path:`research/ux-cutting-${width}.png`});
    await page.locator('.cutting-skip').click();await expect(page.locator('#sandwiches')).toBeFocused();
  }
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(300);
  const distance=await page.locator('.cutting-story').evaluate(el=>Number(el.dataset.scrollEnd)-Number(el.dataset.scrollStart));
  expect(distance).toBeLessThan(1000);
  await page.locator('#the-block').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await page.locator('[data-cut-chapter="1"]').click();await expect(page.locator('[data-cut-percent]')).toHaveText('100%');
  await page.locator('[data-cut-replay]').click();await expect(page.locator('[data-cut-percent]')).toHaveText('0%');
  const pageHeight=await page.evaluate(()=>document.documentElement.scrollHeight);expect(pageHeight).toBeLessThan(9500);
  layouts.push({label:'Animated mobile page',pageHeight,scrollDistance:distance});
  expect(findings).toEqual([]);expect(errors).toEqual([]);
}finally{
  const report={layouts,findings,errors};console.log(JSON.stringify(report,null,2));await fs.writeFile('research/ux-audit-qa-result.json',JSON.stringify(report,null,2));await browser.close();
}
