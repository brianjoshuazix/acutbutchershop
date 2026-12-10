import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initHeroExperience({reducedMotion=false}={}){
  if(reducedMotion)return;
  gsap.timeline({defaults:{ease:'power3.out'}})
    .from('.hero-kicker',{y:16,opacity:0,duration:.8})
    .from('.hero-title-line',{yPercent:105,opacity:0,duration:1.15,stagger:.12},'-=.55')
    .from('.hero-subtitle',{y:24,opacity:0,duration:.85},'-=.65')
    .from('.hero-photo img',{scale:1.07,duration:1.8},0)
    .from('.hero-new-actions,.hero-bottom,.hero-photo-caption',{y:14,duration:.7,stagger:.08},'-=.5');
  gsap.to('.hero-photo',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('.hero-progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
}
