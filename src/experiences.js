import { initMenu } from './menu.js';
import { mountCuttingExperience } from './cutting-experience.js';
export function initExperiences({reducedMotion=false}={}){
  const openMenu=initMenu();
  mountCuttingExperience(document.querySelector('#the-block'),{reducedMotion});
  return {openMenu};
}
