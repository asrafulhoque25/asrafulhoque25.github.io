// A glass thermometer on a board marked in °C on the left and °F on the right.
// The column rises to the temperature and changes colour, snow falls below
// freezing and warm air rises when it is hot.
import {
  Group, Mesh, CylinderGeometry, SphereGeometry, PlaneGeometry, MeshPhysicalMaterial, MeshStandardMaterial,
  MeshBasicMaterial, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, Color, Vector3, AdditiveBlending,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex } from '../core/tex.js';

const MIN = -40;
const MAX = 120; // °C
const Y0 = 0.55; // height of -40 °C on the tube
const Y1 = 4.35; // height of 120 °C
const yFor = (c) => Y0 + ((Math.max(MIN, Math.min(MAX, c)) - MIN) / (MAX - MIN)) * (Y1 - Y0);
const BOARD_H = 5.2;

function drawScale(x, W, H) {
  x.fillStyle = '#f5f6f9';
  x.fillRect(0, 0, W, H);
  const py = (yy) => H - (yy / BOARD_H) * H; // board units to pixels
  const cx = W / 2;
  x.textBaseline = 'middle';
  // °C on the left
  x.strokeStyle = '#1a1c24';
  x.fillStyle = '#1a1c24';
  x.font = `700 ${Math.round(W * 0.075)}px Inter, system-ui, sans-serif`;
  x.textAlign = 'right';
  for (let c = MIN; c <= MAX; c += 2) {
    const Y = py(yFor(c));
    const major = c % 10 === 0;
    x.lineWidth = major ? 5 : 2.5;
    x.beginPath(); x.moveTo(cx - W * 0.09, Y); x.lineTo(cx - W * (major ? 0.22 : 0.16), Y); x.stroke();
    if (major) x.fillText(String(c), cx - W * 0.25, Y);
  }
  // °F on the right
  x.strokeStyle = '#d9342b';
  x.fillStyle = '#d9342b';
  x.textAlign = 'left';
  for (let f = -40; f <= 248; f += 4) {
    const c = ((f - 32) * 5) / 9;
    const Y = py(yFor(c));
    const major = f % 20 === 0;
    x.lineWidth = major ? 5 : 2.5;
    x.beginPath(); x.moveTo(cx + W * 0.09, Y); x.lineTo(cx + W * (major ? 0.22 : 0.16), Y); x.stroke();
    if (major) x.fillText(String(f), cx + W * 0.25, Y);
  }
  x.font = `800 ${Math.round(W * 0.09)}px Inter, system-ui, sans-serif`;
  x.fillStyle = '#1a1c24';
  x.textAlign = 'right';
  x.fillText('°C', cx - W * 0.16, py(Y1 + 0.42));
  x.fillStyle = '#d9342b';
  x.textAlign = 'left';
  x.fillText('°F', cx + W * 0.16, py(Y1 + 0.42));
  // Marks for water freezing and boiling, and body temperature
}

// Colour stops from frost to heat
const STOPS = [[-40, '#7fd8ff'], [0, '#2f86ff'], [12, '#16c2a3'], [22, '#ffb01f'], [35, '#ff6a1f'], [60, '#ff2440'], [120, '#ff1f6b']].map(([t, h]) => [t, new Color(h)]);
function colourFor(c, out) {
  if (c <= STOPS[0][0]) return out.copy(STOPS[0][1]);
  for (let i = 1; i < STOPS.length; i++) {
    if (c <= STOPS[i][0]) return out.copy(STOPS[i - 1][1]).lerp(STOPS[i][1], (c - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]));
  }
  return out.copy(STOPS[STOPS.length - 1][1]);
}

