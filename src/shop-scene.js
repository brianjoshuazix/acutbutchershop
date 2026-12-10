import * as T from 'three';
import gsap from 'gsap';
import { createStage } from './stage.js';
import { box,place,material,sign,createDisplayCase,createBoard,createCleaver,createSandwich,woodMaterial,palette } from './models.js';

export const shopStops={
  entrance:{title:'Your neighborhood butcher.',tag:'2453 SANTA MONICA BLVD',description:'Find us on Santa Monica Blvd. Step inside for fresh cuts, a sandwich, and advice from the people behind the counter.',position:[.8,.3,3.5],action:'Get directions',link:'https://maps.google.com/?q=2453+Santa+Monica+Blvd+Santa+Monica+CA+90404'},
  counter:{title:'The good stuff, on display.',tag:'THE BUTCHER’S COUNTER',description:'Explore the shop’s beef, pork, lamb, poultry, and house-made favorites. Butcher shop hours: Tuesday–Sunday, 10 am–5 pm.',position:[-1.9,1.45,.2],action:'Explore the cuts',link:'#craft'},
  sandwiches:{title:'Make it a lunch stop.',tag:'SANDWICHES & PICKUP',description:'Sandwiches are served Tuesday–Sunday, 10 am–4 pm. Browse the shop’s menu, then order for pickup through Toast.',position:[2.7,1.2,-1.3],action:'Open the menu',menu:true},
  parking:{title:'There’s room out back.',tag:'PARKING & ALLEY ACCESS',description:'Tandem parking is behind the shop. Enter the alley from Chelsea Ave. Metered parking is also available in front on Santa Monica Blvd.',position:[2.3,.3,-5.6],action:'Get directions',link:'https://maps.google.com/?q=2453+Santa+Monica+Blvd+Santa+Monica+CA+90404'},
};

