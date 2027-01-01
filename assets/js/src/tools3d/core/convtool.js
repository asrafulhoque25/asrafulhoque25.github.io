// A two-box converter wired to a 3D scene: push(scene, a, b, dp, first) updates
// the model each time the value changes (first is true on the first call).
import { $, converter, reveals, mountScene } from './ui.js';

export function convTool({ scene, push, ...cfg }) {
  let sc = null;
  let last = null;
  let c = null;
  const user = cfg.onChange;
  c = converter({
    ...cfg,
    onChange: (a, b) => {
      last = { a, b };
      if (sc) push(sc, a, b, c ? c.dp : cfg.dp, false);
      if (user) user(a, b);
    },
  });
  mountScene($('[data-stage]'), scene, (s) => {
    sc = s;
    if (last) push(s, last.a, last.b, c.dp, true);
  });
  reveals();
  return c;
}
