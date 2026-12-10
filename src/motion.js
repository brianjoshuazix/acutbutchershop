import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeroExperience } from './hero.js';

gsap.registerPlugin(ScrollTrigger);

export function initPageMotion(){
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    initHeroExperience();
    const ticker=gsap.to('.ticker-track',{xPercent:-50,ease:'none',duration:38,repeat:-1,paused:true});
    let tickerVisible=false;
    const syncTicker=()=>ticker.paused(!tickerVisible||document.hidden);
    ScrollTrigger.create({trigger:'.ticker',start:'top bottom',end:'bottom top',onToggle:self=>{tickerVisible=self.isActive;syncTicker();}});
    document.addEventListener('visibilitychange',syncTicker);
    document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{y:45,opacity:.15,ease:'none',scrollTrigger:{trigger:el,start:'top 90%',end:'top 55%',scrub:1}}));
    gsap.from('.butcher-portrait>img:first-child',{y:55,ease:'none',scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1.2}});
    gsap.fromTo('.portrait-inset',{rotation:1,y:25},{rotation:7,y:-25,ease:'none',scrollTrigger:{trigger:'.butcher',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.fromTo('.sandwich-bg img',{scale:1.15,yPercent:-5},{scale:1,yPercent:5,ease:'none',scrollTrigger:{trigger:'.sandwiches',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.from('.gallery-preview',{y:35,duration:.8,ease:'power2.out',scrollTrigger:{trigger:'.gallery-preview',start:'top 90%',once:true}});
    return ()=>document.removeEventListener('visibilitychange',syncTicker);
  });
  document.fonts.ready.then(()=>{
    media.add('(min-width: 1001px) and (min-height: 850px) and (prefers-reduced-motion: no-preference)',()=>{
      const craft=document.querySelector('.craft'),header=document.querySelector('.header');
      const track=document.querySelector('.counter-track'),viewport=document.querySelector('.counter-window');
      if(craft.offsetHeight>innerHeight-header.offsetHeight)return;
      const distance=()=>Math.max(0,track.scrollWidth-viewport.clientWidth);
      if(!distance())return;
      craft.classList.add('is-pinned');
      gsap.timeline({scrollTrigger:{id:'craft-counter',trigger:craft,start:()=>`top ${header.offsetHeight}px`,end:()=>`+=${distance()}`,pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1,refreshPriority:1}})
        .to(track,{x:()=>-distance(),ease:'none'},0)
        .to('.counter-meter span',{xPercent:300,ease:'none'},0);
      return ()=>craft.classList.remove('is-pinned');
    });
    ScrollTrigger.refresh();
  });
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  window.addEventListener('pageshow',event=>{if(event.persisted)ScrollTrigger.refresh();});
  window.addEventListener('pagehide',event=>{if(!event.persisted)media.revert();});
}
