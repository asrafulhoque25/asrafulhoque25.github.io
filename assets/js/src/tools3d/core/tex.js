// Canvas-drawn textures and text for the 3D scenes
import { CanvasTexture, SRGBColorSpace, Sprite, SpriteMaterial } from 'three';

export function canvasTex(w, h, draw, { srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.canvas = c;
  return t;
}

// Redraw an existing canvas texture in place
export function redraw(tex, draw) {
  const c = tex.userData.canvas;
  const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  draw(x, c.width, c.height);
  tex.needsUpdate = true;
}

// A flat text label that always faces the camera
export function textSprite(text, { size = 64, color = '#fff', bg = null, weight = 800, font = 'Inter, system-ui, sans-serif', pad = 18, height = 0.4 } = {}) {
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = `${weight} ${size}px ${font}`;
  const w = Math.ceil(probe.measureText(text).width + pad * 2);
  const h = Math.ceil(size * 1.5);
  const tex = canvasTex(w, h, (x) => {
    if (bg) {
      x.fillStyle = bg;
      const r = h / 2;
      x.beginPath();
      x.moveTo(r, 0); x.lineTo(w - r, 0); x.arc(w - r, r, r, -Math.PI / 2, Math.PI / 2); x.lineTo(r, h); x.arc(r, r, r, Math.PI / 2, -Math.PI / 2);
      x.fill();
    }
    x.font = `${weight} ${size}px ${font}`;
    x.fillStyle = color;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + size * 0.04);
  });
  const s = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set((height * w) / h, height, 1);
  return s;
}
