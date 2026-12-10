import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const errors=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://localhost:5173/expandedview/',{waitUntil:'networkidle'});await expect(page.locator('[data-cutting-canvas]')).toHaveAttribute('data-scene-state','ready');
await page.locator('#cutting-progress').fill('150');await page.locator('#cutting-progress').dispatchEvent('input');await page.waitForTimeout(600);await page.screenshot({path:'research/cleaver-refined.png'});
await page.evaluate(async()=>{
 const T=await import('/node_modules/.vite/deps/three.js');const {createButcherCleaver}=await import('/src/cleaver-model.js');
 const model=createButcherCleaver(),blade=model.getObjectByName('Broad steel blade with hanging hole');blade.updateWorldMatrix(true,false);
 const local=(x,y,z)=>blade.localToWorld(new T.Vector3(x,y,z));
 const hitAt=(x,y)=>{const origin=local(x,y,.6),end=local(x,y,-.6);return new T.Raycaster(origin,end.sub(origin).normalize()).intersectObject(blade).length;};
 if(hitAt(2.10,.89)!==0)throw Error('Hanging hole is blocked');if(hitAt(1.9,.89)===0)throw Error('Blade surface is missing next to hanging hole');
 const bounds=new T.Box3().setFromObject(blade),size=bounds.getSize(new T.Vector3());if(size.x<.07||size.y<.95||size.z<2.6)throw Error('Cleaver blade dimensions are wrong');
 document.body.dataset.geometryCheck='Blade volume and real hanging hole verified';
});
console.log(JSON.stringify({geometry:await page.locator('body').getAttribute('data-geometry-check'),errors}));await browser.close();if(errors.length)process.exitCode=1;
