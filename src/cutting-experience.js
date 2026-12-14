import { cuttingSteps } from './cutting-content.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function mountCuttingExperience(mount,{expanded=false,reducedMotion=false}={}){
  mount.innerHTML=`<section class="cutting-story${expanded?' is-expanded':''}${reducedMotion?' is-reduced-motion':''}" id="cutting-room" aria-labelledby="cutting-title">
    <div class="cutting-pin">
      <div class="cutting-scene" data-cutting-canvas data-scene-state="idle" role="img" aria-label="Three-dimensional boneless beef loin on a wooden board. As the sequence progresses, a broad steel butcher cleaver with a black handle makes three cuts and the individual portions separate."><span class="cutting-loading" role="status">Preparing the butcher’s block…</span></div>
      <div class="cutting-vignette"></div>
      <div class="cutting-topline"><span>How we cut your meat <b aria-hidden="true">✳</b></span><div class="cutting-links"><a class="cutting-skip" href="${expanded?'#cutting-outro':'#sandwiches'}">Skip animation ↓</a><a href="${expanded?'/#the-block':'/expandedview/'}">${expanded?'Back to the shop':'Full screen ↗'} <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /></svg></a></div></div>
      <div class="cutting-copy"><span class="cutting-step-label">THE WHOLE CUT</span><h2 id="cutting-title">IT STARTS<br>WITH THE CUT.</h2><p class="cutting-description">A whole boneless cut. Natural marbling. The beginning of something worth taking your time over.</p><span class="cutting-detail">Scroll slowly. You set the pace.</span></div>
      <div class="cutting-count"><span>FROM ONE WHOLE CUT</span><strong><span data-cut-count>0</span><i>/</i>3</strong><span>PORTIONS RELEASED</span></div>
      <div class="cutting-motion-cue"><span class="cutting-scroll-line"></span><span>${reducedMotion?'USE THE CONTROLS TO MAKE EACH CUT':'SCROLL SLOWLY TO MAKE THE CUT'}</span></div>
      <div class="cutting-bottom"><div class="cutting-chapters" role="group" aria-label="Cutting sequence stages">${['The whole cut','First cut','Second cut','Third cut','The finish'].map((label,index)=>`<button type="button" data-cut-chapter="${[0,.35,.59,.83,1][index]}" aria-pressed="${index===0}">${label}</button>`).join('')}</div><div class="cutting-track"><label for="cutting-progress">${reducedMotion?'EXPLORE THE CUTTING SEQUENCE':'YOUR SCROLL. THE BUTCHER’S PACE.'}</label><input type="range" min="0" max="1000" value="0" step="1" id="cutting-progress" aria-label="Cutting sequence progress" /><output for="cutting-progress" data-cut-percent>0%</output></div><div class="cutting-footnote"><a href="/expandedview/?mode=inspect&cut=ribeye">EXPLORE THE BLOCK IN 3D</a><span>WHOLE CUT. THREE PORTIONS. ALL CRAFT.</span><button type="button" data-cut-replay>START AGAIN</button></div></div>
    </div>
  </section>`;
  const root=mount.querySelector('.cutting-story'),canvas=root.querySelector('[data-cutting-canvas]');
  const title=root.querySelector('#cutting-title'),description=root.querySelector('.cutting-description'),label=root.querySelector('.cutting-step-label'),detail=root.querySelector('.cutting-detail');
  root.querySelector('.cutting-skip').addEventListener('click',event=>{
    const target=document.querySelector(event.currentTarget.getAttribute('href'));
    if(!target)return;event.preventDefault();target.setAttribute('tabindex','-1');target.scrollIntoView({behavior:'instant',block:'start'});target.focus({preventScroll:true});
  });
  const range=root.querySelector('#cutting-progress');let controller;let activePhase=-1;let requestedProgress=0;
  const percent=root.querySelector('[data-cut-percent]'),count=root.querySelector('[data-cut-count]');
  let lastPercent=-1,lastCount=-1;
  const updateUI=(p,phase,completed)=>{
    range.value=String(Math.round(p*1000));
    const percentage=Math.round(p*100);
    if(percentage!==lastPercent){percent.textContent=`${percentage}%`;lastPercent=percentage;}
    if(completed!==lastCount){count.textContent=String(completed);lastCount=completed;}
    if(phase!==activePhase){activePhase=phase;const step=cuttingSteps[phase];title.replaceChildren(...step.title.split('\n').flatMap((line,index)=>index?[document.createElement('br'),document.createTextNode(line)]:[document.createTextNode(line)]));description.textContent=step.description;label.textContent=step.label;detail.textContent=step.detail;root.querySelectorAll('[data-cut-chapter]').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===phase)));root.dataset.phase=String(phase);}
  };
  const fallbackSeek=(p)=>{const phase=p<.12?0:p<.36?1:p<.60?2:p<.84?3:4;updateUI(p,phase,[.2976,.5376,.7776].filter(end=>p>=end).length);};
  const render=(p)=>{requestedProgress=Math.max(0,Math.min(1,p));fallbackSeek(requestedProgress);controller?.seek(requestedProgress);};
  let tween;
  const seek=(p)=>{
    const value=Math.max(0,Math.min(1,p));
    if(tween){
      const trigger=tween.scrollTrigger;
      window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*value,behavior:'instant'});
      ScrollTrigger.update();
      trigger.getTween()?.progress(1);
      tween.progress(value);
    }
    render(value);
  };
  const media=gsap.matchMedia();
  const top=()=>expanded?0:(document.querySelector('.header')?.offsetHeight||0);
  const measure=()=>root.style.setProperty('--cut-top',`${top()}px`);
  measure();
  ScrollTrigger.addEventListener('refreshInit',measure);
  media.add({motion:'(prefers-reduced-motion: no-preference)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
    const reduce=context.conditions.reduce;
    root.classList.toggle('is-reduced-motion',reduce);
    root.querySelector('.cutting-motion-cue>span:last-child').textContent=reduce?'USE THE CONTROLS TO MAKE EACH CUT':'SCROLL SLOWLY TO MAKE THE CUT';
    root.querySelector('.cutting-track>label').textContent=reduce?'EXPLORE THE CUTTING SEQUENCE':'YOUR SCROLL. THE BUTCHER’S PACE.';
    if(!reduce){
      const state={progress:0};
      tween=gsap.fromTo(state,{progress:0},{progress:1,ease:'none',immediateRender:false,onUpdate:()=>render(state.progress),scrollTrigger:{id:'cutting-sequence',trigger:root,start:()=>`top ${top()}`,end:()=>`+=${Math.max(1,root.offsetHeight-root.querySelector('.cutting-pin').offsetHeight)}`,scrub:.55,invalidateOnRefresh:true,refreshPriority:-1,onRefresh:self=>{root.dataset.scrollStart=self.start.toFixed(1);root.dataset.scrollEnd=self.end.toFixed(1);render(self.progress);}}});
    }
    return ()=>{tween=null;};
  });
  range.addEventListener('input',()=>seek(Number(range.value)/1000));
  root.querySelectorAll('[data-cut-chapter]').forEach(button=>button.addEventListener('click',()=>seek(Number(button.dataset.cutChapter))));
  root.querySelector('[data-cut-replay]').addEventListener('click',()=>seek(0));
  const load=async()=>{
    canvas.dataset.sceneState='loading';
    try{const {initCuttingScene}=await import('./cutting-scene.js');controller=await initCuttingScene(canvas);controller.seek(requestedProgress);}
    catch(error){media.revert();canvas.dataset.sceneState='unavailable';root.classList.add('is-unavailable');canvas.querySelector('.cutting-loading').textContent='The 3D scene is unavailable on this device. Explore the sequence using the controls below.';ScrollTrigger.refresh();if(import.meta.env.DEV)console.warn('Cutting scene unavailable:',error);}
  };
  let observer;
  if(expanded)load();else{observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load();}},{rootMargin:'1000px'});observer.observe(canvas);}
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  window.addEventListener('pagehide',event=>{if(!event.persisted){observer?.disconnect();media.revert();ScrollTrigger.removeEventListener('refreshInit',measure);}});
  return {root,seek};
}
