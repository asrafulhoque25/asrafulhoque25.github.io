/* =========================================================
   Pixels that build the page (Three.js)
   Thousands of small square pixels sit behind the site. As you
   scroll they rebuild themselves into what a web designer and
   developer makes: a browser window, </>, { }, a laptop and a
   phone, a project folder, a wrench and screwdriver, a git branch, a Shopify bag, a rocket for launch.
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, NormalBlending, Color, Group, ColorManagement, Vector3
} from 'three';

ColorManagement.enabled = false;   // colours are used exactly as written

/* ---------- shapes: drawn on a 256px canvas, then sampled into points ---------- */
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.stroke();
}
function line(c, pts, close) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  if (close) c.closePath();
  c.stroke();
}
function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); }

export const SHAPES = {
  // a browser window with a page layout inside
  browser(c) {
    rr(c, 22, 44, 212, 168, 16);
    line(c, [[22, 78], [234, 78]]);
    dot(c, 42, 61, 6); dot(c, 60, 61, 6); dot(c, 78, 61, 6);
    c.lineWidth = 6; rr(c, 104, 55, 108, 13, 6);
    c.lineWidth = 8;
    rr(c, 42, 96, 172, 36, 8);
    rr(c, 42, 148, 50, 46, 8); rr(c, 103, 148, 50, 46, 8); rr(c, 164, 148, 50, 46, 8);
  },
  // </>
  code(c) {
    c.lineWidth = 15;
    line(c, [[80, 76], [30, 128], [80, 180]]);
    line(c, [[150, 56], [108, 200]]);
    line(c, [[178, 76], [228, 128], [178, 180]]);
  },
  // { ... }
  braces(c) {
    c.lineWidth = 13;
    const brace = (m) => {
      const X = (x) => (m ? 256 - x : x);
      c.beginPath(); c.moveTo(X(106), 40);
      c.bezierCurveTo(X(76), 40, X(80), 62, X(80), 90); c.lineTo(X(80), 108);
      c.bezierCurveTo(X(80), 122, X(72), 128, X(56), 128); c.bezierCurveTo(X(72), 128, X(80), 134, X(80), 148);
      c.lineTo(X(80), 166); c.bezierCurveTo(X(80), 194, X(76), 216, X(106), 216); c.stroke();
    };
    brace(false); brace(true);
    dot(c, 108, 128, 8); dot(c, 128, 128, 8); dot(c, 148, 128, 8);
  },
  // a laptop and a phone: responsive builds
  devices(c) {
    rr(c, 26, 56, 150, 104, 10);
    line(c, [[26, 162], [10, 180], [190, 180], [176, 162]]);
    c.lineWidth = 7;
    line(c, [[46, 84], [124, 84]]); line(c, [[46, 104], [156, 104]]); line(c, [[46, 124], [108, 124]]);
    c.lineWidth = 9; rr(c, 194, 92, 48, 100, 10);
    c.lineWidth = 6; line(c, [[210, 104], [226, 104]]);
  },
  // an open project folder with pages peeking out and an "open" arrow: the project index
  folder(c) {
    c.lineWidth = 9;
    // back of the folder with its tab
    c.beginPath(); c.moveTo(28, 112); c.lineTo(28, 62); c.arcTo(28, 50, 40, 50, 12); c.lineTo(88, 50); c.lineTo(106, 68);
    c.lineTo(216, 68); c.arcTo(228, 68, 228, 80, 12); c.lineTo(228, 112); c.stroke();
    // two pages sticking out
    c.lineWidth = 7; rr(c, 50, 84, 118, 60, 6); rr(c, 86, 96, 124, 60, 6);
    // the front flap hides whatever is behind it
    const flap = () => { c.beginPath(); c.moveTo(16, 116); c.lineTo(240, 116); c.lineTo(226, 214); c.lineTo(30, 214); c.closePath(); };
    c.save(); c.globalCompositeOperation = 'destination-out'; flap(); c.fill(); c.restore();
    c.lineWidth = 9; flap(); c.stroke();
    // open-in-new-tab arrow
    c.lineWidth = 12;
    line(c, [[106, 186], [150, 142]]);
    line(c, [[118, 142], [150, 142], [150, 174]]);
  },
  // a wrench crossed with a screwdriver: the free tools
  tools(c) {
    const wrench = () => {
      // one outline: ring end on the left, handle, open jaw on the right
      const a = Math.asin(11 / 30), b = Math.asin(11 / 24);
      c.beginPath();
      c.moveTo(-78 + 24 * Math.cos(b), -11);
      c.lineTo(74 - 30 * Math.cos(a), -11);
      c.arc(74, 0, 30, Math.PI + a, -a, false);
      c.lineTo(80, -11);
      c.arc(74, 0, 11, -Math.PI / 2, Math.PI / 2, true);
      c.lineTo(74 + 30 * Math.cos(a), 11);
      c.arc(74, 0, 30, a, Math.PI - a, false);
      c.lineTo(-78 + 24 * Math.cos(b), 11);
      c.arc(-78, 0, 24, b, Math.PI * 2 - b, false);
      c.closePath();
    };
    const driver = () => {
      c.beginPath();
      // handle
      c.moveTo(-86, -19); c.lineTo(-30, -19); c.arcTo(-20, -19, -20, -9, 10); c.lineTo(-20, 9); c.arcTo(-20, 19, -30, 19, 10);
      c.lineTo(-86, 19); c.arcTo(-104, 19, -104, 1, 18); c.lineTo(-104, -1); c.arcTo(-104, -19, -86, -19, 18);
      c.closePath();
    };
    const shaft = () => { c.beginPath(); c.moveTo(-20, 0); c.lineTo(78, 0); };
    const tip = () => { c.beginPath(); c.moveTo(74, -8); c.lineTo(98, -3); c.lineTo(98, 3); c.lineTo(74, 8); c.closePath(); };

    c.save(); c.translate(128, 128); c.rotate(-Math.PI / 4);
    c.lineWidth = 9; wrench(); c.stroke();
    ring(c, -78, 0, 10);
    c.restore();

    c.save(); c.translate(128, 128); c.rotate(-Math.PI * 3 / 4);
    // clear a gap around the screwdriver so it sits on top of the wrench
    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = 30; driver(); c.stroke(); c.fill();
    c.lineWidth = 34; shaft(); c.stroke();
    c.lineWidth = 22; tip(); c.stroke(); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 9; driver(); c.stroke();
    c.lineWidth = 6; line(c, [[-88, -6], [-40, -6]]); line(c, [[-88, 6], [-40, 6]]);
    c.lineWidth = 12; shaft(); c.stroke();
    c.lineWidth = 4; tip(); c.stroke(); c.fill();
    c.restore();
  },
  // a git branch that merges back
  branch(c) {
    c.lineWidth = 9;
    line(c, [[18, 162], [238, 162]]);
    c.beginPath(); c.moveTo(70, 162); c.bezierCurveTo(96, 162, 96, 92, 124, 92); c.lineTo(174, 92); c.bezierCurveTo(202, 92, 204, 162, 220, 162); c.stroke();
    [[36, 162], [100, 162], [150, 162], [124, 92], [174, 92], [222, 162]].forEach((p) => { c.lineWidth = 7; ring(c, p[0], p[1], 13); dot(c, p[0], p[1], 4); });
  },
  // a terminal with a prompt
  terminal(c) {
    rr(c, 22, 50, 212, 156, 16);
    line(c, [[22, 84], [234, 84]]);
    dot(c, 42, 67, 6); dot(c, 60, 67, 6); dot(c, 78, 67, 6);
    c.lineWidth = 12;
    line(c, [[54, 116], [86, 142], [54, 168]]);
    line(c, [[104, 170], [156, 170]]);
  },
  // a shopping bag: Shopify stores
  bag(c) {
    line(c, [[54, 98], [202, 98], [214, 216], [42, 216]], true);
    c.beginPath(); c.moveTo(94, 98); c.bezierCurveTo(94, 34, 162, 34, 162, 98); c.stroke();
    dot(c, 94, 122, 6); dot(c, 162, 122, 6);
  },
  // a selected frame with handles and a pointer: design in Figma
  design(c) {
    c.lineWidth = 6; c.setLineDash([14, 10]); rr(c, 34, 50, 172, 132, 2); c.setLineDash([]);
    c.lineWidth = 6;
    [[34, 50], [206, 50], [34, 182], [206, 182]].forEach((p) => rr(c, p[0] - 9, p[1] - 9, 18, 18, 3));
    c.lineWidth = 8;
    line(c, [[186, 168], [186, 236], [202, 220], [214, 246], [228, 240], [216, 214], [238, 212]], true);
  },
  // ?
  question(c) {
    c.lineWidth = 18;
    c.beginPath(); c.moveTo(82, 92); c.bezierCurveTo(82, 40, 176, 36, 176, 94); c.bezierCurveTo(176, 130, 128, 128, 128, 166); c.stroke();
    dot(c, 128, 210, 13);
  },
  // @
  at(c) {
    c.lineWidth = 14;
    ring(c, 128, 128, 36);
    c.beginPath(); c.moveTo(164, 94); c.lineTo(164, 148); c.bezierCurveTo(164, 184, 214, 180, 214, 128);
    c.arc(128, 128, 86, 0, Math.PI * 0.42, true); c.stroke();
  },
  // a rocket: launch / deploy
  rocket(c) {
    c.lineWidth = 9;
    c.beginPath(); c.moveTo(128, 24); c.bezierCurveTo(170, 62, 172, 128, 158, 176); c.lineTo(98, 176); c.bezierCurveTo(84, 128, 86, 62, 128, 24); c.closePath(); c.stroke();
    ring(c, 128, 100, 17);
    line(c, [[98, 140], [64, 194], [100, 178]]);
    line(c, [[158, 140], [192, 194], [156, 178]]);
    line(c, [[112, 192], [128, 238], [144, 192]]);
  },
};
export const SHAPE_NAMES = Object.keys(SHAPES).concat(['grid']);

