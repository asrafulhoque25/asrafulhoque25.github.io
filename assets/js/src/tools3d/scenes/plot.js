// A square plot of land with a fence, drawn to scale next to a house, a tree
// and a person, so you can see how big an area really is. The plot grows and
// shrinks as you type; the sides are labelled in feet and metres.
import { Group, Mesh, BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, CapsuleGeometry, MeshStandardMaterial, RepeatWrapping } from 'three';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, textSprite } from '../core/tex.js';

const FIELD = 4.6; // the largest plot side on screen
const FT_PER_M = 3.28084;
const RANGES = [150, 1500, 15000, 150000, 1.5e6, 1.5e7, 1.5e8, 1.5e9];

export default function plotScene(canvas) {
  const stage = createStage(canvas, { distance: 12, target: [0, 0.3, 0], yaw: -0.55, pitch: 0.72, minPitch: 0.3, maxPitch: 1.3 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(7, 7, 1); stage.floor.position.y = 0.001; }

  // Ground around the plot
  const ground = new Mesh(new BoxGeometry(FIELD + 1.4, 0.08, FIELD + 1.4), new MeshStandardMaterial({ color: 0x20232c, roughness: 0.95 }));
  ground.position.y = 0.04;
  pivot.add(ground);

  const grassTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#2e8f4e';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = Math.random() > 0.5 ? '#38a85c' : '#267a42';
      x.fillRect(Math.random() * w, Math.random() * h, 2, 5);
    }
    x.strokeStyle = 'rgba(255,255,255,.18)';
    x.lineWidth = 3;
    x.strokeRect(0, 0, w, h);
  });
  grassTex.wrapS = grassTex.wrapT = RepeatWrapping;
  const plot = new Mesh(new BoxGeometry(1, 0.06, 1), new MeshStandardMaterial({ map: grassTex, roughness: 0.9 }));
  plot.position.y = 0.11;
  pivot.add(plot);

  // Fence: four rails and posts at the corners
  const wood = new MeshStandardMaterial({ color: 0xd9a066, roughness: 0.8 });
  const rails = [0, 1, 2, 3].map(() => { const m = new Mesh(new BoxGeometry(1, 0.05, 0.05), wood); pivot.add(m); return m; });
  const corners = [0, 1, 2, 3].map(() => { const m = new Mesh(new BoxGeometry(0.08, 0.32, 0.08), wood); pivot.add(m); return m; });

  // Things of known size: a house (about 32 ft square), a tree, a person (5 ft 7 in)
  const house = new Group();
  const walls = new Mesh(new BoxGeometry(1, 0.62, 1), new MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.7 }));
  walls.position.y = 0.31;
  const roof = new Mesh(new ConeGeometry(0.78, 0.45, 4), new MeshStandardMaterial({ color: 0xe63329, roughness: 0.6 }));
  roof.position.y = 0.84;
  roof.rotation.y = Math.PI / 4;
  const door = new Mesh(new BoxGeometry(0.2, 0.32, 0.02), new MeshStandardMaterial({ color: 0x4d6bff }));
  door.position.set(0, 0.16, 0.51);
  house.add(walls, roof, door);
  pivot.add(house);
  const tree = new Group();
  const trunk = new Mesh(new CylinderGeometry(0.06, 0.08, 0.5, 10), new MeshStandardMaterial({ color: 0x7a5230 }));
  trunk.position.y = 0.25;
  const crown = new Mesh(new SphereGeometry(0.34, 16, 12), new MeshStandardMaterial({ color: 0x1f9d55, roughness: 0.8 }));
  crown.position.y = 0.7;
  tree.add(trunk, crown);
  pivot.add(tree);
  const person = new Group();
  const bodyM = new Mesh(new CapsuleGeometry(0.16, 0.5, 6, 12), new MeshStandardMaterial({ color: 0x4d6bff }));
  bodyM.position.y = 0.42;
  const head = new Mesh(new SphereGeometry(0.13, 16, 12), new MeshStandardMaterial({ color: 0xf2c6a0 }));
  head.position.y = 0.92;
  person.add(bodyM, head);
  pivot.add(person);

  const labels = new Group();
  pivot.add(labels);
  let sideW = 1;
  let goalW = 1;
  let range = 15000;
  let k = FIELD / Math.sqrt(range); // scene units per foot
  let sideFt = 0;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  function place(obj, heightFt, baseHeight, x, z) {
    // Show a reference only when it is a sensible size on screen
    const s = (heightFt * k) / baseHeight;
    const h = heightFt * k;
    obj.visible = h > 0.12 && h < 2.6;
    obj.scale.setScalar(s);
    obj.position.set(x, 0.14, z);
  }

  function relabel() {
    labels.children.forEach((c) => { c.material.map.dispose(); c.material.dispose(); });
    labels.clear();
    const ft = sideFt;
    const txt = ft >= 5280 ? `${(ft / 5280).toFixed(2)} mi` : `${ft >= 100 ? Math.round(ft) : ft.toFixed(1)} ft`;
    const m = ft / FT_PER_M;
    const mtxt = m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${m >= 100 ? Math.round(m) : m.toFixed(1)} m`;
    const s = textSprite(`${txt} · ${mtxt}`, { size: 40, color: '#ffffff', bg: 'rgba(10,11,16,.75)', weight: 800, height: 0.26, pad: 14 });
    labels.add(s);
  }

  stage.onFrame(() => {
    sideW += (goalW - sideW) * (reduceMotion ? 1 : 0.12);
    const w = Math.max(0.02, sideW);
    plot.scale.set(w, 1, w);
    grassTex.repeat.set(Math.max(1, w * 1.6), Math.max(1, w * 1.6));
    const hw = w / 2;
    const y = 0.26;
    rails[0].position.set(0, y, -hw); rails[0].scale.x = w;
    rails[1].position.set(0, y, hw); rails[1].scale.x = w;
    rails[2].position.set(-hw, y, 0); rails[2].rotation.y = Math.PI / 2; rails[2].scale.x = w;
    rails[3].position.set(hw, y, 0); rails[3].rotation.y = Math.PI / 2; rails[3].scale.x = w;
    corners.forEach((c, i) => c.position.set((i % 2 ? 1 : -1) * hw, 0.27, (i < 2 ? -1 : 1) * hw));
    // References stand just outside the plot's front-right corner
    const off = hw + 0.35;
    place(house, 20, 1.06, off + 0.4, -hw + 0.2);
    place(tree, 25, 1.04, -off - 0.2, -hw + 0.3);
    place(person, 5.6, 1.05, off, hw + 0.2);
    if (labels.children[0]) labels.children[0].position.set(0, 0.5, hw + 0.45);
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(11, 5.1 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    set(sqft, text) {
      const v = Math.max(0, Number.isFinite(sqft) ? sqft : 0);
      const r = RANGES.find((x) => v <= x) || RANGES[RANGES.length - 1];
      if (r !== range) { range = r; k = FIELD / Math.sqrt(range); sideW = 0.02; }
      sideFt = Math.sqrt(v);
      goalW = sideFt * k;
      relabel();
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
