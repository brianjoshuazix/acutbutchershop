import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp=T.MathUtils.clamp;
function canvasTexture(draw,size=512){const canvas=document.createElement('canvas');canvas.width=canvas.height=size;draw(canvas.getContext('2d'),size);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;}
function hash(x,y){const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);}
function physical(color,extra={}){return new T.MeshPhysicalMaterial({color,roughness:.53,...extra});}
function mesh(geometry,material){const object=new T.Mesh(geometry,material);object.castShadow=true;object.receiveShadow=true;return object;}

export function createWorkingBoard(){
  const grain=canvasTexture((c,n)=>{
    const pixels=c.createImageData(n,n);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=(y*n+x)*4,wave=Math.sin(y*.19+Math.sin(x*.009)*5+Math.sin(x*.029)*.5),fine=Math.sin(y*2.5+x*.014)*1.5;
      const plank=Math.floor(y/128)%2?3:-3,noise=(hash(x,y)-.5)*9;
      pixels.data[i]=clamp(88+wave*5+fine+noise+plank,0,255);pixels.data[i+1]=clamp(51+wave*3+fine+noise+plank,0,255);pixels.data[i+2]=clamp(29+wave*2+noise+plank,0,255);pixels.data[i+3]=255;
    }c.putImageData(pixels,0,0);
    for(let i=0;i<350;i++){const x=(i*137.7)%n,y=(i*97.3)%n;c.strokeStyle=i%3?'rgba(225,194,143,.13)':'rgba(20,10,4,.18)';c.lineWidth=.45;c.beginPath();c.moveTo(x,y);c.lineTo(x+18+(i%40),y+(i%23)-11);c.stroke();}
  },1024);
  grain.anisotropy=8;
  const wood=physical(0xffffff,{map:grain,bumpMap:grain,bumpScale:.018,roughness:.68,clearcoat:.05});
  const group=new T.Group();group.name='Worn walnut butcher board';
  const slab=mesh(new RoundedBoxGeometry(7.6,.36,4.5,5,.12),wood);slab.position.y=0;group.add(slab);
  const inset=new T.MeshStandardMaterial({color:0x281b13,roughness:.96});
  for(const x of [-3.54,3.54]){const line=mesh(new RoundedBoxGeometry(.018,.008,3.94,2,.006),inset);line.position.set(x,.18,0);group.add(line);}
  for(const z of [-1.97,1.97]){const line=mesh(new RoundedBoxGeometry(7.1,.008,.018,2,.006),inset);line.position.set(0,.18,z);group.add(line);}
  // Small countertop details give the scene a physical sense of scale.
  const pepper=new T.MeshStandardMaterial({color:0x29201a,roughness:.88});
  const salt=physical(0xe8e3d5,{roughness:.6,clearcoat:.12});
  for(let i=0;i<35;i++){
    const isSalt=i%3!==0,r=isSalt?.014+hash(i,7)*.018:.025+hash(i,8)*.013;
    const grain=mesh(isSalt?new T.BoxGeometry(r,r*.6,r*.8):new T.IcosahedronGeometry(r,1),isSalt?salt:pepper);
    grain.position.set(-2.6+hash(i,2)*1.3,.19+r*.4,.9+hash(i,3)*.55);grain.rotation.set(hash(i,4),hash(i,5)*3,hash(i,6));group.add(grain);
  }
  const herb=new T.Group();herb.position.set(-2.65,.21,-1.1);herb.rotation.y=.35;
  const stem=mesh(new T.CylinderGeometry(.009,.014,1.35,6),new T.MeshStandardMaterial({color:0x5a5433,roughness:.9}));stem.rotation.z=-Math.PI/2;herb.add(stem);
  const leafMaterial=physical(0x34482a,{roughness:.72});
  for(let i=0;i<14;i++)for(const sign of [-1,1]){const leaf=mesh(new T.SphereGeometry(1,6,4),leafMaterial);leaf.scale.set(.14,.014,.027);leaf.position.set(-.58+i*.085,.018,sign*.075);leaf.rotation.y=sign*-.67;herb.add(leaf);}
  group.add(herb);return group;
}

function profile(){
  const s=new T.Shape();s.moveTo(-.81,-.39);
  s.bezierCurveTo(-.98,-.06,-.87,.37,-.6,.55);
  s.bezierCurveTo(-.31,.78,.34,.73,.63,.49);
  s.bezierCurveTo(.95,.3,.96,-.14,.68,-.4);
  s.bezierCurveTo(.37,-.63,-.45,-.66,-.81,-.39);
  return s;
}

