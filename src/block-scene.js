import * as T from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStage } from './stage.js';
import { blockCuts } from './block-content.js';
import { createBoard, createSteak, createCleaver, createSausages, createSandwich, createRosemary, box, place, material } from './models.js';

gsap.registerPlugin(ScrollTrigger);

export function initBlockScene(container, { reducedMotion = false, expanded = false } = {}) {
  const root = container.closest('[data-block-root]');
  const defaultPosition = [6.5, 7.2, 8];
  const stage = createStage(container, {
    background: 0x20251e, position: defaultPosition, target: [0, .2, 0],
    size: expanded ? 6.1 : 5.5, minWidth: expanded ? 7.3 : 8,
    exposure: .92, environment: true, offsetX: expanded ? .13 : .16,
  });
  const { scene, camera, controls } = stage;
  controls.enableZoom = expanded;
  controls.minZoom = .65;
  controls.maxZoom = 1.75;
  controls.zoomSpeed = .6;
  controls.autoRotateSpeed = .6;
  const display = new T.Group();
  scene.add(display);
  display.rotation.y = -.18;
  display.add(createBoard());
  const cleaver = place(display, createCleaver(), 1.3, .23, -.15);
  cleaver.scale.setScalar(.8);
  cleaver.rotation.z = .5;
  const rosemary = place(display, createRosemary(), -1.3, .2, 1.08);
  rosemary.rotation.y = .2;
  const foods = { ribeye: createSteak({ detailed: true }), sausage: createSausages(), sandwich: createSandwich() };
  for (const food of Object.values(foods)) place(display, food, -.4, .19, -.05);
  const garlic = material(0xe8d6ba);
  for (let i = 0; i < 3; i++) {
    const clove = new T.Mesh(new T.SphereGeometry(.12, 16, 10), garlic);
    clove.scale.set(1, 1.4, .8);
    place(display, clove, 1.55 + i * .17, .27, 1.05 + (i % 2) * .15);
  }
  const pepper = material(0x302c25);
  for (let i = 0; i < 13; i++) place(display, new T.Mesh(new T.SphereGeometry(.027, 8, 6), pepper), -1.8 + Math.sin(i * 13.3) * .35, .185, .7 + Math.cos(i * 7.7) * .3);
  const ground = place(scene, box(200, .05, 200, material(0x20251e), 0), 0, -.28, 0);
  ground.receiveShadow = true;
  let active = root.dataset.selectedCut || 'ribeye';
  let cameraTween;
  let labelsVisible = false;
  const markerLayer = container.querySelector('.block-hotspot-layer');
  const inspection = root.querySelector('#block-inspection');
  const pointButtons = [];
  const rebuildLabels = () => {
    markerLayer?.replaceChildren();
    pointButtons.length = 0;
    if (inspection) inspection.hidden = true;
    if (!markerLayer) return;
    blockCuts[active].points.forEach((point, index) => {
      const button = document.createElement('button');
      button.className = 'cut-hotspot'; button.type = 'button'; button.hidden = !labelsVisible;
      button.setAttribute('aria-label', `Inspect ${point.label.toLowerCase()}`);
      button.innerHTML = '<span>+</span><span class="cut-hotspot-label"></span>';
      button.querySelector('.cut-hotspot-label').textContent = point.label;
      button.addEventListener('click', () => {
        if (!inspection) return;
        inspection.hidden = false;
        inspection.querySelector('strong').textContent = point.label;
        inspection.querySelector('p').textContent = point.text;
        pointButtons.forEach((entry, i) => entry.button.setAttribute('aria-pressed', String(index === i)));
      });
      markerLayer.append(button); pointButtons.push({ button, point });
    });
  };
  const select = (id, animate = true) => {
    active = id;
    Object.entries(foods).forEach(([key, food]) => { gsap.killTweensOf(food.scale); food.visible = key === active; });
    const food = foods[active]; food.scale.setScalar(animate && !reducedMotion ? .82 : 1);
    if (animate && !reducedMotion) gsap.to(food.scale, { x: 1, y: 1, z: 1, duration: .65, ease: 'power3.out', onUpdate: stage.invalidate });
    container.dataset.activeAsset = active; rebuildLabels(); stage.invalidate();
  };
  root.addEventListener('block:select', event => select(event.detail));
  select(active, false);
  const vector = new T.Vector3();
  stage.callbacks.add(() => {
    display.updateWorldMatrix(true, false);
    pointButtons.forEach(({ button, point }) => {
      display.localToWorld(vector.fromArray(point.position)); vector.project(camera);
      button.style.left = `${(vector.x * .5 + .5) * container.clientWidth}px`;
      button.style.top = `${(-vector.y * .5 + .5) * container.clientHeight}px`;
      button.hidden = !labelsVisible || vector.z > 1 || Math.abs(vector.x) > .95 || Math.abs(vector.y) > .95;
    });
    root.querySelectorAll('[data-zoom-value]').forEach(el => el.textContent = `${Math.round(camera.zoom * 100)}%`);
    container.dataset.zoom = camera.zoom.toFixed(2);
  });
  const setRotate = (enabled) => {
    controls.autoRotate = enabled && !reducedMotion;
    root.querySelectorAll('[data-auto-rotate]').forEach(button => { button.setAttribute('aria-pressed', String(controls.autoRotate)); button.querySelector('span').textContent = controls.autoRotate ? 'Pause spin' : 'Auto spin'; });
    stage.invalidate();
  };
  const setView = (name) => {
    cameraTween?.kill(); setRotate(false);
    const views = { iso: defaultPosition, top: [0, 12, .05], detail: [3, 3.8, 7] };
    const position = views[name] || defaultPosition;
    camera.zoom = name === 'detail' ? 1.35 : 1; camera.updateProjectionMatrix();
    if (reducedMotion) { camera.position.set(...position); controls.update(); }
    else cameraTween = gsap.to(camera.position, { x: position[0], y: position[1], z: position[2], duration: 1, ease: 'power2.inOut', onUpdate: () => { controls.update(); stage.invalidate(); } });
    root.querySelectorAll('[data-camera]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.camera === name)));
    container.dataset.cameraView = name; stage.invalidate();
  };
  const rotate = (theta, phi = 0) => {
    cameraTween?.kill(); setRotate(false);
    const spherical = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    spherical.theta += theta; spherical.phi = T.MathUtils.clamp(spherical.phi + phi, .04, Math.PI / 2.15);
    camera.position.copy(new T.Vector3().setFromSpherical(spherical).add(controls.target)); controls.update();
    root.querySelectorAll('[data-camera]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    container.dataset.cameraView = 'custom'; stage.invalidate();
  };
  const zoom = (amount) => { camera.zoom = T.MathUtils.clamp(camera.zoom + amount, .65, 1.75); camera.updateProjectionMatrix(); stage.invalidate(); };
  root.querySelectorAll('[data-camera]').forEach(button => button.addEventListener('click', () => setView(button.dataset.camera)));
  root.querySelectorAll('[data-reset-view]').forEach(button => button.addEventListener('click', () => setView('iso')));
  root.querySelectorAll('[data-turn]').forEach(button => button.addEventListener('click', () => rotate(Number(button.dataset.turn))));
  root.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => zoom(Number(button.dataset.zoom))));
  root.querySelectorAll('[data-auto-rotate]').forEach(button => {
    button.disabled = reducedMotion;
    if (reducedMotion) button.title = 'Automatic motion is off because reduced motion is enabled';
    button.addEventListener('click', () => setRotate(!controls.autoRotate));
  });
  root.querySelectorAll('[data-labels]').forEach(button => button.addEventListener('click', () => {
    labelsVisible = !labelsVisible; button.setAttribute('aria-pressed', String(labelsVisible));
    if (!labelsVisible && inspection) inspection.hidden = true; stage.invalidate();
  }));
  controls.addEventListener('start', () => { cameraTween?.kill(); setRotate(false); container.dataset.cameraView = 'custom'; });
  container.addEventListener('keydown', event => {
    if (event.target !== container) return;
    const actions = { ArrowLeft: () => rotate(-.2), ArrowRight: () => rotate(.2), ArrowUp: () => rotate(0, -.12), ArrowDown: () => rotate(0, .12), '+': () => zoom(.1), '=': () => zoom(.1), '-': () => zoom(-.1), Home: () => setView('iso') };
    if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
  });
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{if(!expanded) gsap.fromTo(display.rotation, { y: -.35 }, { y: .05, ease: 'none', onUpdate: stage.invalidate, scrollTrigger: { trigger: '#the-block', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  });
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const motionChanged=()=>{
    reducedMotion=motion.matches;
    if(reducedMotion){cameraTween?.progress(1);setRotate(false);}
    root.querySelectorAll('[data-auto-rotate]').forEach(button=>{button.disabled=reducedMotion;button.title=reducedMotion?'Automatic motion is off because reduced motion is enabled':'';});
  };
  motionChanged();motion.addEventListener('change',motionChanged);
  stage.onDispose.add(()=>{cameraTween?.kill();media.revert();motion.removeEventListener('change',motionChanged);});
  controls.saveState(); container.dataset.cameraView = 'iso';
  return { ...stage, select, setView, rotate, zoom };
}
