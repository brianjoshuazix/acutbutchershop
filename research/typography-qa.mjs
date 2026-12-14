import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ reducedMotion: 'reduce' });
const errors = [], findings = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
const base = process.env.QA_URL || 'http://127.0.0.1:5173';
const sizes = [[320,568],[375,667],[390,844],[650,900],[768,1024],[844,390],[1000,900],[1024,768],[1280,720],[1440,900],[1920,1080]];
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.locator('.menu-tabs button').first().waitFor({state:'attached'});
await page.evaluate(() => document.fonts.ready);

async function audit(label) {
  const result = await page.evaluate(() => {
    const issues = [];
    for (const el of document.querySelectorAll('h1,h2,h3,.hero-editorial-copy,.header,.menu-content')) {
      if (!el.checkVisibility()) continue;
      const box = el.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      if (box.left < -1 || box.right > innerWidth + 1) {
        if (!el.closest('.counter-track')) issues.push(`Outside viewport: ${el.className || el.id || el.tagName}`);
      }
      if (text.width && (text.left < box.left - 2 || text.right > box.right + 2) && !el.querySelector('[aria-hidden]')) {
        issues.push(`Text exceeds container: ${el.className || el.id || el.tagName}`);
      }
    }
    const hero = document.querySelector('.hero-headline')?.getBoundingClientRect();
    const copy = document.querySelector('.hero-editorial-copy')?.getBoundingClientRect();
    if (hero && copy && hero.bottom > copy.top - 20) issues.push('Hero heading collides with copy');
    return { width: innerWidth, height: innerHeight, documentWidth: document.documentElement.scrollWidth, issues };
  });
  layouts.push({ label, ...result });
  if (result.documentWidth > result.width) findings.push(`${label}: horizontal overflow (${result.documentWidth})`);
  findings.push(...result.issues.map(issue => `${label}: ${issue}`));
}

try {
  for (const [width,height] of sizes) {
    await page.setViewportSize({ width,height });
    await page.evaluate(() => scrollTo(0,0));
    await audit(`home ${width}x${height}`);
  }
  console.log('Homepage responsive layouts checked.');
  for (const [width,height] of [[390,844],[1440,900]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(() => scrollTo(0,0));
    await page.screenshot({path:`research/type-after-${width}.png`});
    for (const selector of ['#craft','#butcher','#visit']) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.screenshot({path:`research/type-${selector.slice(1)}-${width}.png`});
    }
  }
  for (const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1440,900]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(() => scrollTo(0,0));
    await page.locator('.hero-menu-link').click();
    await expect(page.locator('#order-dialog')).toBeVisible();
    await page.locator('#menu-search').fill('beef');
    await expect(page.locator('.menu-group li').first()).toBeVisible();
    await page.locator('#order-dialog [data-order-link]').scrollIntoViewIfNeeded();
    await expect(page.locator('#order-dialog [data-order-link]')).toBeInViewport();
    await audit(`menu ${width}x${height}`);
    if (width === 390) await page.screenshot({path:'research/type-menu-mobile.png'});
    await page.locator('#order-dialog [data-order-link]').focus();
    await page.keyboard.press('Escape');
    await expect(page.locator('#order-dialog')).not.toBeVisible();
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(() => scrollTo(0,0));
  await page.locator('.menu-toggle').click();
  await page.locator('#navigation [data-open-menu]').click();
  await expect(page.locator('#order-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.menu-toggle')).toBeFocused();
  console.log('Menu and keyboard navigation checked.');

  for (const route of ['/expandedview/','/expandedview/?mode=inspect']) {
    await page.goto(base + route, {waitUntil:'domcontentloaded'});
    await page.evaluate(() => document.fonts.ready);
    for (const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1440,900]]) {
      await page.setViewportSize({width,height});
      await audit(`${route} ${width}x${height}`);
      if (route === '/expandedview/') {
        for (const chapter of await page.locator('[data-cut-chapter]').all()) {
          await chapter.click();
          const overlap = await page.evaluate(() => {
            const copy = document.querySelector('.cutting-copy').getBoundingClientRect();
            const controls = document.querySelector('.cutting-bottom').getBoundingClientRect();
            const top = document.querySelector('.cutting-topline').getBoundingClientRect();
            return copy.bottom > controls.top - 8 || copy.top < top.bottom;
          });
          if (overlap) findings.push(`Cutting text/controls collision at ${width}x${height}`);
        }
        if (width===390) await page.screenshot({path:'research/type-cutting-mobile.png'});
      }
    }
  }
  // Browser text enlargement must reflow without losing the hero actions.
  await page.setViewportSize({width:390,height:844});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.addStyleTag({content:'html { font-size: 200%; }'});
  await audit('home 200% text');
  await page.locator('.hero-menu-link').click();
  await expect(page.locator('#order-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(3000);
  await audit('animated desktop');
  for (const [width,height] of [[1440,900],[1280,720],[1024,850],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(350);
    const showcase = await page.evaluate(() => {
      const section = document.querySelector('.craft');
      return {
        pinned: section.classList.contains('is-pinned'),
        height: section.offsetHeight,
        available: innerHeight - document.querySelector('.header').offsetHeight,
        overflow: getComputedStyle(document.querySelector('.counter-window')).overflowX,
      };
    });
    if (showcase.pinned) expect(showcase.height).toBeLessThanOrEqual(showcase.available);
    else expect(showcase.overflow).toBe('visible');
  }
  await page.setViewportSize({width:1440,height:900});
  await page.locator('.hero-menu-link').click();
  await expect(page.locator('#order-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#the-block').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-cutting-canvas]')).toHaveAttribute('data-scene-state','ready',{timeout:60000});
} finally {
  const report = {layouts, findings: [...new Set(findings)], errors};
  await fs.writeFile('research/typography-qa-result.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  await browser.close();
}
if (findings.length || errors.length) process.exitCode = 1;