const SIZE = 5;   // a shape's 256px box is SIZE world units wide

function sampleShape(name, n) {
  const out = new Float32Array(n * 3);
  if (name === 'grid') {
    // an even field of pixels, like a design tool's canvas
    const cols = Math.round(Math.sqrt(n * 1.8)), rows = Math.ceil(n / cols);
    const w = 14, h = w * rows / cols;
    for (let i = 0; i < n; i++) {
      const cx = i % cols, cy = Math.floor(i / cols);
      out[i * 3] = (cx / (cols - 1) - 0.5) * w;
      out[i * 3 + 1] = (cy / Math.max(1, rows - 1) - 0.5) * h;
      out[i * 3 + 2] = 0;
    }
    return out;
  }
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.strokeStyle = c.fillStyle = '#fff';
  c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
  SHAPES[name](c);
  const d = c.getImageData(0, 0, S, S).data;
  const xs = [], ys = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 120) { xs.push(x); ys.push(y); }
  const m = xs.length;
  const pick = [];
  for (let i = 0; i < n; i++) {
    const k = (Math.random() * m) | 0;
    pick.push([(xs[k] + Math.random() - S / 2) / S * SIZE, -(ys[k] + Math.random() - S / 2) / S * SIZE]);
  }
  // left to right, so a shape flows into the next one instead of criss-crossing
  pick.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < n; i++) {
    out[i * 3] = pick[i][0]; out[i * 3 + 1] = pick[i][1]; out[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
  }
  return out;
}

