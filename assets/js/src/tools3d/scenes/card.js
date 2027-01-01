// A UI card floating over the floor. Its face is drawn from what you make (a
// gradient, a shadow setting, text at a size), it lifts higher for bigger
// shadows, and its shadow on the floor follows the offset and blur you set.
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const CW = 3.2;
const CH = 2.1;

export default function cardScene(canvas) {
  const stage = createStage(canvas, { distance: 10, target: [0, 1.7, 0], yaw: -0.4, pitch: 0.42, maxPitch: 1.2, shadow: false });
  const { pivot } = stage;

  // Floor with a soft shadow drawn on a canvas
  const floorTex = canvasTex(512, 512, () => {});
  const floor = new Mesh(new PlaneGeometry(7, 7), new MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  pivot.add(floor);

  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 1024;
  faceCanvas.height = 672;
  const faceTex = new CanvasTexture(faceCanvas);
  faceTex.colorSpace = SRGBColorSpace;
  const side = new MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5 });
  const face = new MeshBasicMaterial({ map: faceTex }); // unlit, so colours show exactly as picked
  const card = new Group();
  pivot.add(card);
  const body = new Mesh(new RoundedBoxGeometry(CW, CH, 0.08, 4, 0.04), [side, side, side, side, face, side]);
  card.add(body);

  let lift = 0.8;
  let goalLift = 0.8;
  let sh = { x: 0, y: 8, blur: 24, spread: 0, color: 'rgba(0,0,0,.35)' };
  let t0 = 0;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  function drawShadow() {
    redraw(floorTex, (x, w, h) => {
      const s = w / 7; // pixels per scene unit
      const k = s / 120; // CSS px to floor pixels, roughly
      x.save();
      x.filter = `blur(${Math.max(1, sh.blur * k * 1.4)}px)`;
      x.fillStyle = sh.color;
      const pw = CW * s + sh.spread * k * 2;
      const ph = CH * s * 0.55 + sh.spread * k * 2;
      x.beginPath();
      x.roundRect(w / 2 - pw / 2 + sh.x * k * 1.4, h / 2 - ph / 2 + sh.y * k * 1.4, pw, ph, 30);
      x.fill();
      x.restore();
    });
  }

  stage.onFrame((dt, t) => {
    t0 = t;
    lift += (goalLift - lift) * (reduceMotion ? 1 : Math.min(1, dt * 4));
    card.position.y = 0.3 + CH / 2 * 0 + lift + (reduceMotion ? 0 : Math.sin(t * 1.4) * 0.04);
    card.rotation.x = -1.05;
    card.rotation.z = reduceMotion ? 0 : Math.sin(t * 0.7) * 0.03;
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(8.5, 2.6 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();
  void t0;

  return {
    // draw(x, w, h) paints the card face; shadow = { x, y, blur, spread, color } in CSS px
    set({ draw, shadow, text }) {
      if (draw) {
        const x = faceCanvas.getContext('2d');
        x.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
        draw(x, faceCanvas.width, faceCanvas.height);
        faceTex.needsUpdate = true;
      }
      if (shadow) {
        sh = { ...sh, ...shadow };
        goalLift = 0.25 + Math.min(1.6, (Math.abs(sh.y) + sh.blur) / 60);
      }
      drawShadow();
      if (tag && text) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