export default function thermoScene(canvas) {
  const stage = createStage(canvas, { distance: 12.5, target: [0, 2.6, 0], yaw: -0.38, pitch: 0.12, maxPitch: 0.6 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(4.2, 2.6, 1); stage.floor.position.y = -0.005; }
  const box = canvas.parentElement;

  const board = new Mesh(new RoundedBoxGeometry(2.3, BOARD_H, 0.16, 6, 0.08), [
    new MeshStandardMaterial({ color: 0xe9ebf0 }), new MeshStandardMaterial({ color: 0xe9ebf0 }),
    new MeshStandardMaterial({ color: 0xe9ebf0 }), new MeshStandardMaterial({ color: 0xe9ebf0 }),
    new MeshStandardMaterial({ map: canvasTex(512, 1160, drawScale), roughness: 0.6 }), new MeshStandardMaterial({ color: 0xd9dce3 }),
  ]);
  board.position.set(0, BOARD_H / 2, -0.12);
  pivot.add(board);
  const stand = new Mesh(new RoundedBoxGeometry(2.8, 0.16, 1.1, 4, 0.06), new MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.6 }));
  stand.position.y = 0.08;
  pivot.add(stand);

  // Glass tube and bulb, with the coloured liquid inside
  const glass = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.12, envMapIntensity: 1.6, depthWrite: false });
  const tube = new Mesh(new CylinderGeometry(0.13, 0.13, Y1 - Y0 + 0.5, 32, 1, false), glass);
  tube.position.set(0, (Y0 + Y1) / 2 + 0.2, 0.08);
  tube.renderOrder = 3;
  pivot.add(tube);
  const cap = new Mesh(new SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  cap.position.set(0, Y1 + 0.45, 0.08);
  pivot.add(cap);
  const bulbGlass = new Mesh(new SphereGeometry(0.27, 40, 24), glass);
  bulbGlass.position.set(0, Y0 - 0.2, 0.08);
  bulbGlass.renderOrder = 3;
  pivot.add(bulbGlass);
  const liquidMat = new MeshStandardMaterial({ color: 0xff2e3b, roughness: 0.35, metalness: 0, emissive: 0xff2e3b, emissiveIntensity: 0.85, envMapIntensity: 0.3 });
  const bulb = new Mesh(new SphereGeometry(0.21, 40, 24), liquidMat);
  bulb.position.copy(bulbGlass.position);
  pivot.add(bulb);
  const colGeo = new CylinderGeometry(0.068, 0.068, 1, 20);
  colGeo.translate(0, 0.5, 0);
  const column = new Mesh(colGeo, liquidMat);
  column.position.set(0, Y0 - 0.1, 0.08);
  pivot.add(column);
  // A soft glow around the bulb in the liquid's colour
  const glowTex = canvasTex(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });
  const glow = new Mesh(new PlaneGeometry(2.2, 2.2), new MeshBasicMaterial({ map: glowTex, color: 0xff2e3b, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }));
  glow.position.set(0, Y0 - 0.2, 0.2);
  pivot.add(glow);

  // Snow when it is cold, rising warm air when it is hot
  const N = 160;
  const pos = new Float32Array(N * 3);
  const seed = [];
  for (let i = 0; i < N; i++) {
    seed.push({ x: (Math.random() - 0.5) * 5, y: Math.random() * 5.5, z: (Math.random() - 0.5) * 2.5, s: 0.4 + Math.random() * 0.8, p: Math.random() * 6 });
  }
  const pg = new BufferGeometry();
  pg.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const dot = canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  const pm = new PointsMaterial({ size: 0.12, map: dot, transparent: true, opacity: 0, depthWrite: false, color: 0xffffff });
  const motes = new Points(pg, pm);
  pivot.add(motes);

  let c = 20;
  let shown = 20;
  const col = new Color();
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  tag && tag.classList.add('is-right');
  const anchor = new Vector3();
  const spot = {};

  stage.onFrame((dt, t) => {
    shown += (c - shown) * (reduceMotion ? 1 : Math.min(1, dt * 3.2));
    const top = yFor(shown);
    column.scale.y = Math.max(0.01, top - (Y0 - 0.1));
    colourFor(shown, col);
    liquidMat.color.copy(col);
    liquidMat.emissive.copy(col);
    glow.material.color.copy(col);
    const cold = Math.max(0, Math.min(1, -shown / 15));
    const hot = Math.max(0, Math.min(1, (shown - 35) / 40));
    pm.opacity = reduceMotion ? 0 : Math.max(cold, hot) * 0.85;
    pm.color.set(cold > hot ? 0xffffff : 0xffb070);
    pm.size = cold > hot ? 0.12 : 0.18;
    if (pm.opacity > 0.01) {
      const arr = pg.attributes.position.array;
      seed.forEach((s, i) => {
        if (cold > hot) { s.y -= dt * 0.5 * s.s; if (s.y < 0) s.y += 5.5; }
        else { s.y += dt * 0.7 * s.s; if (s.y > 5.5) s.y -= 5.5; }
        arr[i * 3] = s.x + Math.sin(t * 0.8 + s.p) * 0.2;
        arr[i * 3 + 1] = s.y;
        arr[i * 3 + 2] = s.z;
      });
      pg.attributes.position.needsUpdate = true;
    }
    if (tag) {
      anchor.set(0.2, top, 0.1);
      pivot.localToWorld(anchor);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: aspect < 0.75 ? 14 : 12.5 }));
  stage.start();

  return {
    set(celsius, text) {
      c = Number.isFinite(celsius) ? celsius : 20;
      colourFor(c, col);
      box.style.setProperty('--glow', `#${col.getHexString()}55`);
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
