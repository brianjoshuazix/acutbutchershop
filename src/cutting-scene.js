import * as T from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStage } from './stage.js';
import { createWorkingBoard,createLoin } from './cutting-models.js';
import { createButcherCleaver } from './cleaver-model.js';

gsap.registerPlugin(ScrollTrigger);
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
const smooth=(a,b,value)=>{const t=clamp((value-a)/(b-a),0,1);return t*t*(3-2*t);};
const boardY=.18,restY=.82;
const cleaverRest={x:-3.4,y:.294,z:.50,pitch:-.032};

export async function initCuttingScene(container,{reducedMotion=false,onProgress=()=>{}}={}){
  const root=container.closest('.cutting-story');
  const stage=createStage(container,{background:0x131711,position:[7.4,5.8,10],target:[0,.45,0],size:7.7,minWidth:10.8,offsetX:.10,environment:true,exposure:.82,ambientIntensity:.8,keyIntensity:3.5,fillIntensity:.6,environmentIntensity:.65});
  const {scene,camera,controls,renderer}=stage;controls.enabled=false;
  container.dataset.sceneState='loading';
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const key=scene.children.find(light=>light.isDirectionalLight&&light.castShadow);
  key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.015;key.shadow.radius=3;
  const display=new T.Group();display.rotation.y=-.1;scene.add(display);display.add(createWorkingBoard());
  const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x131711,roughness:.98}));floor.rotation.x=-Math.PI/2;floor.position.y=-.185;floor.receiveShadow=true;scene.add(floor);
  const knife=createButcherCleaver({renderer});display.add(knife);
  container.dataset.tool=knife.userData.tool;
  window.addEventListener('pagehide',()=>knife.userData.dispose(),{once:true});
  const loin=await createLoin();display.add(loin.group);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
  const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,5,32,32,32);gradient.addColorStop(0,'rgba(8,3,1,.48)');gradient.addColorStop(.55,'rgba(8,3,1,.22)');gradient.addColorStop(1,'rgba(8,3,1,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const contactMap=new T.CanvasTexture(shadowCanvas);
  const contacts=[loin.remaining,...loin.slices].map(portion=>{const mat=new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.6});const shadow=new T.Mesh(new T.PlaneGeometry(1,1),mat);shadow.rotation.x=-Math.PI/2;shadow.position.y=boardY+.002;display.add(shadow);return {shadow,portion};});
  const state={progress:0};
  const renderProgress=(progress)=>{
    const p=clamp(progress,0,1);state.progress=p;
    const phase=p<.12?0:p<.36?1:p<.60?2:p<.84?3:4;
    let completed=0;
    for(let i=0;i<3;i++){
      const t=clamp((p-(.12+i*.24))/.24,0,1);
      const depth=smooth(.12,.68,t),release=smooth(.74,1,t),portion=loin.slices[i];
      // Let the cut finish at board level before the portion can fall away.
      const fall=smooth(0,.86,release),settle=Math.sin(release*Math.PI)*.018;
      const angle=fall*(1.39-i*.055);
      portion.root.position.set(mix(portion.center,[2.84,1.60,.35][i],release),boardY+Math.cos(angle)*.64+Math.sin(angle)*portion.length*.5+settle,mix(0,1.02-i*.02,release));
      portion.root.rotation.set(0,release*(.07-i*.065),angle);
      portion.root.scale.y=1;
      const contact=depth*(1-depth)*4;
      const compression=.035*contact*(1-release);
      const bladeHeight=mix(1.69,boardY+.006,depth);
      const kerf=.07*depth*(1-release);
      loin.deform(portion,compression,bladeHeight-restY,kerf);
      if(t>=.74)completed++;
    }
    let cutDepth=0;
    if(p<.12){
      const t=clamp(p/.12,0,1),lift=smooth(0,.38,t),travel=smooth(.3,1,t);
      knife.position.set(mix(cleaverRest.x,loin.cutPositions[0],travel),mix(cleaverRest.y,2.15,lift)-.46*smooth(.65,1,t),mix(cleaverRest.z,.9,travel));
      knife.rotation.set(mix(cleaverRest.pitch,-.035,lift),0,-Math.PI/2*(1-smooth(0,.45,t)));
    }else if(p<.84){
      const cycle=clamp(Math.floor((p-.12)/.24),0,2),t=clamp((p-(.12+cycle*.24))/.24,0,1);
      const previous=cycle===0?loin.cutPositions[0]:loin.cutPositions[cycle-1];
      const x=mix(previous,loin.cutPositions[cycle],smooth(0,.1,t));
      cutDepth=smooth(.12,.68,t);const up=smooth(.76,1,t);
      // A broad cleaver presses down with a short forward draw. The thick spine
      // opens the kerf while the thin ground edge stops just above the board.
      const draw=smooth(.12,.64,t);
      const y=mix(mix(1.69,boardY+.006,cutDepth),1.69,up);
      const z=mix(.9,1.08,draw)-up*.18;
      knife.position.set(x,y,z);knife.rotation.set(-.035*(1-cutDepth),0,0);
    }else{
      const t=smooth(.84,.97,p),travel=smooth(0,.67,t),lower=smooth(.67,1,t);
      // Clear the remaining loin before turning and lowering the broad blade.
      knife.position.set(mix(.26,cleaverRest.x,travel),mix(mix(1.69,2.05,smooth(0,.2,t)),cleaverRest.y,lower),mix(.9,cleaverRest.z,travel));
      knife.rotation.set(cleaverRest.pitch*lower,0,-Math.PI/2*lower);
    }
    const end=smooth(.84,1,p);
    // Internal fat rims stay inside the whole cut until that cut opens.
    for(const portion of loin.segments)for(const rim of portion.rims){const cut=loin.cutPositions.indexOf(rim.cut);rim.mesh.visible=cut<0||p>.12+cut*.24+.24*.7;}
    loin.remaining.root.position.x=loin.remaining.center-end*.5;
    for(const {shadow,portion}of contacts){const fallen=Math.sin(portion.root.rotation.z);shadow.position.x=portion.root.position.x;shadow.position.z=portion.root.position.z;shadow.scale.set(portion.length+fallen*1.1+.28,1.8,1);}
    camera.position.set(mix(7.4,6.8,p),mix(5.8,7.0,end),mix(10,9.4,p));camera.lookAt(0,.45,0);
    display.rotation.y=mix(-.1,.035,p);
    container.dataset.cuttingProgress=p.toFixed(3);container.dataset.completedCuts=String(completed);container.dataset.knifeHeight=knife.position.y.toFixed(3);container.dataset.cutDepth=cutDepth.toFixed(3);container.dataset.phase=String(phase);
    container.dataset.sliceSeparation=loin.slices.map(s=>(s.root.position.x-s.center).toFixed(3)).join(',');
    stage.invalidate();onProgress(p,phase,completed);
  };
  let tween;
  if(!reducedMotion){
    const top=()=>root.closest('.cutting-page')?0:(document.querySelector('.header')?.getBoundingClientRect().height||0);
    tween=gsap.to(state,{progress:1,ease:'none',onUpdate:()=>renderProgress(state.progress),scrollTrigger:{trigger:root,start:()=>`top ${top()}`,end:'bottom bottom',scrub:.55,invalidateOnRefresh:true,onRefresh:self=>{root.dataset.scrollStart=self.start.toFixed(1);root.dataset.scrollEnd=self.end.toFixed(1);}}});
    ScrollTrigger.refresh();
  }
  const seek=(p)=>{
    const value=clamp(p,0,1);renderProgress(value);
    if(tween?.scrollTrigger){const trigger=tween.scrollTrigger;window.scrollTo({top:mix(trigger.start,trigger.end,value),behavior:'instant'});tween.progress(value);}
  };
  renderProgress(tween?.scrollTrigger?.progress||0);
  root.dataset.cuttingReady='true';container.dataset.sceneState='ready';
  window.addEventListener('pagehide',()=>tween?.scrollTrigger?.kill(),{once:true});
  return {...stage,seek};
}
