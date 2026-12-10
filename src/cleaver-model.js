import * as T from 'three';

function mesh(geometry,material,name){
  const object=new T.Mesh(geometry,material);object.name=name;
  object.castShadow=true;object.receiveShadow=true;return object;
}

function brushedSteel(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const grain=Math.sin(y*13.17)*Math.sin(y*41.31+x*.07);
    const value=171+grain*10+Math.sin(y*2.7)*6,index=(y*512+x)*4;
    pixels.data[index]=pixels.data[index+1]=pixels.data[index+2]=value;pixels.data[index+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.NoColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.7,2);return map;
}

// Metal reflects actual studio panels, with the blade's thick spine and ground
// edge catching different parts of the environment as the cleaver turns.
function steelStudio(renderer){
  const room=new T.Scene();room.background=new T.Color(.13,.14,.15);
  const panels=[
    {size:[8,3],position:[4,5,2],intensity:2.4},
    {size:[2.2,8],position:[3.4,-1.7,-5.5],intensity:3.4},
    {size:[2,7],position:[-4,1,3],intensity:2.2},
    {size:[10,3],position:[0,-3,-6],intensity:.55},
    {size:[1,6],position:[3,0,-3],intensity:.5},
  ];
  for(const panel of panels){
    const material=new T.MeshBasicMaterial({color:new T.Color().setRGB(panel.intensity,panel.intensity,panel.intensity),side:T.DoubleSide,toneMapped:false});
    const light=new T.Mesh(new T.PlaneGeometry(...panel.size),material);light.position.fromArray(panel.position);light.lookAt(0,0,0);room.add(light);
  }
  const generator=new T.PMREMGenerator(renderer),target=generator.fromScene(room,.025);
  room.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});generator.dispose();return target;
}

function handleProfile(inset=0){
  const shape=new T.Shape();
  shape.moveTo(-.23,.87);
  shape.bezierCurveTo(-.45,.90,-.47,.80,-.62,.79);
  shape.bezierCurveTo(-.94,.75,-1.38,.78,-1.61,.84);
  shape.quadraticCurveTo(-1.73,.88,-1.68,1.10);
  shape.quadraticCurveTo(-1.66,1.20,-1.51,1.18);
  shape.bezierCurveTo(-1.18,1.13,-.71,1.09,-.42,1.11);
  shape.lineTo(-.23,1.08);shape.closePath();
  if(!inset)return shape;
  // Preserve the silhouette while leaving a visible steel tang around the scales.
  const points=shape.getPoints(64).map(p=>new T.Vector2(-.98+(p.x+.98)*(1-inset),.98+(p.y-.98)*(1-inset*2.6)));
  return new T.Shape(points);
}