const VERT = /* glsl */`
  uniform float uT;
  uniform float uTime;
  uniform float uIntro;
  uniform float uSize;
  uniform float uPR;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform float uForce;
  uniform float uOpacity;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform float uWave;
  uniform float uLaunch;  // seconds since the footer rocket was launched; 0 while parked
  attribute vec3 aA;
  attribute vec3 aB;
  attribute vec3 aS;
  attribute vec4 aR;     // delay, phase, size, sparkle
  attribute float aK;    // 1 for pixels that form shapes, 0 for the free dust
  varying vec3 vCol;
  varying float vA;
  void main() {
    // each pixel leaves a little later than the one on its left: the shape rebuilds as a wave
    float t = clamp((uT - aR.x * 0.4) / 0.6, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aA, aB, t);
    // a slow wave runs through flat fields of pixels (the hero floor, the gallery)
    float wv = sin(p.x * 0.85 + uTime * 0.8) * cos(p.y * 0.7 + uTime * 0.55) + 0.5 * sin((p.x + p.y) * 0.45 - uTime * 0.5);
    p.z += wv * uWave;
    float edge = (1.0 - smoothstep(5.0, 7.0, abs(p.x))) * (1.0 - smoothstep(2.7, 3.9, abs(p.y)));
    // between two shapes each pixel travels on a soft arc, mostly in depth, so the
    // lines stay thin while one shape flows into the next instead of puffing into a cloud
    float mid = sin(t * 3.14159);
    p += vec3(sin(aR.y * 6.28 + uTime * 0.9) * 0.12, cos(aR.y * 5.1 + uTime * 0.7) * 0.12, sin(aR.y * 4.3) * 0.55) * mid;
    p += vec3(sin(uTime * 0.8 + aR.y * 20.0), cos(uTime * 0.6 + aR.y * 13.0), 0.0) * 0.02;
    // intro: pixels fly in from everywhere and assemble
    float ie = clamp((uIntro - aR.x * 0.45) / 0.55, 0.0, 1.0);
    ie = 1.0 - pow(1.0 - ie, 3.0);
    p = mix(aS, p, ie);
    // Rocket launch (footer): a short shake, then the rocket lifts off and accelerates
    // out of the top of the screen with its flame stretching; a moment later its
    // pixels fly back in and it is parked again.
    float shown = 1.0;
    if (uLaunch > 0.0 && aK > 0.5) {
      vec3 home = p;
      float L = uLaunch;
      float lift = max(0.0, L - 0.4);
      float shake = smoothstep(0.0, 0.08, L) * (1.0 - smoothstep(0.3, 0.6, L));
      p.x += sin(L * 95.0) * 0.07 * shake;
      // the flame below the nozzle grows and flickers once the engine fires
      if (L < 2.0 && home.y < -1.28 && abs(home.x) < 0.4) {
        float burn = smoothstep(0.05, 0.4, L) * (1.0 + 0.35 * sin(L * 38.0 + aR.y * 6.28));
        p.y = -1.28 + (home.y + 1.28) * (1.0 + 1.4 * burn);
        p.x = home.x * (1.0 + 0.3 * burn);
      }
      p.y += 0.5 * 34.0 * lift * lift;
      shown = 1.0 - smoothstep(1.55, 1.7, L);
      // the way back: pixels gather from around the spot and settle into the rocket
      float back = smoothstep(2.3, 3.3, L);
      if (L > 2.3) {
        vec3 from = home + vec3(sin(aR.y * 41.0) * 3.2, cos(aR.z * 29.0) * 2.2 - 1.5, sin(aR.w * 17.0));
        float e = 1.0 - pow(1.0 - back, 3.0);
        p = mix(from, home, e);
        shown = smoothstep(0.0, 0.25, back);
      }
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    // the cursor pushes pixels aside
    vec2 ndc = clip.xy / clip.w;
    vec2 dv = (ndc - uMouse) * vec2(uAspect, 1.0);
    float dist = length(dv);
    float f = uForce * (1.0 - smoothstep(0.0, 0.3, dist));
    ndc += (dist > 0.0001 ? dv / dist : vec2(0.0)) / vec2(uAspect, 1.0) * f * 0.085;
    clip.xy = ndc * clip.w;
    gl_Position = clip;
    gl_PointSize = uSize * (0.65 + aR.z * 0.7) * uPR * 8.0 / -mv.z;
    // pixels very close to the camera (the front of a floor) fade, so text at the bottom of a screen stays clean
    float near = smoothstep(4.2, 6.6, -mv.z);
    float g = clamp(p.x * 0.11 + p.y * 0.05 + 0.5, 0.0, 1.0);
    vCol = mix(uC1, uC2, g);
    vCol = mix(vCol, vec3(1.0), step(0.93, aR.w) * 0.8);
    vA = uOpacity * (0.75 + 0.25 * sin(uTime * 2.0 + aR.y * 40.0)) * smoothstep(0.0, 0.2, uIntro) * (1.0 + f * 0.6) * edge * near * shown;
    vCol = mix(vCol, vec3(1.0), clamp(wv, 0.0, 1.0) * uWave * 1.2);
  }
`;

