// Colour space in 3D: 729 small cubes, one for each step of red, green and
// blue. They sit in an RGB cube or, at the flick of a switch, move into an HSL
// cylinder. A glowing marker shows where your colour is.
import {
  Group, Mesh, InstancedMesh, BoxGeometry, SphereGeometry, CylinderGeometry, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, Vector3, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, AdditiveBlending, PlaneGeometry,
} from 'three';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, textSprite } from '../core/tex.js';

const N = 9; // steps per channel
const SIZE = 3; // cube edge in scene units

function rgbToHsl(r, g, b) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0;
  let s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

// Where a colour sits in each space
function cubePos(r, g, b, out) { return out.set((r - 0.5) * SIZE, (g - 0.5) * SIZE + SIZE / 2 + 0.3, (b - 0.5) * SIZE); }
function cylPos(r, g, b, out) {
  const [h, s, l] = rgbToHsl(r, g, b);
  const a = h * Math.PI * 2;
  const rad = s * 1.7;
  return out.set(Math.cos(a) * rad, l * SIZE + 0.3, -Math.sin(a) * rad);
}

export default function colorScene(canvas) {
  const stage = createStage(canvas, { distance: 10, target: [0, 1.8, 0], yaw: -0.7, pitch: 0.42, maxPitch: 1.3 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(5.5, 5.5, 1); stage.floor.position.y = -0.005; }
  const spin = new Group();
  pivot.add(spin);

  const count = N * N * N;
  const mat = new MeshStandardMaterial({ roughness: 0.35, metalness: 0, transparent: true, opacity: 0.9 });
  const cubes = new InstancedMesh(new BoxGeometry(0.2, 0.2, 0.2), mat, count);
  const cols = [];
  const A = [];
  const B = [];
  const o = new Object3D();
  const col = new Color();
  let i = 0;
  for (let r = 0; r < N; r++) for (let g = 0; g < N; g++) for (let b = 0; b < N; b++) {
    const rr = r / (N - 1); const gg = g / (N - 1); const bb = b / (N - 1);
    cols.push([rr, gg, bb]);
    A.push(cubePos(rr, gg, bb, new Vector3()));
    B.push(cylPos(rr, gg, bb, new Vector3()));
    col.setRGB(rr, gg, bb, 'srgb');
    cubes.setColorAt(i, col);
    i++;
  }
  spin.add(cubes);

  // Cube edges and axis labels
  const edges = new BufferGeometry();
  const h = SIZE / 2;
  const c = [[-h, -h, -h], [h, -h, -h], [h, h, -h], [-h, h, -h], [-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]];
  const e = [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7];
  edges.setAttribute('position', new Float32BufferAttribute(e.flatMap((k) => [c[k][0], c[k][1] + h + 0.3, c[k][2]]), 3));
  const frame = new LineSegments(edges, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }));
  spin.add(frame);
  const labels = new Group();
  [['R', '#ff5b5b', [h + 0.45, 0.3, -h]], ['G', '#4fe07a', [-h, SIZE + 0.75, -h]], ['B', '#5b8cff', [-h, 0.3, h + 0.45]]].forEach(([t, color, p]) => {
    const s = textSprite(t, { color, size: 80, height: 0.42 });
    s.position.set(...p);
    labels.add(s);
  });
  spin.add(labels);
  const cylLabels = new Group();
  [['Light', [0, SIZE + 0.75, 0]], ['Dark', [0, -0.05, 2.1]]].forEach(([t, p]) => {
    const s = textSprite(t, { color: '#c9c7c2', size: 56, height: 0.3 });
    s.position.set(...p);
    cylLabels.add(s);
  });
  cylLabels.visible = false;
  spin.add(cylLabels);

  // The marker: a glowing ball in your colour, with lines down to the axes
  const markerMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.5 });
  const marker = new Mesh(new SphereGeometry(0.3, 32, 20), markerMat);
  spin.add(marker);
  const halo = new Mesh(new PlaneGeometry(1.6, 1.6), new MeshBasicMaterial({
    map: canvasTex(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }),
    transparent: true, blending: AdditiveBlending, depthWrite: false,
  }));
  spin.add(halo);
  const guideGeo = new BufferGeometry();
  guideGeo.setAttribute('position', new Float32BufferAttribute(new Float32Array(18), 3));
  const guides = new LineSegments(guideGeo, new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  spin.add(guides);
  const ring = new Mesh(new CylinderGeometry(1.72, 1.72, 0.01, 96, 1, true), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, wireframe: true }));
  ring.position.y = 0.3;
  ring.visible = false;
  spin.add(ring);

  let t = 0; // 0 = cube, 1 = cylinder
  let goalT = 0;
  const target = [0.3, 0.42, 1];
  const shown = [0.3, 0.42, 1];
  const mp = new Vector3();
  const ma = new Vector3();
  const mb = new Vector3();
  const tmp = new Vector3();
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  tag && tag.classList.add('is-right');
  const spot = {};
  const world = new Vector3();

  function place() {
    for (let k = 0; k < count; k++) {
      tmp.copy(A[k]).lerp(B[k], t);
      const [r, g, b] = cols[k];
      // Cubes near your colour grow a little, the rest shrink back
      const d = Math.hypot(r - shown[0], g - shown[1], b - shown[2]);
      const s = 0.55 + Math.max(0, 0.5 - d) * 1.4;
      o.position.copy(tmp);
      o.scale.setScalar(s);
      o.updateMatrix();
      cubes.setMatrixAt(k, o.matrix);
    }
    cubes.instanceMatrix.needsUpdate = true;
  }

  stage.onFrame((dt) => {
    const k = reduceMotion ? 1 : Math.min(1, dt * 4);
    t += (goalT - t) * k;
    for (let j = 0; j < 3; j++) shown[j] += (target[j] - shown[j]) * Math.min(1, dt * 6);
    place();
    frame.material.opacity = 0.22 * (1 - t);
    labels.visible = t < 0.5;
    cylLabels.visible = t >= 0.5;
    ring.visible = t > 0.5;
    cubePos(...shown, ma);
    cylPos(...shown, mb);
    mp.copy(ma).lerp(mb, t);
    marker.position.copy(mp);
    halo.position.copy(mp);
    halo.quaternion.copy(stage.camera.quaternion);
    markerMat.color.setRGB(...shown, 'srgb');
    markerMat.emissive.setRGB(...shown, 'srgb');
    halo.material.color.setRGB(...shown, 'srgb');
    // Guide lines: from the marker to the floor of the cube and to the back walls
    const p = guideGeo.attributes.position.array;
    const floorY = t < 0.5 ? 0.3 : 0.3;
    p.set([mp.x, mp.y, mp.z, mp.x, floorY, mp.z, mp.x, mp.y, mp.z, t < 0.5 ? -SIZE / 2 : 0, mp.y, t < 0.5 ? mp.z : 0, mp.x, mp.y, mp.z, t < 0.5 ? mp.x : 0, mp.y, t < 0.5 ? -SIZE / 2 : 0]);
    guideGeo.attributes.position.needsUpdate = true;
    if (!reduceMotion) spin.rotation.y += dt * 0.08;
    if (tag) {
      world.copy(mp);
      spin.localToWorld(world);
      stage.toScreen(world, spot);
      tag.style.transform = `translate(${spot.x + 10}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, hh, aspect) => stage.frame({ distance: aspect < 0.85 ? 14.5 : 11.6 }));
  stage.start();

  return {
    set(r, g, b, text) {
      target[0] = r; target[1] = g; target[2] = b;
      // The whole model area glows in the chosen colour
      const hex = [r, g, b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
      canvas.parentElement.style.setProperty('--glow', `#${hex}66`);
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
    space(name) { goalT = name === 'hsl' ? 1 : 0; },
  };
}
