import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export async function initHeroScene(container,source) {
  const renderer=new THREE.WebGLRenderer({alpha:false,antialias:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.setClearColor(0x252019);
  renderer.domElement.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,10);
  camera.position.z=2;
  const texture=await new THREE.TextureLoader().loadAsync(source);
  texture.colorSpace=THREE.SRGBColorSpace;
  const uniforms={uTexture:{value:texture},uCover:{value:new THREE.Vector2(1,1)},uScroll:{value:0},uPointer:{value:new THREE.Vector2(0,0)}};
  const material=new THREE.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 vUv;
      uniform float uScroll; uniform vec2 uPointer;
      void main(){ vUv=uv; vec3 pos=position;
        pos.z=sin(uv.x*3.14159)*sin(uv.y*3.14159)*uScroll*0.18;
        pos.x+=sin(uv.y*3.14159)*uPointer.x*0.012;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.0); }`,
    fragmentShader:`uniform sampler2D uTexture; uniform vec2 uCover; uniform float uScroll; uniform vec2 uPointer; varying vec2 vUv;
      void main(){ vec2 uv=(vUv-.5)*uCover/(1.04+uScroll*.10)+.5;
        uv+=uPointer*.008; uv.y+=uScroll*.025;
        vec4 color=texture2D(uTexture,uv);
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        color.rgb+=(grain-.5)*.018;
        gl_FragColor=color;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geometry=new THREE.PlaneGeometry(2,2,40,24);
  const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);
  container.append(renderer.domElement);
  const render=()=>renderer.render(scene,camera);
  const resize=()=>{
    const w=container.clientWidth,h=container.clientHeight;
    renderer.setSize(w,h,false);
    const imageAspect=texture.image.width/texture.image.height,viewAspect=w/h;
    uniforms.uCover.value.set(viewAspect<imageAspect?viewAspect/imageAspect:1,viewAspect<imageAspect?1:imageAspect/viewAspect);
    render();
  };
  resize();container.classList.add('three-ready');
  const observer=new ResizeObserver(resize);observer.observe(container);
  const scroll=ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom top',scrub:1,onUpdate:self=>{uniforms.uScroll.value=self.progress;render();}});
  const pointer=(event)=>{
    if(window.innerWidth<1001)return;
    const r=container.getBoundingClientRect();
    gsap.to(uniforms.uPointer.value,{x:(event.clientX-r.left)/r.width-.5,y:-(event.clientY-r.top)/r.height+.5,duration:1,onUpdate:render,overwrite:true});
  };
  const hero=container.closest('.hero');hero.addEventListener('pointermove',pointer,{passive:true});
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();container.classList.remove('three-ready');});
  window.addEventListener('pagehide',()=>{scroll.kill();observer.disconnect();hero.removeEventListener('pointermove',pointer);gsap.killTweensOf(uniforms.uPointer.value);geometry.dispose();material.dispose();texture.dispose();renderer.dispose();},{once:true});
}
