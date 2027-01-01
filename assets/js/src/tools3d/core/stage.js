// One 3D stage per tool page: renderer, studio light, a soft floor shadow,
// drag to turn the model, and a render loop that sleeps when the stage is
// off screen or the tab is hidden. Built with three.js (MIT license).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator,
  HemisphereLight, DirectionalLight, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A round, soft shadow texture for the floor under a model
function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.25)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function createStage(canvas, {
  fov = 30, distance = 7, target = [0, 0, 0], yaw = -0.5, pitch = 0.18,
  minPitch = -0.15, maxPitch = 0.9, drag = true, shadow = true, exposure = 1.05,
} = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  scene.add(new HemisphereLight(0xdfe6ff, 0x1a1c24, 0.7));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new DirectionalLight(0x8ea2ff, 1.6);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);

  const camera = new PerspectiveCamera(fov, 1, 0.05, 200);
  // Everything the page adds goes in here, so dragging turns the whole model
  const pivot = new Group();
  scene.add(pivot);

  let floor = null;
  if (shadow) {
    floor = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = -1;
    pivot.add(floor);
  }

  const view = { yaw, pitch, distance, target: new Vector3(...target) };
  const goal = { yaw, pitch, distance, target: new Vector3(...target) };
  let idle = 0;
  let dragging = false;

  // Drag (mouse or touch) turns the model; vertical swipes on phones still scroll
  if (drag) {
    let sx = 0;
    let sy = 0;
    let sYaw = 0;
    let sPitch = 0;
    let horizontal = null;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      horizontal = e.pointerType === 'mouse' ? true : null;
      sx = e.clientX; sy = e.clientY; sYaw = goal.yaw; sPitch = goal.pitch;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (horizontal === null && Math.hypot(dx, dy) > 6) horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal === false) return;
      goal.yaw = sYaw - dx * 0.008;
      goal.pitch = Math.max(minPitch, Math.min(maxPitch, sPitch + dy * 0.006));
      idle = 0;
    });
    const end = () => { dragging = false; canvas.classList.remove('is-dragging'); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  const frameFns = [];
  const resizeFns = [];
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let aspect = 1;

  function place() {
    const cp = Math.cos(view.pitch);
    camera.position.set(
      view.target.x + Math.sin(view.yaw) * cp * view.distance,
      view.target.y + Math.sin(view.pitch) * view.distance,
      view.target.z + Math.cos(view.yaw) * cp * view.distance,
    );
    camera.lookAt(view.target);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    resizeFns.forEach((f) => f(w, h, aspect));
    if (!raf) { place(); renderer.render(scene, camera); }
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    idle += dt;
    const k = Math.min(1, dt * (reduceMotion ? 30 : 5));
    // A slow sway when nobody has touched it for a while
    const sway = reduceMotion || dragging || idle < 4 ? 0 : Math.sin((idle - 4) * 0.35) * 0.18;
    view.yaw += (goal.yaw + sway - view.yaw) * k;
    view.pitch += (goal.pitch - view.pitch) * k;
    view.distance += (goal.distance - view.distance) * k;
    view.target.lerp(goal.target, k);
    place();
    frameFns.forEach((f) => f(dt, now / 1000));
    renderer.render(scene, camera);
    if (visible && !document.hidden) raf = requestAnimationFrame(tick);
  }

  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: '100px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
  resize();
  place();

  return {
    renderer, scene, camera, pivot, floor, view, goal,
    get aspect() { return aspect; },
    onFrame: (f) => frameFns.push(f),
    onResize: (f) => { resizeFns.push(f); if (canvas.clientWidth) f(canvas.clientWidth, canvas.clientHeight, aspect); },
    start,
    // Move the camera (smoothly) to frame something new
    frame({ distance: d, target: t, yaw: y, pitch: p } = {}) {
      if (d !== undefined) goal.distance = d;
      if (t) goal.target.set(...t);
      if (y !== undefined) goal.yaw = y;
      if (p !== undefined) goal.pitch = p;
    },
    // Screen position of a point, for HTML labels that follow the model
    toScreen(v, out = { x: 0, y: 0 }) {
      const p = v.clone().project(camera);
      out.x = ((p.x + 1) / 2) * canvas.clientWidth;
      out.y = ((1 - p.y) / 2) * canvas.clientHeight;
      out.behind = p.z > 1;
      return out;
    },
  };
}