export function initShopScene(container,{reducedMotion=false,openMenu}={}){
  const stage=createStage(container,{background:0xe7e2d7,position:[12,14,17],target:[0,0,-.8],size:16.5,minWidth:17});
  const {scene,camera,controls,callbacks}=stage;
  const world=new T.Group();scene.add(world);
  const cream=material(0xf0e9dc),ink=material(palette.ink),red=material(palette.red),stone=material(0xbdb7aa),wood=woodMaterial();
  // An intentionally illustrative cutaway: no measured interior plan exists in the source.
  place(world,box(12,.35,16,stone,.15),0,-.5,-.8);
  place(world,box(9,.2,8,cream),0,-.2,-.3);
  const tileDark=material(0xc4beb0),tileLight=material(0xe8e2d6);
  for(let x=0;x<12;x++)for(let z=0;z<10;z++)place(world,box(.73,.025,.73,(x+z)%2?tileDark:tileLight,0),-4.1+x*.75,-.08,-3.68+z*.75);
  place(world,box(9,3.4,.2,cream),0,1.55,-4.2);
  place(world,box(.2,2.15,8,cream),-4.5,.95,-.3);
  place(world,box(.2,.72,8,cream),4.5,.25,-.3);
  place(world,box(9,.12,.3,red),0,3.28,-4.2);
  // Dark tile backsplash and wall rails.
  place(world,box(8.7,1.12,.035,material(0x333b36)),0,1.1,-4.07);
  for(let x=-4.1;x<4.3;x+=.48)place(world,box(.012,1.1,.025,material(0x677068),0),x,1.1,-4.04);
  for(const y of [.68,1.05,1.42])place(world,box(8.7,.012,.025,material(0x677068),0),0,y,-4.03);
  place(world,sign('A CUT ABOVE',4.9,1.1,{background:'#f0e9dc',color:'#7d1d27',subtitle:'BUTCHER SHOP  ·  SANTA MONICA'}),-.5,2.45,-4.07);
  const originalLogo=new T.TextureLoader().load('/assets/logo.gif',stage.invalidate);originalLogo.colorSpace=T.SRGBColorSpace;
  place(world,new T.Mesh(new T.PlaneGeometry(.85,.9),new T.MeshBasicMaterial({map:originalLogo})),3.5,2.44,-4.06);
  const display=place(world,createDisplayCase(5.1),-1.45,0,.1);
  const sideCase=place(world,createDisplayCase(2.4),-3.1,0,-1.8);sideCase.rotation.y=Math.PI/2;
  // Back worktable and butcher's block with steel cleaver.
  place(world,box(4.1,.14,1.2,wood),-1.65,.93,-3.1);
  for(const x of [-3.45,.15])for(const z of [-3.53,-2.67])place(world,box(.1,.85,.1,ink),x,.45,z);
  const board=place(world,createBoard(),-1.6,1.03,-3.1);board.scale.setScalar(.5);
  const cleaver=place(world,createCleaver(),-1.6,1.16,-3.1);cleaver.scale.setScalar(.32);
  place(world,box(2.2,1,1.2,red),2.8,.45,-1.9);
  place(world,box(2.35,.13,1.35,wood),2.8,1.03,-1.9);
  const sandwich=place(world,createSandwich(),2.7,1.15,-1.9);sandwich.scale.setScalar(.43);
  place(world,sign('LUNCH, A CUT ABOVE',1.8,.65,{background:'#22231f',color:'#f2efe7'}),2.8,.55,-1.28);
  const menuBoard=place(world,box(1.3,1.3,.07,ink),2.6,2.37,-4.06);
  place(world,sign('SANDWICHES',1.2,.4,{background:'#22231f',color:'#f2efe7',subtitle:'TUES–SUN  10–4'}),2.6,2.4,-4.01);
  // Wall shelf, jars, paper rolls, and pendant lights.
  place(world,box(2.6,.09,.45,wood),-2.7,2.15,-3.85);
  for(let i=0;i<7;i++){const jar=new T.Mesh(new T.CylinderGeometry(.1,.1,.3,12),material(i%2?0x9d6744:0x9d9c77));place(world,jar,-3.8+i*.35,2.35,-3.75);place(world,box(.19,.04,.19,ink),-3.8+i*.35,2.52,-3.75);}
  for(const x of [-2.6,.1,2.8]){
    const lamp=new T.Mesh(new T.ConeGeometry(.42,.3,24,1,true),material(0x2c4b40,{side:T.DoubleSide}));place(world,lamp,x,3.45,-.1);
    place(world,new T.Mesh(new T.CylinderGeometry(.018,.018,.6,8),ink),x,3.9,-.1);
    const bulb=new T.Mesh(new T.SphereGeometry(.1,12,8),new T.MeshStandardMaterial({color:0xffdca8,emissive:0xffbb66,emissiveIntensity:1.2}));place(world,bulb,x,3.28,-.1);
  }
  // Low front facade keeps the cutaway readable from the visitor's viewpoint.
  for(const x of [-3,3]){place(world,box(2.8,.65,.16,red),x,.25,3.65);place(world,box(2.8,.11,.25,wood),x,.62,3.65);}
  for(const x of [-4.4,-1.55,1.55,4.4])place(world,box(.12,1.65,.14,ink),x,.8,3.65);
  const awning=place(world,box(3.35,.13,1.0,red),0,2.15,3.8);awning.rotation.x=.06;
  place(world,sign('A CUT ABOVE',2.9,.45,{background:'#7d1d27',color:'#f2efe7'}),0,2.13,4.31);
  place(world,box(1.65,.04,1.1,ink),0,-.04,3.2);
  // Front street and rear parking illustrate the verified access information.
  place(world,box(12,.03,2,material(0x777c78)),0,-.3,5.9);
  for(let x=-5;x<5;x+=2.2)place(world,box(1.1,.012,.055,cream),x,-.27,6.2);
  const street=place(world,sign('SANTA MONICA BLVD',7.4,1.0,{background:'#777c78',color:'#ffffff'}),0,-.27,5.6);street.rotation.x=-Math.PI/2;
  place(world,box(10,.025,2.7,material(0xc4beaf)),0,-.26,-5.8);
  for(let x=-3.8;x<4.5;x+=2.2){place(world,box(.035,.02,2,cream),x,-.23,-5.8);place(world,box(1.9,.02,.035,cream),x+1,-.23,-6.8);}
  const parkingSign=place(world,sign('REAR PARKING',4.1,.7,{background:'#c4beaf',color:'#5c6059'}),-.7,-.2,-5.9);parkingSign.rotation.x=-Math.PI/2;
  // Miniature car, a potted tree, and the accessible entry path.
  const car=new T.Group();place(car,box(.95,.35,1.7,material(0x748d84),.15),0,.23,0);place(car,box(.75,.3,.85,material(0x405954),.12),0,.52,-.08);
  for(const x of [-.47,.47])for(const z of [-.5,.5]){const tire=new T.Mesh(new T.CylinderGeometry(.18,.18,.12,14),ink);tire.rotation.z=Math.PI/2;place(car,tire,x,.1,z);}place(world,car,3.2,-.15,-5.8);
  const pot=new T.Mesh(new T.CylinderGeometry(.25,.19,.5,12),material(0x987551));place(world,pot,-4.85,0,3.3);
  place(world,new T.Mesh(new T.CylinderGeometry(.045,.05,1,8),wood),-4.85,.65,3.3);
  for(const p of [[-.1,1.3,0],[.18,1.55,.08],[-.15,1.7,-.05]]){const leaves=new T.Mesh(new T.IcosahedronGeometry(.4,1),material(0x52674c));place(world,leaves,-4.85+p[0],p[1],3.3+p[2]);}
  const markerNodes=new Map();
  for(const [id,stop] of Object.entries(shopStops)){
    const button=document.createElement('button');button.type='button';button.className='map-pin';button.dataset.stop=id;button.setAttribute('aria-label',stop.tag);button.innerHTML='<span>+</span><span class="map-pin-label"></span>';button.querySelector('.map-pin-label').textContent={entrance:'COME ON IN',counter:'THE COUNTER',sandwiches:'LUNCH & PICKUP',parking:'REAR PARKING'}[id];
    container.querySelector('.map-markers').append(button);markerNodes.set(id,button);
    button.addEventListener('pointerdown',e=>e.stopPropagation());button.addEventListener('click',()=>selectStop(id));
  }
  const action=document.querySelector('#map-stop-action');
  action.onclick=null;
  let selected='entrance';
  function selectStop(id){
    selected=id;const stop=shopStops[id];
    document.querySelector('#map-stop-title').textContent=stop.title;document.querySelector('#map-stop-tag').textContent=stop.tag;document.querySelector('#map-stop-description').textContent=stop.description;
    action.textContent=stop.action;action.href=stop.link||'#sandwiches';action.dataset.menu=String(!!stop.menu);
    if(stop.link?.startsWith('https')){action.target='_blank';action.rel='noopener';}else{action.removeAttribute('target');action.removeAttribute('rel');}
    document.querySelectorAll('[data-map-stop]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapStop===id)));
    markerNodes.forEach((button,key)=>button.setAttribute('aria-pressed',String(key===id)));container.dataset.activeStop=id;stage.invalidate();
  }
  action.addEventListener('click',event=>{if(action.dataset.menu==='true'){event.preventDefault();openMenu({currentTarget:action});}});
  document.querySelectorAll('[data-map-stop]').forEach(b=>b.addEventListener('click',()=>selectStop(b.dataset.mapStop)));
  const vector=new T.Vector3();
  callbacks.add(()=>{
    const w=container.clientWidth,h=container.clientHeight;
    markerNodes.forEach((button,id)=>{vector.fromArray(shopStops[id].position);vector.y+=.65;vector.project(camera);button.style.left=`${(vector.x*.5+.5)*w}px`;button.style.top=`${(-vector.y*.5+.5)*h}px`;button.hidden=vector.z>1||Math.abs(vector.x)>1||Math.abs(vector.y)>1;});
  });
  let cameraTween,targetTween;
  const moveCamera=(position,target)=>{
    cameraTween?.kill();targetTween?.kill();
    if(reducedMotion){camera.position.set(...position);controls.target.set(...target);controls.update();return;}
    cameraTween=gsap.to(camera.position,{x:position[0],y:position[1],z:position[2],duration:1.1,ease:'power2.inOut'});
    targetTween=gsap.to(controls.target,{x:target[0],y:target[1],z:target[2],duration:1.1,ease:'power2.inOut'});
  };
  controls.addEventListener('start',()=>{cameraTween?.kill();targetTween?.kill();});
  document.querySelector('#map-reset').addEventListener('click',()=>moveCamera([12,14,17],[0,0,-.8]));
  document.querySelector('#map-top').addEventListener('click',()=>moveCamera([0,24,.01],[0,0,-.8]));
  selectStop('entrance');controls.saveState();
  return stage;
}
