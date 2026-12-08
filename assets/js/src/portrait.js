/* =========================================================
   3D portrait (Three.js)
   The hero photo becomes a real 3D shape. A depth map, made
   from the photo with Depth Anything V2, pushes a dense mesh
   forward and back, so the face turns with the mouse.

   Two layers share the same depth:
   - a textured mesh, which keeps the photo sharp
   - a cloud of points, which builds the portrait on load
     and breaks it apart again as the hero scrolls away

   Lime (#CFFF00) shows up as rim light on the edges, a scan
   line that passes over now and then, and depth contour lines
   around the cursor.
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, Mesh, ShaderMaterial,
  Texture, BufferGeometry, BufferAttribute, Points, Group, Raycaster, Vector2,
  MeshBasicMaterial, LinearFilter, NormalBlending, Color, DoubleSide
} from 'three';

const LIME = new Color('#cfff00');

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

function pixels(im, size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0, size, size);
  return x.getImageData(0, 0, size, size).data;
}

function texture(im) {
  const t = new Texture(im);
  t.minFilter = LinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/* ---------- shaders ---------- */
const MESH_VERT = /* glsl */`
  uniform sampler2D uDepth;
  uniform float uDepthScale;
  uniform vec2 uCursor;
  uniform float uCursorAmt;
  varying vec2 vUv;
  varying float vD;
  varying vec3 vN;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vD = d;
    // normal from the smoothed depth, turned with the portrait
    const float e = 0.006;
    float gx = texture2D(uDepth, uv + vec2(e, 0.0)).g - texture2D(uDepth, uv - vec2(e, 0.0)).g;
    float gy = texture2D(uDepth, uv + vec2(0.0, e)).g - texture2D(uDepth, uv - vec2(0.0, e)).g;
    vec3 n = normalize(vec3(-gx, -gy, 4.0 * e / uDepthScale));
    vN = normalize(mat3(modelMatrix) * n);
    vec3 p = position;
    p.z += (d - 0.5) * uDepthScale;
    // the surface swells a little towards the cursor
    float c = smoothstep(0.2, 0.0, distance(uv, uCursor)) * uCursorAmt;
    p.z += c * 0.05;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const MESH_FRAG = /* glsl */`
  uniform sampler2D uMap;
  uniform vec3 uLime;
  uniform float uTime;
  uniform float uBuild;     // 0..1.15: the scan that prints the mesh, bottom to top
  uniform float uFade;      // overall opacity (scroll)
  uniform float uScan;      // y of the idle scan line, below 0 when off
  uniform vec2 uCursor;
  uniform float uCursorAmt;
  varying vec2 vUv;
  varying float vD;
  varying vec3 vN;
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.3) discard;
    vec3 col = tex.rgb;

    vec3 n = normalize(vN);
    float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.5);
    float side = smoothstep(-0.25, 0.85, n.x);
    col += uLime * rim * side * 0.85;          // lime light from the right
    col *= 0.9 + 0.1 * clamp(n.z, 0.0, 1.0);   // a little shape in the shadows

    // depth contour lines around the cursor, like a 3D scan
    float k = vD * 44.0 - uTime * 0.35;
    float f = fract(k);
    float w = fwidth(k) * 1.2;
    float line = 1.0 - smoothstep(0.0, w, min(f, 1.0 - f));
    float near = smoothstep(0.24, 0.02, distance(vUv, uCursor)) * uCursorAmt;
    col = mix(col, uLime, line * near * 0.85);

    // idle scan line
    float s = abs(vUv.y - uScan);
    col = mix(col, uLime, (smoothstep(0.006, 0.0, s) * 0.9 + smoothstep(0.08, 0.0, s) * 0.12) * step(0.0, uScan));

    // build-in: only what the scan has passed is solid, with a lime edge
    float edge = uBuild - vUv.y;
    if (edge < 0.0) discard;
    col = mix(col, uLime, smoothstep(0.06, 0.0, edge) * step(uBuild, 1.05));

    float bottom = smoothstep(0.0, 0.26, vUv.y);
    gl_FragColor = vec4(col, tex.a * bottom * uFade);
  }
`;

const PTS_VERT = /* glsl */`
  attribute vec3 aColor;
  attribute vec4 aRand;
  uniform float uDepthScale;
  uniform float uIntro;     // 0..1 points fly in
  uniform float uScatter;   // 0..1 scroll break-up
  uniform float uTime;
  uniform float uSize;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vLime;
  varying float vY;
  void main() {
    vec3 home = position;
    home.z = (position.z - 0.5) * uDepthScale;
    vY = position.y;

    // fly in from a loose cloud, bottom rows first
    float delay = (position.y + 1.0) * 0.22 + aRand.w * 0.25;
    float t = clamp((uIntro * 1.55 - delay) / 0.75, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);
    vec3 from = home + aRand.xyz * vec3(2.6, 1.8, 2.4) + vec3(0.0, -0.6, 0.0);
    vec3 p = mix(from, home, t);

    // break up on scroll: drift outwards and up, with a slow swirl
    float s = uScatter * (0.6 + aRand.w * 0.8);
    p += aRand.xyz * vec3(2.2, 1.6, 2.0) * s;
    p.y += s * s * 1.4;
    float a = s * 2.4 * (aRand.w - 0.5);
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
    p += 0.004 * sin(uTime * 1.3 + aRand.xyz * 30.0);

    vLime = max(1.0 - t, clamp(uScatter * 1.6 - aRand.w * 0.4, 0.0, 1.0));
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uDpr * (1.0 + vLime * 0.8) / -mv.z;
  }
