import './style.css';
import './responsive.css';
import './typography.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const manifest = await fetch('/assets/manifest.json').then(r => {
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
// Every photograph is a local copy of the shop's original image, never a stock substitute.
$$('[data-photo]').forEach(img => { img.src = selection[img.dataset.photo].local; });
const heroAsset = findPhoto(/^Ribeye_Roast/i);
$('#hero-image').src = heroAsset.local;

const nav = $('#navigation');
const menuButton = $('.menu-toggle');
const closeMenu = () => { menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Open menu'); nav.classList.remove('is-open'); };
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
  nav.classList.toggle('is-open',open);
});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});
window.matchMedia('(min-width: 1001px)').addEventListener('change',closeMenu);

function bindDialog(dialog, trigger) {
  const show = () => { dialog.showModal(); document.body.classList.add('modal-open'); };
  trigger.addEventListener('click',show);
  dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  return show;
}
bindDialog($('#order-dialog'),$('#ordering-info'));
$('.dialog-close').addEventListener('click',()=>$('#order-dialog').close());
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
  const img=document.createElement('img');img.src=photo.local;img.alt=captionFor(photo);img.loading='lazy';button.append(img);
  button.addEventListener('click',()=>openPhoto(photos.indexOf(photo),button));container.append(button);
};
const previewPhotos = [selection.porterhouse,selection.sausages,selection.lamb,findPhoto(/Pork Loin|Porchetta/i)];
previewPhotos.forEach(p=>addGalleryImage(p,$('#gallery-preview')));
photos.forEach(p=>addGalleryImage(p,$('#gallery-full')));
$('#all-gallery').addEventListener('click',()=>{
  const open=$('#gallery-full').hidden;
  $('#gallery-full').hidden=!open;
  $('#all-gallery').setAttribute('aria-expanded',String(open));
  $('#all-gallery').innerHTML=(open?'SHOW LESS':'EXPLORE THE FULL GALLERY')+' <span class="mini-cross">'+(open?'−':'+')+'</span>';
  ScrollTrigger.refresh();
});

if (!reducedMotion) {
  const intro=gsap.timeline({defaults:{ease:'power3.out'}});
  intro.from('.hero h1>span',{yPercent:110,opacity:0,duration:1.2,stagger:.14})
    .from('.hero-description',{y:25,opacity:0,duration:.8},'-=.65')
    .from('.hero-top,.hero-bottom,.hero-stamp',{opacity:0,duration:.8},'-=.65');
  gsap.to('.hero h1',{yPercent:20,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('.hero-stamp',{rotation:65,y:60,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('.hero-progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  const ticker=gsap.to('.ticker-track',{xPercent:-50,ease:'none',duration:38,repeat:-1});
  ScrollTrigger.create({trigger:'.ticker',start:'top bottom',end:'bottom top',onToggle:self=>self.isActive?ticker.play():ticker.pause()});
  $$('.reveal').forEach(el=>gsap.from(el,{y:45,opacity:.15,duration:1,scrollTrigger:{trigger:el,start:'top 90%',end:'top 55%',scrub:1}}));
  gsap.from('.butcher-portrait>img:first-child',{y:55,scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1.2},ease:'none'});
  gsap.fromTo('.portrait-inset',{rotation:1,y:25},{rotation:7,y:-25,ease:'none',scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1}});
  gsap.fromTo('.sandwich-bg img',{scale:1.15,yPercent:-5},{scale:1,yPercent:5,ease:'none',scrollTrigger:{trigger:'.sandwiches',start:'top bottom',end:'bottom top',scrub:1}});
  gsap.from('.gallery-preview .gallery-item',{y:55,stagger:.1,duration:.8,ease:'power2.out',scrollTrigger:{trigger:'.gallery-preview',start:'top 90%'}});
  const media=gsap.matchMedia();
  media.add('(min-width: 1001px)',()=>{
    const distance=()=>$('.counter-track').scrollWidth-$('.counter-window').clientWidth+window.innerWidth*.052;
    const timeline=gsap.timeline({scrollTrigger:{trigger:'.craft',start:'top 103px',end:()=>'+='+distance(),pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1}});
    timeline.to('.counter-track',{x:()=>-distance(),ease:'none'},0).to('.counter-meter span',{xPercent:300,ease:'none'},0);
  });
  const startThree = async () => {
    const { initHeroScene }=await import('./scene.js');
    await initHeroScene($('.hero-photo'),heroAsset.local);
  };
  startThree().catch(()=>{/* The original photograph remains visible if WebGL is unavailable. */});
}
document.fonts.ready.then(()=>ScrollTrigger.refresh());
window.addEventListener('load',()=>ScrollTrigger.refresh());
document.addEventListener('visibilitychange',()=>{gsap.globalTimeline.paused(document.hidden);});