const FRAG = /* glsl */`
  varying vec3 vCol;
  varying float vA;
  void main() {
    // a crisp square pixel with soft edges
    vec2 q = abs(gl_PointCoord - 0.5);
    float s = 1.0 - smoothstep(0.36, 0.5, max(q.x, q.y));
    if (s < 0.05) discard;
    gl_FragColor = vec4(vCol, s * vA);
  }
`;

// Rocket smoke: its own small set of square pixels. Each puff leaves the nozzle at
// its own moment of the flight, bursts out (sideways near the pad, down behind the
// rocket once it flies), slows, drifts and swells, and fades away.
const SMOKE_VERT = /* glsl */`
  uniform float uLaunch;
  uniform vec3 uNozzle;   // the nozzle, in the shape's own units
  uniform float uSize;
  uniform float uPR;
  uniform float uOpacity;
  attribute float aE;     // when this puff leaves the nozzle (s)
  attribute float aLife;  // how long it lasts (s)
  attribute vec3 aV;      // its burst velocity
  attribute vec4 aQ;      // random numbers
  varying float vA;
  varying vec3 vCol;
  void main() {
    float age = uLaunch - aE;
    float lift = max(0.0, aE - 0.4);
    vec3 emit = uNozzle + vec3((aQ.x - 0.5) * 0.25, 0.5 * 34.0 * lift * lift, 0.0);
    float k = 2.4;
    float a = max(age, 0.0);
    vec3 p = emit + aV * (1.0 - exp(-k * a)) / k;
    // after the burst it billows: spreads out, drifts up a little and sways
    p.x += (aQ.x - 0.5) * 0.9 * a + sin(a * 1.7 + aQ.y * 6.28) * 0.22 * a;
    p.y += (aQ.y - 0.5) * 0.6 * a + 0.22 * a * a;
    p.z += (aQ.z - 0.5) * 0.6 * a;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float grow = 1.0 + a * 1.6;
    gl_PointSize = uSize * (0.7 + aQ.w * 0.8) * grow * uPR * 8.0 / -mv.z;
    float t = clamp(a / aLife, 0.0, 1.0);
    vA = uOpacity * step(0.0, age) * (1.0 - step(1.0, a / aLife)) * smoothstep(0.0, 0.06, a) * pow(1.0 - t, 1.5) * 0.75;
    // hot and bright near the nozzle, cooling to a soft blue-grey
    vCol = mix(vec3(1.0, 0.97, 0.9), mix(vec3(0.72, 0.78, 1.0), vec3(0.45, 0.52, 0.85), t), smoothstep(0.0, 0.25, a));
  }
`;