`;

const PTS_FRAG = /* glsl */`
  uniform vec3 uLime;
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vLime;
  varying float vY;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 col = mix(vColor, uLime, clamp(vLime, 0.0, 1.0));
    float bottom = smoothstep(-1.0, -0.5, vY);
    gl_FragColor = vec4(col, uAlpha * bottom);
  }
`;

export async function createPortrait(figure, opts = {}) {
  const small = !!opts.small;
  const src = opts.src || 'assets/images/asraful-cutout.webp';
  const depthSrc = opts.depth || 'assets/images/asraful-depth.png';
  const [photo, depth] = await Promise.all([loadImage(src), loadImage(depthSrc)]);

  const canvas = document.createElement('canvas');
  canvas.className = 'px__3d';
  canvas.setAttribute('aria-hidden', 'true');
  figure.appendChild(canvas);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 30);
  camera.position.set(0, 0, 4.3);
  const group = new Group();
  group.position.y = -0.07;           // feet of the photo sit on the bottom edge
  scene.add(group);

  const DEPTH = 0.62;
  const mapTex = texture(photo);
  const depthTex = texture(depth);
  const cursor = new Vector2(-9, -9);

  /* ---- the solid, photo-sharp mesh ---- */
  const seg = small ? 160 : 260;
  const meshMat = new ShaderMaterial({
    vertexShader: MESH_VERT,
    fragmentShader: MESH_FRAG,
    transparent: true,
    depthWrite: true,
    side: DoubleSide,
    uniforms: {
      uMap: { value: mapTex },
      uDepth: { value: depthTex },
      uDepthScale: { value: DEPTH },
      uLime: { value: LIME },
      uTime: { value: 0 },
      uBuild: { value: 0 },
      uFade: { value: 1 },
      uScan: { value: -1 },
      uCursor: { value: cursor },
      uCursorAmt: { value: 0 },
    },
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2, seg, seg), meshMat);
  mesh.renderOrder = 1;
  group.add(mesh);

  /* ---- the points: one per sample of the photo ---- */
  const N = small ? 150 : 230;
  const col = pixels(photo, N);
  const dep = pixels(depth, N);
  const pos = [], clr = [], rnd = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (col[i + 3] < 140) continue;
      pos.push((x + 0.5) / N * 2 - 1, 1 - (y + 0.5) / N * 2, dep[i] / 255);
      clr.push(col[i] / 255, col[i + 1] / 255, col[i + 2] / 255);
      // a random direction, weighted outwards and up
      const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1);
      const r = 0.35 + Math.random() * 0.65;
      rnd.push(Math.sin(ph) * Math.cos(th) * r, Math.abs(Math.cos(ph)) * r * 0.8, Math.sin(ph) * Math.sin(th) * r, Math.random());
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('aColor', new BufferAttribute(new Float32Array(clr), 3));
  geo.setAttribute('aRand', new BufferAttribute(new Float32Array(rnd), 4));
  const ptsMat = new ShaderMaterial({
    vertexShader: PTS_VERT,
    fragmentShader: PTS_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: NormalBlending,
    uniforms: {
      uDepthScale: { value: DEPTH },
      uIntro: { value: 0 },
      uScatter: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 1 },
      uDpr: { value: dpr },
      uLime: { value: LIME },
      uAlpha: { value: 0 },
    },
  });
  const points = new Points(geo, ptsMat);
  points.renderOrder = 2;
  group.add(points);

  /* ---- a flat, invisible copy of the plane, for finding the cursor on the face ---- */
  const hit = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ visible: false }));
  group.add(hit);
  const ray = new Raycaster();
  const ndc = new Vector2();

  /* ---- size ---- */
  // The canvas reaches past the photo (see .px__3d in main.css) so flying points
  // never meet a hard edge. The camera's view is shifted so the photo area of the
  // canvas still shows the 2 x 2 portrait at exactly the photo's size and place.
  const DIST = camera.position.z;
  const VIS = 2 * DIST * Math.tan((28 * Math.PI) / 360);   // world height that fills the photo
  function resize() {
    const W = Math.max(1, figure.clientWidth);
    const H = Math.max(1, figure.clientHeight);
    const Wc = Math.max(1, canvas.clientWidth);
    const Hc = Math.max(1, canvas.clientHeight);
    const unit = VIS / H;                                       // world units per CSS pixel
    const cx = -canvas.offsetLeft + W / 2, cy = -canvas.offsetTop + H / 2;
    const fw = 2 * Math.max(cx, Wc - cx), fh = 2 * Math.max(cy, Hc - cy);
    // keep big canvases light: cap the drawing buffer at about 7 million pixels
    const r = Math.min(dpr, Math.sqrt(7e6 / (Wc * Hc)));
    renderer.setPixelRatio(r);
    ptsMat.uniforms.uDpr.value = r;
    renderer.setSize(Wc, Hc, false);
    camera.fov = (2 * Math.atan((fh * unit) / 2 / DIST) * 180) / Math.PI;
    camera.aspect = fw / fh;
    camera.setViewOffset(fw, fh, fw / 2 - cx, fh / 2 - cy, Wc, Hc);
    camera.updateProjectionMatrix();
    // a point a little wider than the gap between samples, so the cloud reads as a solid face
    ptsMat.uniforms.uSize.value = ((2 / N) / unit) * 1.45 * DIST;
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(figure);
  ro.observe(canvas);

  /* ---- input ---- */
  const fine = window.matchMedia('(pointer: fine)').matches;
  let mx = 0, my = 0, tx = 0, ty = 0, over = 0, overT = 0;
  if (fine) {
    window.addEventListener('pointermove', (e) => {
      tx = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      ty = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      overT = (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) ? 1 : 0;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { overT = 0; tx = 0; ty = 0; });
  }

  /* ---- timeline state ---- */
  let introStart = -1;
  let built = false;
  let visible = true;
  let scanAt = 4;                     // seconds until the next idle scan
  const t0 = performance.now();
  let last = t0;

  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { rootMargin: '120px' });
  io.observe(figure);

  function scatterAmount() {
    // nothing for the first third of the hero scroll, then the face breaks into points
    const p = window.scrollY / (window.innerHeight * (small ? 0.9 : 1.15));
    return clamp((p - 0.32) / 0.68, 0, 1);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    const time = (now - t0) / 1000;
    meshMat.uniforms.uTime.value = time;
    ptsMat.uniforms.uTime.value = time;

    // build-in: points fly in, then the scan line prints the solid face bottom to top
    if (introStart >= 0 && !built) {
      const it = (now - introStart) / 1000;
      ptsMat.uniforms.uIntro.value = clamp(it / 2.1, 0, 1);
      meshMat.uniforms.uBuild.value = clamp((it - 1.15) / 1.5, 0, 1) * 1.15;
      if (it > 2.7) built = true;
    }
    const sc = scatterAmount();
    ptsMat.uniforms.uScatter.value = sc;
    const build = meshMat.uniforms.uBuild.value;
    // points show while the face is being built, and again as it breaks apart
    const pointsIn = introStart < 0 ? 0 : clamp(1 - (build - 0.6) / 0.5, 0, 1);
    ptsMat.uniforms.uAlpha.value = Math.max(pointsIn, clamp(sc * 3, 0, 1));
    meshMat.uniforms.uFade.value = clamp(1 - sc * 2.2, 0, 1);
    mesh.visible = meshMat.uniforms.uFade.value > 0.001 && build > 0;
    points.visible = ptsMat.uniforms.uAlpha.value > 0.001;

    // idle scan line, every few seconds once the face is built
    if (built && sc < 0.05) {
      scanAt -= dt;
      if (scanAt < 0) {
        const s = 1.1 + scanAt * 0.55;      // top to bottom in about two seconds
        meshMat.uniforms.uScan.value = s;
        if (s < -0.1) { scanAt = 5 + Math.random() * 3; meshMat.uniforms.uScan.value = -1; }
      }
    }

    // turn towards the mouse, with a slow sway when it rests
    mx += (tx - mx) * Math.min(1, dt * 3);
    my += (ty - my) * Math.min(1, dt * 3);
    const sway = fine ? 0.05 : 0.16;
    group.rotation.y = mx * 0.42 + Math.sin(time * 0.45) * sway;
    group.rotation.x = my * 0.16 + Math.sin(time * 0.31) * sway * 0.3;

    // cursor position on the face, for the contour lines
    over += (overT - over) * Math.min(1, dt * 5);
    if (fine && overT) {
      group.updateMatrixWorld();
      ray.setFromCamera(ndc, camera);
      const h = ray.intersectObject(hit)[0];
      if (h && h.uv) cursor.lerp(h.uv, Math.min(1, dt * 12));
    }
    meshMat.uniforms.uCursorAmt.value = built ? over : 0;

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  return {
    intro() {
      if (introStart >= 0) return;
      introStart = performance.now();
      figure.classList.add('px__portrait--3d');
    },
    // show the finished face at once (no boot screen, or motion turned down)
    show() {
      introStart = performance.now() - 3000;
      ptsMat.uniforms.uIntro.value = 1;
      meshMat.uniforms.uBuild.value = 1.15;
      built = true;
      figure.classList.add('px__portrait--3d');
    },
    dispose() {
      ro.disconnect(); io.disconnect();
      geo.dispose(); mesh.geometry.dispose(); meshMat.dispose(); ptsMat.dispose();
      mapTex.dispose(); depthTex.dispose(); renderer.dispose(); canvas.remove();
    },
  };
}
