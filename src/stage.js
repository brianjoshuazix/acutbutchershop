import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { disposeScene } from './models.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createStage(container,{background=0xebe6da,position=[8,7,9],target=[0,0,0],size=10,minWidth=0,shadows=true,exposure=1.2,environment=false,offsetX=0,ambientIntensity=2.2,keyIntensity=3.5,fillIntensity=1.6,environmentIntensity=.35}={}){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  let dirty=true,disposed=false,contextAvailable=true,frame=0;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(background);
  renderer.shadowMap.enabled=shadows;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;
  const scene=new T.Scene();
  let environmentTarget;
  if(environment){const generator=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();environmentTarget=generator.fromScene(room,.04);scene.environment=environmentTarget.texture;scene.environmentIntensity=environmentIntensity;room.dispose();generator.dispose();}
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
  const resize=()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;const a=w/h,viewHeight=Math.max(size,minWidth/a);camera.left=-viewHeight*a/2;camera.right=viewHeight*a/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;if(offsetX&&w>900)camera.setViewOffset(w,h,-w*offsetX,0,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;renderer.render(scene,camera);};
  resize();const ro=new ResizeObserver(resize);ro.observe(container);
  const callbacks=new Set();
  const invalidate=()=>{dirty=true;};
  controls.addEventListener('change',invalidate);
  const draw=()=>{
    if(disposed)return;
    frame=requestAnimationFrame(draw);
    if(document.hidden||!contextAvailable)return;
    const bounds=container.getBoundingClientRect();
    if(bounds.bottom < -120 || bounds.top > innerHeight+120)return;
    controls.update();
    if(controls.autoRotate)dirty=true;
    if(dirty){dirty=false;callbacks.forEach(fn=>fn());renderer.render(scene,camera);}
  };
  frame=requestAnimationFrame(draw);
  document.addEventListener('visibilitychange',invalidate);
  const contextLost=e=>{e.preventDefault();contextAvailable=false;container.classList.add('scene-unavailable');container.dataset.sceneState='unavailable';};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  const dispose=()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('visibilitychange',invalidate);controls.dispose();disposeScene(scene);environmentTarget?.dispose();renderer.dispose();};
  window.addEventListener('pagehide',dispose,{once:true});
  container.dataset.sceneState='ready';
  return {scene,camera,renderer,controls,callbacks,invalidate,dispose};
}
