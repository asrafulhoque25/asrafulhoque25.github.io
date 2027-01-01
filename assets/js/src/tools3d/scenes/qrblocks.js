// A QR code built from blocks on a tile. Each dark module is a small cube in
// your code colour standing on a tile in your background colour; when the
// content changes, the blocks drop away and the new code rises in a wave
// from the top-left corner, so you can see how much the pattern changed.
import { Group, Mesh, BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';

const SIZE = 3.4; // tile width in scene units

export default function qrScene(canvas) {
  const stage = createStage(canvas, { distance: 10, target: [0, 1.6, 0], yaw: -0.45, pitch: 0.5, maxPitch: 1.25 });
  const { pivot } = stage;
  const tileMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  const blockMat = new MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.35, metalness: 0.1 });
  const group = new Group();
  group.position.y = 1.55;
  group.rotation.x = -1.02;
  pivot.add(group);
  const tile = new Mesh(new RoundedBoxGeometry(SIZE + 0.3, SIZE + 0.3, 0.16, 4, 0.06), tileMat);
  tile.castShadow = true;
  tile.receiveShadow = true;
  group.add(tile);

  const dummy = new Object3D();
  let mesh = null;
  let cells = []; // [{ x, y, d }] d = delay by distance from the corner
  let cell = 0.1;
  let born = 0;
  let now = 0;

  function rebuild(m, quiet) {
    if (mesh) { group.remove(mesh); mesh.geometry.dispose(); }
    cells = [];
    const n = m.n + quiet * 2;
    cell = SIZE / n;
    for (let r = 0; r < m.n; r++) {
      for (let c = 0; c < m.n; c++) {
        if (!m.rows[r][c]) continue;
        cells.push({ x: -SIZE / 2 + (c + quiet + 0.5) * cell, y: SIZE / 2 - (r + quiet + 0.5) * cell, d: (r + c) / (m.n * 2) });
      }
    }
    mesh = new InstancedMesh(new BoxGeometry(cell * 0.96, cell * 0.96, 1), blockMat, Math.max(1, cells.length));
    mesh.castShadow = true;
    group.add(mesh);
    born = now;
  }

  stage.onFrame((dt, t) => {
    now = t;
    group.position.y = 1.55 + (reduceMotion ? 0 : Math.sin(t * 1.2) * 0.04);
    if (!mesh) return;
    const age = t - born;
    cells.forEach((p, i) => {
      // Each block rises after a delay that grows from the top-left corner
      const k = reduceMotion ? 1 : Math.max(0, Math.min(1, (age - p.d * 0.9) / 0.35));
      const e = 1 - (1 - k) ** 3;
      const h = cell * 0.9 * e + 0.001;
      dummy.position.set(p.x, p.y, 0.08 + h / 2);
      dummy.scale.set(1, 1, h);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(8.2, 2.9 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  return {
    // m from qrMatrix(), or null for empty; colours as CSS hex
    set(m, { fg = '#0b0c10', bg = '#ffffff', quiet = 4, text = '' } = {}) {
      blockMat.color = new Color(fg);
      tileMat.color = new Color(bg);
      if (m) rebuild(m, Math.min(quiet, 4));
      else if (mesh) { group.remove(mesh); mesh = null; }
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