function groundEdge(material){
  const positions=[];
  for(let i=0;i<64;i++){
    const a=-.30+i/64*2.53,b=-.30+(i+1)/64*2.53;
    const height=x=>.010*Math.pow((x-.96)/1.27,2);
    for(const sign of [-1,1]){
      const topA=[a,.142,sign*.037],topB=[b,.142,sign*.037];
      const edgeA=[a,height(a),sign*.0015],edgeB=[b,height(b),sign*.0015];
      const points=sign>0?[topA,edgeA,topB,topB,edgeA,edgeB]:[topA,topB,edgeA,topB,edgeB,edgeA];
      positions.push(...points.flat());
    }
    positions.push(a,height(a),-.0015,b,height(b),-.0015,a,height(a),.0015,b,height(b),-.0015,b,height(b),.0015,a,height(a),.0015);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();
  return mesh(geometry,material,'Hollow-ground cutting bevel, tapered to a thin edge');
}

export function createButcherCleaver({renderer}={}){
  const group=new T.Group();group.name='Full-tang butcher cleaver';
  let environment=renderer?steelStudio(renderer):null;const brush=brushedSteel();
  const steel=new T.MeshPhysicalMaterial({color:0xdce0df,metalness:1,roughness:.33,roughnessMap:brush,bumpMap:brush,bumpScale:.00045,envMap:environment?.texture??null,envMapIntensity:1.15,clearcoat:.15,clearcoatRoughness:.23});
  const polished=steel.clone();polished.roughness=.13;polished.roughnessMap=null;polished.bumpMap=null;polished.color.setHex(0xf1f3f2);
  const bladeShape=new T.Shape();
  bladeShape.moveTo(-.30,.14);bladeShape.lineTo(2.22,.14);
  bladeShape.quadraticCurveTo(2.35,.14,2.35,.27);bladeShape.lineTo(2.35,.98);
  bladeShape.quadraticCurveTo(2.35,1.10,2.23,1.10);bladeShape.lineTo(-.10,1.10);
  bladeShape.quadraticCurveTo(-.25,1.10,-.30,.96);bladeShape.lineTo(-.30,.14);bladeShape.closePath();
  // This is a real through-hole in the extruded blade, rather than a dark decal.
  const hole=new T.Path();hole.absarc(2.10,.89,.075,0,Math.PI*2,true);bladeShape.holes.push(hole);
  const bladeGeometry=new T.ExtrudeGeometry(bladeShape,{depth:.064,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:4,curveSegments:48});bladeGeometry.translate(0,0,-.032);
  // A subtly dressed steel face has a shallow change in surface direction.
  // The interpolated normals reveal the softbox reflections even with the
  // scene's orthographic camera, without painting highlights into a texture.
  const normals=bladeGeometry.attributes.normal,positions=bladeGeometry.attributes.position,normal=new T.Vector3();
  for(let i=0;i<normals.count;i++)if(Math.abs(normals.getZ(i))>.999){
    const side=Math.sign(normals.getZ(i)),x=positions.getX(i),y=positions.getY(i);
    normal.set((x-.9)*.045*side,(y-.6)*.10*side,side).normalize();normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  const tool=new T.Group();tool.name='Cleaver in cutting-edge coordinates';
  tool.add(mesh(bladeGeometry,steel,'Broad steel blade with hanging hole'),groundEdge(polished));

  const tangGeometry=new T.ExtrudeGeometry(handleProfile(),{depth:.048,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:3,curveSegments:32});tangGeometry.translate(0,0,-.024);
  tool.add(mesh(tangGeometry,polished,'Continuous exposed full tang'));
  const polymer=new T.MeshPhysicalMaterial({color:0x111311,roughness:.3,clearcoat:.65,clearcoatRoughness:.24});
  for(const sign of [-1,1]){
    const scaleGeometry=new T.ExtrudeGeometry(handleProfile(.045),{depth:.073,bevelEnabled:true,bevelSize:.032,bevelThickness:.025,bevelSegments:5,curveSegments:32});
    scaleGeometry.translate(0,0,sign>0?.040:-.113);
    tool.add(mesh(scaleGeometry,polymer,sign>0?'Sculpted black handle, front scale':'Sculpted black handle, rear scale'));
    for(const [index,x]of [-.70,-1.06,-1.42].entries()){
      const pin=mesh(new T.CapsuleGeometry(.022,.092,6,12),polished,`Flush handle pin ${index+1}`);
      pin.scale.z=.24;pin.position.set(x,.965+(index-1)*.022,sign*.140);pin.rotation.z=-.16;tool.add(pin);
    }
  }
  const bolsterShape=new T.Shape();bolsterShape.moveTo(-.41,.81);bolsterShape.quadraticCurveTo(-.29,.86,-.28,.98);bolsterShape.lineTo(-.16,1.10);bolsterShape.lineTo(-.27,1.11);bolsterShape.quadraticCurveTo(-.43,1.02,-.48,.87);bolsterShape.closePath();
  const bolsterGeometry=new T.ExtrudeGeometry(bolsterShape,{depth:.19,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:4,curveSegments:32});bolsterGeometry.translate(0,0,-.095);
  tool.add(mesh(bolsterGeometry,polished,'Polished forged bolster'));

  const stampCanvas=document.createElement('canvas');stampCanvas.width=512;stampCanvas.height=128;
  const stampContext=stampCanvas.getContext('2d');stampContext.fillStyle='#22282a';stampContext.textAlign='center';stampContext.font='500 45px sans-serif';stampContext.fillText('A CUT ABOVE',256,75);
  const stampMap=new T.CanvasTexture(stampCanvas);stampMap.colorSpace=T.SRGBColorSpace;
  const stamp=new T.Mesh(new T.PlaneGeometry(.43,.108),new T.MeshBasicMaterial({map:stampMap,transparent:true,opacity:.48,depthWrite:false,toneMapped:false}));stamp.position.set(.04,.89,.0375);stamp.name='Etched maker mark';tool.add(stamp);

  tool.rotation.y=Math.PI/2;group.add(tool);
  group.userData.dispose=()=>environment?.dispose();
  group.userData.restore=()=>{
    environment?.dispose();environment=renderer?steelStudio(renderer):null;
    group.traverse(object=>{for(const material of(Array.isArray(object.material)?object.material:object.material?[object.material]:[])){if(material.envMap){material.envMap=environment?.texture??null;material.needsUpdate=true;}}});
  };
  group.userData.tool='butcher-cleaver';return group;
}
