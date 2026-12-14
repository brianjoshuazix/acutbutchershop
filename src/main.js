import './styles.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initExperiences } from './experiences.js';
import { initPageMotion } from './motion.js';
import { initShopInfo } from './shop-info.js';

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const nav = $('#navigation');
const menuButton = $('.menu-toggle');
const closeMenu = () => { menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Open menu'); nav.classList.remove('is-open'); };
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
  nav.classList.toggle('is-open',open);
});
nav.addEventListener('click',e=>{if(e.target.closest('a, [data-open-menu]'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});
window.matchMedia('(min-width: 1101px)').addEventListener('change',closeMenu);


initExperiences({reducedMotion});
initPageMotion();
initShopInfo();

async function initPhotography(){
  const manifest = await fetch('/assets/manifest.json', {signal:AbortSignal.timeout(10000)}).then(r => {
    if (!r.ok) throw new Error('Unable to load shop photography');
    return r.json();
  });
  const photos = manifest.filter(i => i.page === 'gallery' && !/logo|Clean|Facebook|Instagram/i.test(i.alt) && !/\.gif$/.test(i.local));
  const findPhoto = (query, fallback = 0) => photos.find(p => query.test(p.alt)) || photos[fallback] || {local:'/assets/04.jpeg',alt:'A Cut Above Butcher Shop'};
  const selection = {
    ribeye: findPhoto(/ribeye.*steak|dryaged.*ribeye|Dry Aged Prime/i),
    porterhouse: findPhoto(/^Porterhouse.jpg$/i),
    sausages: findPhoto(/Sausages3/i),
    lamb: findPhoto(/LambChops|Lamb Rack/i),
    shop: findPhoto(/Come a knock|cases are loaded/i),
  };
  // Gallery photography comes from the shop; the hero uses the supplied ribeye image.
  $$('[data-photo]').forEach(img => { img.src = selection[img.dataset.photo].local; });
  const lightbox = $('#lightbox');
  let activePhoto = 0;
  let lastGalleryButton;
  const captionFor = p => (p.alt || 'From the A Cut Above gallery').replace(/\.jpg$/i,'').replaceAll('_',' ').replaceAll('#','');
  const updateLightbox = () => {
    const photo=photos[activePhoto];
    lightbox.querySelector('img').src=photo.local;
    lightbox.querySelector('img').alt=captionFor(photo);
    lightbox.querySelector('figcaption').textContent=`${activePhoto+1} / ${photos.length} · ${captionFor(photo)}`;
  };
  const openPhoto = (index,button) => {
    activePhoto=index; lastGalleryButton=button; updateLightbox(); lightbox.showModal(); document.body.classList.add('modal-open');
  };
  const stepPhoto = direction => {activePhoto=(activePhoto+direction+photos.length)%photos.length;updateLightbox();};
  $('.lightbox-close').addEventListener('click',()=>lightbox.close());
  $('.lightbox-prev').addEventListener('click',()=>stepPhoto(-1));
  $('.lightbox-next').addEventListener('click',()=>stepPhoto(1));
  lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowRight')stepPhoto(1);if(e.key==='ArrowLeft')stepPhoto(-1);});
  lightbox.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastGalleryButton?.focus({preventScroll:true});});
  const addGalleryImage = (photo,container) => {
    if(!photo)return;
    const button=document.createElement('button');button.className='gallery-item';button.setAttribute('aria-label',`View image: ${captionFor(photo)}`);
    const img=document.createElement('img');img.src=photo.local;img.alt=captionFor(photo);img.loading='lazy';img.decoding='async';button.append(img);
    button.addEventListener('click',()=>openPhoto(photos.indexOf(photo),button));container.append(button);
  };
  const previewPhotos = [selection.porterhouse,selection.sausages,selection.lamb,findPhoto(/Pork Loin|Porchetta/i)];
  previewPhotos.forEach(p=>addGalleryImage(p,$('#gallery-preview')));
  let galleryBuilt=false;
  $('#all-gallery').addEventListener('click',()=>{
    const open=$('#gallery-full').hidden;
    if(open&&!galleryBuilt){photos.forEach(p=>addGalleryImage(p,$('#gallery-full')));galleryBuilt=true;}
    $('#gallery-full').hidden=!open;
    $('#all-gallery').setAttribute('aria-expanded',String(open));
    $('#all-gallery').innerHTML=(open?'Show less':'Explore the full gallery')+' <span class="mini-cross">'+(open?'−':'+')+'</span>';
    ScrollTrigger.refresh();
  });

  ScrollTrigger.refresh();
}
initPhotography().catch(()=>{
  $('[data-photo="ribeye"]').src='/assets/hero-ribeye-960.webp';
  $$('[data-photo]').filter(img=>!img.getAttribute('src')).forEach(img=>img.src='/assets/04.jpeg');
  $('#all-gallery').disabled=true;
  $('#all-gallery').textContent='GALLERY TEMPORARILY UNAVAILABLE';
});
