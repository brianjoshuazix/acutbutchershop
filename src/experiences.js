import { initMenu } from './menu.js';
import { mountCuttingExperience } from './cutting-experience.js';

export function initExperiences({reducedMotion=false}={}){
  const openMenu=initMenu();
  mountCuttingExperience(document.querySelector('#the-block'),{reducedMotion});
  const pending=new Map([
    [document.querySelector('#shop-canvas'),async container=>{const {initShopScene}=await import('./shop-scene.js');return initShopScene(container,{reducedMotion,openMenu});}],
  ]);
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const container=entry.target,load=pending.get(container);if(!load)return;
      pending.delete(container);observer.unobserve(container);container.dataset.sceneState='loading';
      load(container).catch(error=>{
        container.dataset.sceneState='unavailable';container.classList.add('scene-unavailable');
        container.querySelector('.scene-fallback').textContent='The interactive view is unavailable on this device. Explore the shop using the guide below.';
        container.querySelectorAll('.scene-controls button').forEach(button=>button.disabled=true);
        if(import.meta.env.DEV)console.warn('3D view unavailable:',error);
      });
    });
  },{rootMargin:'450px'});
  pending.forEach((_,container)=>observer.observe(container));
  // The factual guide stays interactive when WebGL is unavailable or still loading.
  document.querySelectorAll('[data-map-stop]').forEach(button=>button.addEventListener('click',async()=>{
    if(document.querySelector('#shop-canvas').dataset.sceneState==='ready')return;
    const {shopStops}=await import('./shop-scene.js');const stop=shopStops[button.dataset.mapStop];
    document.querySelector('#map-stop-title').textContent=stop.title;document.querySelector('#map-stop-tag').textContent=stop.tag;document.querySelector('#map-stop-description').textContent=stop.description;
    document.querySelectorAll('[data-map-stop]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const action=document.querySelector('#map-stop-action');action.textContent=stop.action;action.href=stop.link||'#sandwiches';
    if(stop.link?.startsWith('https')){action.target='_blank';action.rel='noopener';}else action.removeAttribute('target');
    action.onclick=event=>{if(stop.menu){event.preventDefault();openMenu({currentTarget:action});}};
  }));
  return {openMenu};
}