// The outer surface is shaded in continuous anatomical coordinates. This avoids
// stretching or repeating a steak photograph along the length of the loin.
function loinSurface(micro,exteriorMap){
  const material=physical(0xffffff,{map:exteriorMap,bumpMap:micro,bumpScale:.016,roughness:.58,clearcoat:.09,clearcoatRoughness:.4});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTissue;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTissue=vec3(position.xy,uv.x*3.4-1.7);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vTissue;
      float tissueHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float tissueNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(tissueHash(i),tissueHash(i+vec3(1,0,0)),f.x),mix(tissueHash(i+vec3(0,1,0)),tissueHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(tissueHash(i+vec3(0,0,1)),tissueHash(i+vec3(1,0,1)),f.x),mix(tissueHash(i+vec3(0,1,1)),tissueHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    `).replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=vTissue;
      float broad=tissueNoise(p*vec3(5.,7.,2.));
      float fine=tissueNoise(p*vec3(70.,95.,32.));
      float mottling=tissueNoise(p*vec3(25.,29.,18.));
      float fibers=.5+.5*sin(p.x*230.+p.y*94.+tissueNoise(p*12.)*9.);
      vec3 flesh=mix(vec3(.065,.006,.011),vec3(.21,.025,.035),broad*.65+mottling*.35);
      flesh*=.8+.25*fine+.12*fibers;
      // The irregular fat cap wraps the upper shoulder, with fine connective seams.
      float fatBoundary=.40+.06*sin(p.z*4.5)+.036*sin(p.x*17.)+.07*(mottling-.5);
      float cap=smoothstep(fatBoundary-.035,fatBoundary+.035,p.y);
      float seam=1.-smoothstep(.007,.019,abs(p.y-(-.15+.15*sin(p.x*2.7)+.028*sin(p.z*5.))));
      seam*=smoothstep(.1,.65,p.x)*.7;
      vec3 fat=mix(vec3(.29,.16,.08),vec3(.61,.44,.27),broad*.5+fine*.3+mottling*.2);
      diffuseColor.rgb*=mix(flesh,fat,max(cap,seam));
      vec2 exteriorUV=vec2(.47+.13*clamp((p.z+1.7)/3.4,0.,1.),.49+.19*clamp((p.x+1.)/2.,0.,1.));
      vec3 weatheredCap=texture2D(map,exteriorUV).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,weatheredCap*.5,cap*.84);
    `).replace('#include <map_fragment>','').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(mottling-.5)*.24+cap*.08,.32,.85);');
  };
  material.customProgramCacheKey=()=> 'ribeye-tissue-v3';return material;
}

function contour(x,y,globalX){
  const factor=1+.026*Math.sin(globalX*3.3)+.012*Math.sin(globalX*9.1);
  const angle=Math.atan2(y,x),ripple=1+.011*Math.sin(angle*13+globalX*2)+.006*Math.cos(angle*23-globalX*5);
  return [x*factor*ripple,y*factor*ripple+.008*Math.sin(globalX*7)];
}
function rimGeometry(points,globalX,depth){
  const positions=[],normals=[],uvs=[];
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1];
    const thickness=p=>.012+.035*clamp((p.y+.2)/.85,0,1)+.007*Math.sin(Math.atan2(p.y,p.x)*7)**2;
    const ringPoint=(p,inner)=>{const f=inner?1-thickness(p)/.85:1.002;const [x,y]=contour(p.x*f,p.y*f,globalX);return [x,y,depth];};
    const outerA=ringPoint(a,false),outerB=ringPoint(b,false),innerA=ringPoint(a,true),innerB=ringPoint(b,true);
    for(const p of [outerA,innerA,outerB,outerB,innerA,innerB]){positions.push(...p);normals.push(0,0,depth>0?1:-1);uvs.push((p[0]+1)/2,(p[1]+.7)/1.5);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));return geo;
}

