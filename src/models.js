import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Reusable, fully modeled assets. Dimensions are design units, not survey data.
export const palette={cream:0xf2efe7,ink:0x22231f,red:0x7d1d27,wood:0xa16b42,metal:0xb9c1c0,meat:0x962c3d,fat:0xf1d9bc};
export const material=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.65,...options});
export function box(w,h,d,mat,radius=.03){
  const geo=radius?new RoundedBoxGeometry(w,h,d,2,Math.min(radius,Math.min(w,h,d)/3)):new T.BoxGeometry(w,h,d);
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
export function place(parent,object,x=0,y=0,z=0){object.position.set(x,y,z);parent.add(object);return object;}
let seed=1923;
function random(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
function textureCanvas(width,height,draw){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;draw(canvas.getContext('2d'),width,height);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;}
export function woodMaterial(){
  const map=textureCanvas(512,512,(c,w,h)=>{
    c.fillStyle='#a8744b';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64){c.fillStyle=y%128?'#aa7952':'#b08158';c.fillRect(0,y,w,63);c.fillStyle='#705033';c.fillRect(0,y,w,2);}
    for(let i=0;i<450;i++){const y=random()*h;c.strokeStyle=`rgba(55,25,8,${random()*.15})`;c.lineWidth=random()*1.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(120,y+random()*10,360,y-random()*10,w,y+random()*5);c.stroke();}
  });
  return material(0xffffff,{map,roughness:.83});
}
export function labelTexture(text,{background='#f2efe7',color='#22231f',subtitle='',size=768}={}){
  return textureCanvas(size,size/2,(c,w,h)=>{
    c.fillStyle=background;c.fillRect(0,0,w,h);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=`800 ${subtitle?110:148}px Arial`;c.fillText(text,w/2,subtitle?h*.36:h*.5,w*.9);
    if(subtitle){c.font='44px Arial';c.fillText(subtitle,w/2,h*.74,w*.9);}
  });
}
export function sign(text,width,height,options){return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:labelTexture(text,options),side:T.DoubleSide}));}
export function createBoard(){const group=new T.Group();group.name='End grain butcher block';const wood=woodMaterial();place(group,box(5.2,.26,3.35,wood,.13),0,.02,0);const groove=material(0x775032);for(const x of [-2.38,2.38])place(group,box(.025,.009,2.85,groove),x,.157,0);for(const z of [-1.44,1.44])place(group,box(4.76,.009,.025,groove),0,.157,z);return group;}
function steakOutline(){const shape=new T.Shape();shape.moveTo(-.95,-.6);shape.bezierCurveTo(-1.25,-.05,-.95,.75,-.35,.85);shape.bezierCurveTo(.2,1,1.15,.8,1.2,.15);shape.bezierCurveTo(1.3,-.45,.75,-.9,.15,-.75);shape.bezierCurveTo(-.25,-.65,-.6,-.9,-.95,-.6);return shape;}
export function createSteak({detailed=false}={}){
  const group=new T.Group();group.name='Marbled ribeye';
  const outline=steakOutline();
  const fat=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.34,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.06,bevelThickness:.05,curveSegments:32}),material(detailed?0x7d2634:palette.fat,{roughness:.49}));
  fat.rotation.x=-Math.PI/2;fat.castShadow=true;fat.receiveShadow=true;group.add(fat);
  const map=textureCanvas(768,768,(c,w,h)=>{
    c.fillStyle='#922d3e';c.fillRect(0,0,w,h);
    for(let i=0;i<5500;i++){c.fillStyle=`rgba(${random()>.5?'54,6,18':'226,96,109'},${random()*.22})`;c.fillRect(random()*w,random()*h,random()*9+1,random()*3+1);}
    for(let i=0;i<65;i++){const x=random()*w,y=random()*h;c.strokeStyle=i%4?'#e9c8b4':'#f3dccc';c.globalAlpha=.55+random()*.4;c.lineWidth=i%4?1.5+random()*3:5+random()*5;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+40,y+50,x-70,y+130,x+random()*100-30,y+210);c.stroke();}
    c.globalAlpha=1;c.strokeStyle='#f1d3bc';c.lineWidth=18;c.beginPath();c.moveTo(550,30);c.bezierCurveTo(260,140,600,300,590,480);c.stroke();
  });
  const geo=new T.ShapeGeometry(outline,48);geo.computeBoundingBox();
  const uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+1.4)/2.8,(pos.getY(i)+1.2)/2.4);
  const face=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:detailed ? .6 : .47,side:T.DoubleSide}));face.scale.setScalar(detailed?1:.94);face.rotation.x=-Math.PI/2;face.position.y=.398;group.add(face);
  if(detailed){const points=outline.getPoints(90).map(p=>new T.Vector3(p.x,.365,-p.y));points.push(points[0].clone());const edge=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),110,.035,8,false),material(0xe9ceaf,{roughness:.65}));group.add(edge);}
  group.rotation.y=-.22;return group;
}
export function createCleaver(){
  const group=new T.Group();group.name='Steel butcher cleaver';
  const bladeShape=new T.Shape();bladeShape.moveTo(-.76,-.47);bladeShape.lineTo(.73,-.47);bladeShape.lineTo(.76,.45);bladeShape.quadraticCurveTo(-.45,.55,-.8,.33);bladeShape.lineTo(-.76,-.47);
  const hole=new T.Path();hole.absarc(-.57,.26,.065,0,Math.PI*2,true);bladeShape.holes.push(hole);
  const blade=new T.Mesh(new T.ExtrudeGeometry(bladeShape,{depth:.045,bevelEnabled:true,bevelSegments:2,bevelSize:.025,bevelThickness:.018}),material(0xc8d0d0,{metalness:.9,roughness:.23}));
  blade.castShadow=true;group.add(blade);
  const handle=place(group,box(.32,1.2,.15,material(0x30251f),.08),.56,1,.025);handle.rotation.z=-.05;
  const rivet=material(0xd2c7af,{metalness:.8,roughness:.3});
  for(const y of [.67,1,1.34]){const r=new T.Mesh(new T.CylinderGeometry(.036,.036,.16,12),rivet);r.rotation.x=Math.PI/2;place(group,r,.56,y,.025);}
  group.rotation.x=-Math.PI/2;group.rotation.z=-.65;return group;
}
export function createSausages(){
  const group=new T.Group();group.name='House-made sausage links';
  const skin=material(0xb77752,{roughness:.48});
  for(let i=0;i<3;i++){
    const points=[];for(let j=0;j<=12;j++){const t=j/12;points.push(new T.Vector3((t-.5)*1.9,.13+Math.sin(t*Math.PI)*.04,Math.sin(t*Math.PI)*.3));}
    const sausage=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),28,.16,10,false),skin);sausage.castShadow=true;
    const link=new T.Group();link.add(sausage);
    for(const p of [points[0],points.at(-1)]){const tip=new T.Mesh(new T.SphereGeometry(.09,8,6),skin);tip.scale.set(.7,.7,1.2);tip.position.copy(p);link.add(tip);}
    link.rotation.y=(i-1)*.18;place(group,link,.04*i,0,(i-1)*.48);
  }return group;
}
export function createSandwich(){
  const group=new T.Group();group.name='Baguette sandwich';
  const bread=material(0xc48b43,{roughness:.87}),crumb=material(0xf1d6a0),beef=material(0x713b37),greens=material(0x4e6837),cheese=material(0xf0dba0);
  const bunGeometry=new T.CapsuleGeometry(.45,1.8,8,24);
  const bottom=new T.Mesh(bunGeometry,bread);bottom.rotation.z=Math.PI/2;bottom.scale.z=.55;place(group,bottom,0,.22,0);
  place(group,box(2.5,.1,.76,crumb,.05),0,.4,0);
  for(let i=0;i<9;i++){const fold=box(.45,.16,.76,beef,.07);fold.rotation.y=(random()-.5)*.6;fold.rotation.z=(random()-.5)*.15;place(group,fold,-1.05+i*.26,.55,0);}
  for(let i=0;i<7;i++){const leaf=new T.Mesh(new T.SphereGeometry(.22,8,5),greens);leaf.scale.set(1,.15,1);place(group,leaf,-.9+i*.3,.68,(i%2?.28:-.28));}
  const slice=place(group,box(2.35,.045,.8,cheese),0,.71,0);slice.rotation.y=.04;
  const top=new T.Mesh(bunGeometry,bread);top.rotation.z=Math.PI/2;top.scale.z=.7;place(group,top,0,.93,0);
  for(let i=0;i<5;i++){const score=place(group,box(.05,.025,.6,crumb),-.8+i*.4,1.29,0);score.rotation.y=-.35;}
  for(let i=0;i<35;i++){const sesame=new T.Mesh(new T.SphereGeometry(.022,6,4),crumb);sesame.scale.set(.5,.5,1.7);place(group,sesame,(random()-.5)*2,1.33+(random()-.5)*.07,(random()-.5)*.35);}
  group.rotation.y=-.2;return group;
}
export function createRosemary(){
  const group=new T.Group();group.name='Rosemary';const green=material(0x4b5e3a);
  const stem=new T.Mesh(new T.CylinderGeometry(.012,.018,1.4,6),material(0x6a6540));stem.rotation.z=Math.PI/2;group.add(stem);
  for(let i=0;i<16;i++){for(const side of [-1,1]){const leaf=new T.Mesh(new T.SphereGeometry(.09,6,4),green);leaf.scale.set(1.5,.18,.35);leaf.rotation.y=side*.7;place(group,leaf,-.6+i*.08,0,side*.09);}}
  return group;
}
export function createMeatTray(){
  const group=new T.Group();const tray=box(1.15,.06,.75,material(0xe7e2d7),.06);group.add(tray);
  for(let i=0;i<2;i++){const steak=createSteak();steak.scale.setScalar(.29);place(group,steak,(i-.5)*.5,.04,0);}
  return group;
}
export function createDisplayCase(length=5){
  const group=new T.Group();group.name='Glass butcher display counter';
  const black=material(palette.ink),steel=material(0x9ca6a2,{metalness:.65,roughness:.32});
  place(group,box(length,.65,1.15,black),0,.34,0);
  place(group,box(length+.08,.08,1.2,steel),0,.72,0);
  const glass=material(0xc8ece5,{transparent:true,opacity:.18,metalness:.05,roughness:.08,depthWrite:false});
  const pane=place(group,box(length,.65,.035,glass,0),0,1.07,.5);pane.rotation.x=.2;
  place(group,box(length,.035,.8,glass,0),0,1.4,.07);
  for(const x of [-length/2,length/2]){place(group,box(.035,.7,.035,steel),x,1.07,.43);place(group,box(.035,.7,.035,steel),x,1.07,-.42);}
  for(let i=0;i<Math.floor(length);i++)place(group,createMeatTray(),(i-(Math.floor(length)-1)/2)*1.05,.79,0);
  return group;
}
export function disposeScene(scene){
  const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(object=>{if(object.isLight)object.dispose();if(object.geometry)geometries.add(object.geometry);for(const mat of(Array.isArray(object.material)?object.material:object.material?[object.material]:[])){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