export const DEFAULTS = {
  count: 11000,
  size: 2.6,
  cursor: 1,
  shape: 'auto',
  colorA: '#4d6bff',
  colorB: '#dfe5ff',
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const POSE = ['s', 'sx', 'sy', 'rx', 'ry', 'op', 'wave'];

export function createPixels(canvas, opts = {}) {
  const small = opts.small;
  const reduce = opts.reduce;
  const params = Object.assign({}, DEFAULTS, opts.params || {});
  if (small) params.count = Math.min(params.count, 6000);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  let pr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1, 0.1, 100);
  camera.position.set(0, 0, 8);
  const group = new Group();
  scene.add(group);

  function makeMat(blending, c1, c2) {
    return new ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending,
      uniforms: {
        uT: { value: 0 }, uTime: { value: 0 }, uIntro: { value: reduce ? 1 : 0 }, uSize: { value: params.size }, uPR: { value: pr },
        uAspect: { value: 1 }, uMouse: { value: [9, 9] }, uForce: { value: params.cursor }, uOpacity: { value: 1 },
        uC1: { value: new Color(c1) }, uC2: { value: new Color(c2) }, uWave: { value: 0 }, uLaunch: { value: 0 },
      },
    });
  }
  const glowMat = makeMat(AdditiveBlending, params.colorA, params.colorB);
  const inkMat = makeMat(NormalBlending, '#0b0b0b', '#3049d8');
  const mats = [glowMat, inkMat];
  const glow = new Points(new BufferGeometry(), glowMat);
  const ink = new Points(new BufferGeometry(), inkMat);
  glow.frustumCulled = ink.frustumCulled = false;
  group.add(glow, ink);

  /* ---------- particles and the shapes they can become ---------- */
  let N = 0, shapes = {}, attrA = null, attrB = null, loaded = [null, null];
  function build() {
    N = Math.round(params.count);
    const dust = Math.round(N * 0.08);           // a few free pixels that never join a shape
    const nShape = N - dust;
    shapes = {};
    const dustPos = new Float32Array(dust * 3);
    for (let i = 0; i < dust; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14; dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8; dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    // Shapes are sampled left to right, so pixel k of one shape travels to pixel k of the
    // next. They are stored in one shared random order, so drawing fewer pixels on a slow
    // device thins every shape evenly instead of cutting off its right side.
    const perm = new Uint32Array(nShape);
    for (let i = 0; i < nShape; i++) perm[i] = i;
    for (let i = nShape - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    SHAPE_NAMES.forEach((name) => {
      const a = new Float32Array(N * 3);
      const src = sampleShape(name, nShape);
      for (let r = 0; r < nShape; r++) {
        const d = perm[r] * 3;
        a[d] = src[r * 3]; a[d + 1] = src[r * 3 + 1]; a[d + 2] = src[r * 3 + 2];
      }
      a.set(dustPos, nShape * 3);
      shapes[name] = a;
    });
    const aS = new Float32Array(N * 3), aR = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      aS[i * 3] = (Math.random() - 0.5) * 18; aS[i * 3 + 1] = (Math.random() - 0.5) * 11; aS[i * 3 + 2] = (Math.random() - 0.5) * 8;
      aR[i * 4] = Math.random();
      aR[i * 4 + 1] = Math.random(); aR[i * 4 + 2] = Math.random(); aR[i * 4 + 3] = Math.random();
    }
    // delay follows each pixel's left-to-right rank, so shapes rebuild as a sweep
    for (let r = 0; r < nShape; r++) aR[perm[r] * 4] = r / nShape * 0.8 + Math.random() * 0.2;
    const g = new BufferGeometry();
    attrA = new BufferAttribute(new Float32Array(N * 3), 3);
    attrB = new BufferAttribute(new Float32Array(N * 3), 3);
    g.setAttribute('position', new BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('aA', attrA); g.setAttribute('aB', attrB);
    g.setAttribute('aS', new BufferAttribute(aS, 3));
    g.setAttribute('aR', new BufferAttribute(aR, 4));
    const aK = new Float32Array(N);
    aK.fill(1, 0, nShape);
    g.setAttribute('aK', new BufferAttribute(aK, 1));
    if (glow.geometry) glow.geometry.dispose();
    glow.geometry = g; ink.geometry = g;
    loaded = [null, null];
  }
  function load(a, b) {
    if (loaded[0] === a && loaded[1] === b) return;
    attrA.array.set(shapes[a]); attrA.needsUpdate = true;
    attrB.array.set(shapes[b]); attrB.needsUpdate = true;
    loaded = [a, b];
  }
  build();

  /* ---------- the footer rocket: click to launch ---------- */
  const SMOKE_N = small ? 420 : 900;
  const smokeGeo = new BufferGeometry();
  {
    const pos = new Float32Array(SMOKE_N * 3), aE = new Float32Array(SMOKE_N), aLife = new Float32Array(SMOKE_N);
    const aV = new Float32Array(SMOKE_N * 3), aQ = new Float32Array(SMOKE_N * 4);
    for (let i = 0; i < SMOKE_N; i++) {
      const pad = i < SMOKE_N * 0.4;                       // the first puffs roll out over the pad
      aE[i] = pad ? 0.12 + Math.random() * 0.45 : 0.4 + Math.random() * 1.25;
      aLife[i] = pad ? 1.6 + Math.random() * 1.2 : 0.9 + Math.random() * 1.0;
      const side = Math.random() < 0.5 ? -1 : 1;
      aV[i * 3] = pad ? side * (0.5 + Math.random() * 2.6) : (Math.random() - 0.5) * 1.6;
      aV[i * 3 + 1] = pad ? -0.2 + Math.random() * 1.1 : -(0.8 + Math.random() * 2.0);
      aV[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
      for (let j = 0; j < 4; j++) aQ[i * 4 + j] = Math.random();
    }
    smokeGeo.setAttribute('position', new BufferAttribute(pos, 3));
    smokeGeo.setAttribute('aE', new BufferAttribute(aE, 1));
    smokeGeo.setAttribute('aLife', new BufferAttribute(aLife, 1));
    smokeGeo.setAttribute('aV', new BufferAttribute(aV, 3));
    smokeGeo.setAttribute('aQ', new BufferAttribute(aQ, 4));
  }
  const smokeMat = new ShaderMaterial({
    vertexShader: SMOKE_VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uLaunch: { value: 0 }, uNozzle: { value: new Vector3(0, -1.3, 0) }, uSize: { value: params.size }, uPR: { value: pr }, uOpacity: { value: 1 } },
  });
  const smoke = new Points(smokeGeo, smokeMat);
  smoke.frustumCulled = false;
  smoke.visible = false;
  group.add(smoke);

  let launchT = 0;          // seconds since launch; 0 while the rocket is parked
  const LAUNCH_END = 3.5;
  // the rocket's box in its own units (from its drawing: 64..192 across, 24..238 down)
  const ROCKET = { x0: -1.3, x1: 1.3, y0: -2.2, y1: 2.1 };
  const hit = document.createElement('button');
  hit.type = 'button';
  hit.className = 'rocket-hit';
  hit.setAttribute('aria-label', 'Launch the rocket');
  hit.setAttribute('data-cursor', 'Launch');
  hit.hidden = true;
  document.body.appendChild(hit);
  hit.addEventListener('click', () => launch());

  // The home page's custom cursor turns into a round "Launch" label over the rocket.
  // Other pages don't have that cursor, so the rocket brings its own label that
  // follows the pointer (mouse and trackpad only).
  let tag = null;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tag = document.createElement('div');
    tag.className = 'rocket-tag';
    tag.setAttribute('aria-hidden', 'true');
    tag.textContent = 'Launch';
    document.body.appendChild(tag);
    const needed = () => !document.documentElement.classList.contains('has-cursor');
    const follow = (e) => { tag.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; };
    hit.addEventListener('pointerenter', (e) => { if (!needed()) return; follow(e); tag.classList.add('is-on'); });
    hit.addEventListener('pointermove', (e) => { if (needed()) follow(e); });
    hit.addEventListener('pointerleave', () => tag.classList.remove('is-on'));
    hit.addEventListener('click', () => tag.classList.remove('is-on'));
  }

  // The rocket takes the page with it: as it lifts off, the page scrolls to the top in
  // step with the flight. While it rides, the scene stays on the rocket; at the top its
  // pixels gather into the shape of the section there.
  let riding = false, rideStarted = false, arriving = false, arriveAt = 0;
  const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function launch() {
    if (reduce || launchT !== 0) return;
    launchT = 0.0001;
    riding = !!window.__lenis && window.scrollY > 200;
    rideStarted = false; arriving = false;
    // during the ride the pixels fly in front of the page, so sections with solid
    // backgrounds don't hide the rocket on its way up
    if (riding) document.documentElement.classList.add('px-ride');
  }
  const corner = new Vector3();
  function placeHit(showing) {
    if (!showing || launchT > 0 || reduce) {
      if (!hit.hidden) hit.hidden = true;
      if (tag) tag.classList.remove('is-on');
      return;
    }
    group.updateMatrixWorld();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [[ROCKET.x0, ROCKET.y0], [ROCKET.x1, ROCKET.y0], [ROCKET.x0, ROCKET.y1], [ROCKET.x1, ROCKET.y1]].forEach((c) => {
      corner.set(c[0], c[1], 0);
      group.localToWorld(corner);
      corner.project(camera);
      const sx = (corner.x + 1) / 2 * W, sy = (1 - corner.y) / 2 * H;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    });
    hit.hidden = false;
    hit.style.transform = 'translate(' + Math.round(x0) + 'px,' + Math.round(y0) + 'px)';
    hit.style.width = Math.round(x1 - x0) + 'px';
    hit.style.height = Math.round(y1 - y0) + 'px';
  }

  /* ---------- one pose and one shape per section ---------- */
  const keys = (opts.keys || []).map((k) => {
    const o = Object.assign({ shape: 'code', s: 1, sx: 0, sy: 0, rx: 0, ry: 0, op: 1, wave: 0 }, k);
    // phones: smaller shapes tucked against the edge, so they decorate instead of covering text
    if (small) Object.assign(o, { s: o.s * 0.62, sx: o.sx === 0 ? 0 : Math.sign(o.sx) * 0.32, op: o.op * 0.65 }, k.m || {});
    return o;
  });
  const FALLBACK = { wave: 0, shape: 'code', s: small ? 0.5 : 0.8, sx: small ? 0.32 : 0.34, sy: 0.04, rx: 0, ry: -16, op: small ? 0.3 : 0.45 };
  let anchors = [];
  function measure() {
    const vh = window.innerHeight, y0 = window.scrollY;
    // a short last section can't scroll to the middle of the screen; cap every anchor at
    // the bottom of the page so the last shape (the footer rocket) still fully forms
    const maxY = Math.max(0, document.documentElement.scrollHeight - vh - 2);
    const list = [];
    keys.forEach((k) => {
      const el = document.querySelector(k.el);
      if (!el) return;
      const r = el.getBoundingClientRect();
      list.push({ k, a: Math.min(maxY, y0 + r.top + Math.min(r.height, vh) * 0.5 - vh * 0.5) });
    });
    // a shape can be parked in a slot on the page (the footer rocket on phones): aim it at
    // the spot that element will be on screen once its section is reached
    list.forEach((p) => {
      if (!p.k.at || !W) return;
      const slot = document.querySelector(p.k.at);
      if (!slot || !slot.offsetWidth) return;
      const r = slot.getBoundingClientRect();
      p.k.sx = (r.left + r.width / 2 - W / 2) / W;
      p.k.sy = (r.top + y0 - p.a + r.height / 2 - H / 2) / H;
      // and size the rocket to the slot's height, whatever the camera's field of view
      if (p.k.shape === 'rocket') {
        const unit = H / (2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360));
        p.k.s = r.height / ((ROCKET.y1 - ROCKET.y0) * unit);
      }
    });
    list.sort((p, q) => p.a - q.a);
    // inner pages (about, blog) only have the footer from the list above: hold the page's
    // own shape until the footer is near, then build the same rocket as the homepage
    if (list.length < 3) {
      const foot = list.find((p) => p.k.shape === 'rocket');
      if (foot) {
        const hold = Math.max(0, Math.min(foot.a, foot.a - vh * 1.2));
        anchors = [{ k: FALLBACK, a: 0 }, { k: FALLBACK, a: hold }, foot];
        return;
      }
    }
    anchors = list;
  }
  // where are we between two sections, and how far along
  function segment(y) {
    const L = anchors;
    if (L.length < 3) return { A: FALLBACK, B: FALLBACK, t: 0 };
    if (y <= L[0].a) return { A: L[0].k, B: L[0].k, t: 0 };
    if (y >= L[L.length - 1].a) return { A: L[L.length - 1].k, B: L[L.length - 1].k, t: 0 };
    let i = 0;
    while (i < L.length - 2 && y > L[i + 1].a) i++;
    const A = L[i], B = L[i + 1];
    // hold each shape while its section is read; rebuild as the next section comes in
    const raw = clamp01((y - A.a) / Math.max(1, B.a - A.a));
    const t = smooth(clamp01((raw - 0.55) / 0.4));
    return { A: A.k, B: B.k, t };
  }

  /* ---------- manual shape from the config panel ---------- */
  let manual = null, manualFrom = null, manualTo = null, manualT = 1;
  function setManual(name) {
    const now = segment(window.scrollY);
    const showing = manual || (now.t < 0.5 ? now.A.shape : now.B.shape);
    manualFrom = showing;
    manual = name === 'auto' ? null : name;
    manualT = 0;
    if (!manual) manualTo = now.t < 0.5 ? now.A.shape : now.B.shape;
  }

  const cur = { s: 1, sx: 0, sy: 0, rx: 0, ry: 0, op: 1, wave: 0 };
  let first = true, light = 0, mx = 9, my = 9, tmx = 9, tmy = 9, px = 0, py = 0;
  let time = 0, lastY = window.scrollY, vel = 0, lean = 0, introT = reduce ? 1 : 0, introDur = 0, introOn = false, introStart = 0;
  let W = 0, H = 0, dtLast = 0.016;

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = W < 700 ? 64 : 48;
    camera.updateProjectionMatrix();
    mats.forEach((m) => { m.uniforms.uAspect.value = W / H; });
    measure();
  }
  resize();
  window.addEventListener('resize', () => { resize(); if (reduce) render(); });
  window.addEventListener('load', measure);
  // The pixels react to the pointer (tilt and the round push in the shader) everywhere
  // except over the hero banner, where they stay still.
  if (!reduce) {
    const hero = document.getElementById('home');
    let cx = -1, cy = -1;
    const overHero = () => {
      if (!hero) return false;
      const r = hero.getBoundingClientRect();
      return cy >= r.top && cy <= r.bottom;
    };
    const aim = () => {
      if (cx < 0 || overHero()) { tmx = tmy = 9; return; }
      tmx = cx / W * 2 - 1; tmy = -(cy / H * 2 - 1);
      px = tmx; py = tmy;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      cx = e.clientX; cy = e.clientY; aim();
    }, { passive: true });
    // the page can scroll under a still pointer, so check the hero again on scroll
    window.addEventListener('scroll', aim, { passive: true });
    document.addEventListener('pointerleave', () => { cx = cy = -1; tmx = tmy = 9; });
  }

  function render() {
    const seg = segment(window.scrollY);
    let a = seg.A.shape, b = seg.B.shape, t = seg.t;
    if (reduce) t = t < 0.5 ? 0 : 1;
    if (riding) { a = 'rocket'; b = 'rocket'; t = 0; }
    if (manual || manualT < 1) {
      manualT = Math.min(1, manualT + dtLast / 1.3);
      a = manualFrom; b = manual || manualTo; t = manualT;
    }
    load(a, b);
    // pose follows the scroll, eased
    const k = first ? 1 : 1 - Math.exp(-dtLast * 3.5);
    first = false;
    // (held still while the rocket carries the page to the top)
    if (!riding) POSE.forEach((p) => { cur[p] = lerp(cur[p], lerp(seg.A[p], seg.B[p], seg.t), k); });
    light = lerp(light, document.documentElement.classList.contains('is-light') ? 1 : 0, 1 - Math.exp(-dtLast * 4));

    group.scale.setScalar(cur.s);
    const sway = reduce ? 0 : Math.sin(time * 0.3) * 4;
    const tx = tmx > 2 ? 0 : px, ty = tmy > 2 ? 0 : py;
    // while scrolling the shape leans a little in the scroll direction, like a card in a
    // breeze, and settles back when the page stops; the pixels themselves stay put
    lean = lerp(lean, reduce || riding || arriving ? 0 : Math.max(-1, Math.min(1, vel / 2500)) * 9, 1 - Math.exp(-dtLast * 5));
    group.rotation.set((cur.rx - ty * 5 + lean) * Math.PI / 180, (cur.ry + tx * 8 + sway) * Math.PI / 180, 0);
    camera.setViewOffset(W, H, -cur.sx * W, -cur.sy * H, W, H);

    // the rocket can be launched only while it is the shape on screen
    const rocketShown = !manual && manualT >= 1 && ((t < 0.12 && a === 'rocket') || (t > 0.88 && b === 'rocket'));
    if (launchT > 0) {
      launchT = rocketShown || riding || arriving ? launchT + dtLast : 0;
      // lift-off: the page follows the rocket up to the top
      if (riding && !rideStarted && launchT > 0.42) {
        rideStarted = true;
        window.__lenis.scrollTo(0, {
          duration: 1.75, easing: easeInOutCubic, lock: true, force: true,
          onComplete: () => { riding = false; arriving = true; arriveAt = launchT; document.documentElement.classList.remove('px-ride'); },
        });
      }
      if (launchT > LAUNCH_END) { launchT = 0; riding = false; arriving = false; }
    }
    if (launchT === 0 && riding) { riding = false; document.documentElement.classList.remove('px-ride'); }
    smoke.visible = launchT > 0;
    smokeMat.uniforms.uLaunch.value = launchT;
    // after the ride the smoke clears quickly, so it never swings with the new pose
    const clear = arriving ? Math.max(0, 1 - (launchT - arriveAt) / 0.45) : 1;
    smokeMat.uniforms.uOpacity.value = (cur.op * (1 - light) + 0.25) * clear;
    placeHit(rocketShown);

    mats.forEach((m) => {
      const u = m.uniforms;
      u.uT.value = t; u.uTime.value = time; u.uIntro.value = introT; u.uLaunch.value = launchT;
      u.uMouse.value[0] = mx; u.uMouse.value[1] = my;
      u.uWave.value = reduce ? 0 : cur.wave;
    });
    glowMat.uniforms.uOpacity.value = cur.op * (1 - light);
    inkMat.uniforms.uOpacity.value = cur.op * light * (small ? 0.45 : 0.7);
    glow.visible = glowMat.uniforms.uOpacity.value > 0.01;
    ink.visible = inkMat.uniforms.uOpacity.value > 0.01;
    renderer.render(scene, camera);
  }

  /* ---------- loop ---------- */
  let last = performance.now(), running = false, raf = 0, slow = 0, frames = 0, degraded = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; dtLast = dt; time += dt;
    const y = window.scrollY;
    vel = lerp(vel, (y - lastY) / Math.max(dt, 0.001), 0.15);
    lastY = y;
    mx = lerp(mx, tmx, 1 - Math.exp(-dt * 6));
    my = lerp(my, tmy, 1 - Math.exp(-dt * 6));
    // wall-clock time, so a slow first frame never stretches the intro
    if (introOn) { introT = Math.min(1, (now - introStart) / 1000 / introDur); if (introT >= 1) introOn = false; }
    render();
    if (!degraded) {
      frames++;
      if (dt > 0.03) slow++;
      if (frames >= 120) {
        if (slow > 50) {
          degraded = true; pr = 1; renderer.setPixelRatio(1); resize();
          mats.forEach((m) => { m.uniforms.uPR.value = 1; });
          smokeMat.uniforms.uPR.value = 1;
          glow.geometry.setDrawRange(0, Math.round(N * 0.6));
        }
        frames = 0; slow = 0;
      }
    }
  }
  function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });

  if (reduce) {
    render();
    let r = 0;
    const redraw = () => { cancelAnimationFrame(r); r = requestAnimationFrame(() => { dtLast = 1; render(); }); };
    window.addEventListener('scroll', redraw, { passive: true });
    new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } else {
    start();
  }

  let lastH = 0;
  setInterval(() => { const h = document.documentElement.scrollHeight; if (h !== lastH) { lastH = h; measure(); } }, 1200);

  return {
    params,
    intro(seconds) { if (reduce) return; introT = 0; introDur = seconds || 2; introStart = performance.now(); introOn = true; },
    showNow() { introT = 1; introOn = false; },
    set(next) {
      let rebuild = false;
      for (const k in next) {
        if (k === 'count') rebuild = true;
        if (k === 'shape' && next.shape !== (manual || 'auto')) setManual(next.shape);
        params[k] = next[k];
      }
      if (rebuild) build();
      mats.forEach((m) => { m.uniforms.uSize.value = params.size; m.uniforms.uForce.value = params.cursor; });
      smokeMat.uniforms.uSize.value = params.size;
      glowMat.uniforms.uC1.value.set(params.colorA);
      glowMat.uniforms.uC2.value.set(params.colorB);
      if (reduce) render();
    },
    measure,
    // launch the footer rocket (only while it is on screen)
    launch,
  };
}