export async function createLoin({compact=false}={}){
  const loader=new T.TextureLoader();
  const results=await Promise.allSettled([loader.loadAsync('/assets/cut-face.webp'),loader.loadAsync('/assets/hero-ribeye-960.webp')]);
  if(results.some(result=>result.status==='rejected')){
    results.forEach(result=>{if(result.status==='fulfilled')result.value.dispose();});
    throw new Error('Unable to load the cutting textures');
  }
  const [faceMap,exteriorMap]=results.map(result=>result.value);
  for(const texture of [faceMap,exteriorMap]){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;}
  const micro=canvasTexture((c,n)=>{const img=c.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=125+Math.sin(x*1.9+Math.sin(y*.06)*3)*3+hash(x,y)*24,i=(y*n+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;}c.putImageData(img,0,0);});
  micro.colorSpace=T.NoColorSpace;micro.wrapS=micro.wrapT=T.RepeatWrapping;micro.repeat.set(3,2);
  const face=physical(0xf1d5ce,{map:faceMap,bumpMap:micro,bumpScale:.008,roughness:.43,clearcoat:.22,clearcoatRoughness:.28});
  const side=loinSurface(micro,exteriorMap);
  const fat=physical(0xe0c6aa,{bumpMap:micro,bumpScale:.012,roughness:.48,clearcoat:.12,side:T.DoubleSide});
  const group=new T.Group();group.name='Sculpted ribeye with continuous fat cap and fresh cut faces';
  const segments=[],spans=[[-1.7,.26],[.26,.74],[.74,1.22],[1.22,1.7]],shape=profile(),points=shape.getSpacedPoints(compact?80:120);
  for(let index=0;index<spans.length;index++){
    const [start,end]=spans[index],length=end-start;
    const uv={
      generateTopUV(g,vertices,a,b,c){return[a,b,c].map(i=>new T.Vector2(.38+(vertices[i*3]+1)/2*.4,.3+(vertices[i*3+1]+.65)/1.42*.45));},
      generateSideWallUV(g,vertices,a,b,c,d){return[a,b,c,d].map(i=>new T.Vector2((vertices[i*3+2]+start+1.7)/3.4,(vertices[i*3+1]+.65)/1.42));},
    };
    const geometry=new T.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,steps:Math.ceil(length*(compact?12:18)),curveSegments:compact?32:48,UVGenerator:uv});geometry.translate(0,0,-length/2);
    const sculpt=geometry.attributes.position;
    for(let v=0;v<sculpt.count;v++){const globalX=sculpt.getZ(v)+(start+end)/2;const [x,y]=contour(sculpt.getX(v),sculpt.getY(v),globalX);sculpt.setX(v,x);sculpt.setY(v,y);}
    geometry.computeVertexNormals();
    const body=mesh(geometry,[face,side]);body.rotation.y=Math.PI/2;
    const portion=new T.Group();portion.name=index===0?'Remaining loin':`Portion ${4-index}`;portion.add(body);
    const rims=[];
    for(const [globalX,depth]of [[start,-length/2-.0006],[end,length/2+.0006]]){const rim=mesh(rimGeometry(points,globalX,depth),fat);rim.rotation.y=Math.PI/2;rim.visible=globalX===-1.7||globalX===1.7;portion.add(rim);rims.push({mesh:rim,cut:globalX});}
    portion.position.set((start+end)/2,.82,0);group.add(portion);
    const influence=new Float32Array(sculpt.count),compression=new Float32Array(sculpt.count);
    for(let v=0;v<sculpt.count;v++){influence[v]=Math.exp(-Math.pow((sculpt.getZ(v)+length/2)/.26,2));compression[v]=influence[v]*clamp((sculpt.getY(v)+.62)/1.35,0,1);}
    segments.push({root:portion,body,rims,start,end,center:(start+end)/2,length,geometry,restPositions:sculpt.array.slice(),influence,compression});
  }
  const deform=(portion,amount,cutHeight=2,kerf=0)=>{
    const key=`${amount.toFixed(4)}:${cutHeight.toFixed(3)}:${kerf.toFixed(4)}`;
    if(portion.deformKey===key)return;
    portion.deformKey=key;
    const pos=portion.geometry.attributes.position,rest=portion.restPositions;
    // Local compression just under the blade, fading out along the tissue.
    for(let v=0;v<pos.count;v++){
      const y=rest[v*3+1],z=rest[v*3+2],near=portion.influence[v];
      pos.setY(v,y-amount*portion.compression[v]);
      const opening=T.MathUtils.smoothstep(y,cutHeight,cutHeight+.12)*kerf*near;
      pos.setZ(v,z+opening);
    }
    pos.needsUpdate=true;
  };
  return {group,segments,remaining:segments[0],slices:[segments[3],segments[2],segments[1]],cutPositions:[1.22,.74,.26],deform};
}
