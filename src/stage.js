import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { disposeScene } from './models.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createStage(container,{background=0xebe6da,position=[8,7,9],target=[0,0,0],size=10,minWidth=0,shadows=true,exposure=1.2,environment=false,offsetX=0,ambientIntensity=2.2,keyIntensity=3.5,fillIntensity=1.6,environmentIntensity=.35}={}){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  let dirty=true,disposed=false,contextAvailable=true,visible=false,suspended=false,frame=0,lastTime=0;
  const callbacks=new Set(),onDispose=new Set(),onRestore=new Set();
  renderer.setClearColor(background);
  renderer.shadowMap.enabled=shadows;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;
  const scene=new T.Scene();
  let environmentTarget;
  const makeEnvironment=()=>{
    if(!environment)return;
    environmentTarget?.dispose();
    const generator=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
    environmentTarget=generator.fromScene(room,.04);scene.environment=environmentTarget.texture;scene.environmentIntensity=environmentIntensity;
    room.dispose();generator.dispose();
  };
  makeEnvironment();
  const camera=new T.OrthographicCamera(-size/2,size/2,size/2,-size/2,.1,100);
  camera.position.fromArray(position);camera.lookAt(...target);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.target.fromArray(target);controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;controls.enableZoom=false;
  controls.minPolarAngle=.02;controls.maxPolarAngle=Math.PI/2.1;controls.update();
  scene.add(new T.HemisphereLight(0xfff5df,0x746655,ambientIntensity));
  const key=new T.DirectionalLight(0xffefd7,keyIntensity);key.position.set(-5,12,7);key.castShadow=shadows;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12});key.shadow.normalBias=.045;key.shadow.bias=-.0001;scene.add(key);
  const fill=new T.DirectionalLight(0xd2e6ed,fillIntensity);fill.position.set(8,5,-5);scene.add(fill);
  renderer.domElement.setAttribute('aria-hidden','true');container.prepend(renderer.domElement);
  const canDraw=()=>!disposed&&contextAvailable&&visible&&!document.hidden&&!suspended;
  const schedule=()=>{if(!frame&&canDraw())frame=requestAnimationFrame(draw);};
  const invalidate=()=>{dirty=true;schedule();};
  const stop=()=>{cancelAnimationFrame(frame);frame=0;lastTime=0;};
  function draw(time){
    frame=0;if(!canDraw())return;
    const delta=lastTime?Math.min((time-lastTime)/1000,.05):1/60;lastTime=time;
    const moved=controls.enabled&&controls.update(delta);
    if(dirty||moved){
      dirty=false;camera.updateMatrixWorld();callbacks.forEach(fn=>fn());camera.updateMatrixWorld();renderer.render(scene,camera);
    }
    // OrbitControls emits change while damping settles; idle scenes need no loop.
    if(controls.enabled&&(controls.autoRotate||moved))schedule();else lastTime=0;
  }
  const resize=()=>{
    const w=container.clientWidth,h=container.clientHeight;if(!w||!h||disposed)return;
    const aspect=w/h,viewHeight=Math.max(size,minWidth/aspect);
    camera.left=-viewHeight*aspect/2;camera.right=viewHeight*aspect/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;
    if(offsetX&&w>900)camera.setViewOffset(w,h,-w*offsetX,0,w,h);else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    // Bound GPU fill cost on high-density and very large displays.
    renderer.setPixelRatio(Math.min(devicePixelRatio,w<700?1.25:1.5,Math.sqrt(1800000/(w*h))));
    renderer.setSize(w,h,false);invalidate();
  };
  const ro=new ResizeObserver(resize);ro.observe(container);resize();
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;if(visible)invalidate();else stop();
  },{rootMargin:'120px'});observer.observe(container);
  controls.addEventListener('change',invalidate);
  const visibility=()=>{if(document.hidden)stop();else invalidate();};
  document.addEventListener('visibilitychange',visibility);
  let previousState='ready';
  const ready=()=>{previousState='ready';if(contextAvailable)container.dataset.sceneState='ready';invalidate();};
  const status=container.querySelector('.scene-fallback,.cutting-loading'),originalStatus=status?.textContent;
  const contextLost=event=>{
    event.preventDefault();contextAvailable=false;stop();previousState=container.dataset.sceneState;
    container.classList.add('scene-unavailable');container.dataset.sceneState='unavailable';
    if(status)status.textContent='The 3D view is paused. Restoring the scene…';
  };
  const contextRestored=()=>{
    contextAvailable=true;makeEnvironment();onRestore.forEach(fn=>fn());
    container.classList.remove('scene-unavailable');container.dataset.sceneState=previousState;
    if(status)status.textContent=originalStatus;
    renderer.shadowMap.needsUpdate=true;invalidate();
  };
  renderer.domElement.addEventListener('webglcontextlost',contextLost);renderer.domElement.addEventListener('webglcontextrestored',contextRestored);
  const pageHide=event=>{if(event.persisted){suspended=true;stop();}else dispose();};
  const pageShow=()=>{suspended=false;invalidate();};
  const dispose=()=>{
    if(disposed)return;disposed=true;stop();ro.disconnect();observer.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',pageHide);window.removeEventListener('pageshow',pageShow);
    renderer.domElement.removeEventListener('webglcontextlost',contextLost);renderer.domElement.removeEventListener('webglcontextrestored',contextRestored);
    onDispose.forEach(fn=>fn());callbacks.clear();onDispose.clear();onRestore.clear();
    controls.dispose();disposeScene(scene);environmentTarget?.dispose();renderer.dispose();renderer.domElement.remove();
  };
  window.addEventListener('pagehide',pageHide);window.addEventListener('pageshow',pageShow);
  container.dataset.sceneState='ready';
  return {scene,camera,renderer,controls,callbacks,onDispose,onRestore,invalidate,ready,dispose,get disposed(){return disposed;}};
}
