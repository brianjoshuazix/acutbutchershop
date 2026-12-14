import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage({viewport:{width:1440,height:900}});
const errors=[]; page.on('pageerror',error=>errors.push(error.message));
await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window);
  window.stageFrames=0;
  window.requestAnimationFrame=callback=>raf(time=>{if(callback.name==='draw')window.stageFrames++;callback(time);});
});
await page.goto(process.env.QA_URL||'http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
await page.locator('[data-cutting-canvas]').scrollIntoViewIfNeeded();
await expect(page.locator('[data-cutting-canvas]')).toHaveAttribute('data-scene-state','ready',{timeout:60000});
await page.waitForTimeout(2000);
await page.evaluate(()=>window.stageFrames=0);
await page.waitForTimeout(1000);
const idleFrames=await page.evaluate(()=>window.stageFrames);
await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
await page.waitForTimeout(2000);
await page.evaluate(()=>window.stageFrames=0);
await page.waitForTimeout(1000);
const offscreenFrames=await page.evaluate(()=>window.stageFrames);
const report={idleFrames,offscreenFrames,errors};
console.log(JSON.stringify(report));
await fs.writeFile(`research/motion-${process.env.BASELINE?'baseline':'optimized'}-qa-result.json`,JSON.stringify(report,null,2));
await browser.close();
if(!process.env.BASELINE){expect(idleFrames).toBeLessThanOrEqual(2);expect(offscreenFrames).toBe(0);expect(errors).toEqual([]);}
