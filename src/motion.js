import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeroExperience } from './hero.js';

gsap.registerPlugin(ScrollTrigger);

export function initPageMotion(){
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    initHeroExperience();
    document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{y:45,opacity:.15,ease:'none',scrollTrigger:{trigger:el,start:'top 90%',end:'top 55%',scrub:1}}));
    gsap.from('.butcher-portrait>img:first-child',{y:55,ease:'none',scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1.2}});
    gsap.fromTo('.portrait-inset',{rotation:1,y:25},{rotation:7,y:-25,ease:'none',scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.from('.gallery-preview',{y:35,duration:.8,ease:'power2.out',scrollTrigger:{trigger:'.gallery-preview',start:'top 90%',once:true}});
  });
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  window.addEventListener('pageshow',event=>{if(event.persisted)ScrollTrigger.refresh();});
  window.addEventListener('pagehide',event=>{if(!event.persisted)media.revert();});
}
