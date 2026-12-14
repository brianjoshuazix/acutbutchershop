import './styles.css';
import { initBlockUI } from './block-ui.js';
import { mountCuttingExperience } from './cutting-experience.js';

if(new URLSearchParams(location.search).get('mode')==='inspect'){
document.querySelector('.expanded-shell').hidden=false;
document.querySelector('#cutting-page').remove();
const root = document.querySelector('[data-block-root]');
const container = document.querySelector('#block-canvas');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
initBlockUI(root, { expanded: true });
try {
  const { initBlockScene } = await import('./block-scene.js');
  initBlockScene(container, { reducedMotion, expanded: true });
} catch (error) {
  container.dataset.sceneState = 'unavailable'; container.classList.add('scene-unavailable');
  container.querySelector('.scene-fallback').textContent = 'The 3D view is unavailable on this device. You can still explore the cuts or return to the shop.';
  root.querySelectorAll('[data-camera], [data-zoom], [data-auto-rotate], [data-labels], [data-reset-view], [data-turn]').forEach(button => button.disabled = true);
  if (import.meta.env.DEV) console.warn('Expanded 3D view unavailable:', error);
}
document.querySelector('#dismiss-inspection').addEventListener('click', () => document.querySelector('#block-inspection').hidden = true);
const fullscreen = document.querySelector('#viewer-fullscreen');
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.requestFullscreen(); }
  catch { fullscreen.hidden = true; }
});
document.addEventListener('fullscreenchange', () => fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Enter full screen'));
}else{
  document.body.classList.add('cutting-page');
  document.title='The Art of the Cut | A Cut Above';
  const page=document.querySelector('#cutting-page');
  page.innerHTML=`<header class="cutting-page-header"><a class="expanded-brand" href="/" aria-label="A Cut Above home"><img src="/assets/logo.gif" alt="A Cut Above Butcher Shop" /><span>A CUT ABOVE<small>THE ART OF THE CUT</small></span></a><span>GOOD MEAT. REAL CRAFT. YOUR PACE.</span><a href="/expandedview/?mode=inspect&cut=ribeye">EXPLORE THE BLOCK</a></header><main data-expanded-cutting-mount></main><footer class="cutting-page-outro" id="cutting-outro"><div><h2>CRAFT YOU CAN TASTE.</h2><p>From the butcher’s block to your table. Visit the shop for fresh cuts, good advice, and a sandwich worth making time for.</p></div><a href="/#visit">COME ON BY · SANTA MONICA</a></footer>`;
  mountCuttingExperience(page.querySelector('[data-expanded-cutting-mount]'),{expanded:true,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
}
