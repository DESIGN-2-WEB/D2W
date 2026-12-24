import * as THREE from 'three';
import { at, box, canvasTexture, cylinder, easeOut, group, polygon, extrude, rings, screenPlane, type Materials } from './parts';
import { drawLaptop, drawPhone, ORDERS } from './screens';
import type { SceneDef } from './stage';

const OPEN = -0.24;
const CLOSED = Math.PI / 2 - 0.02;

/** A laptop that opens onto a working app, with a phone, floating pieces and the two rings of the logo. */
export function heroScene(m: Materials): SceneDef {
  let done = 1;
  const desk = canvasTexture(1000, 640, (ctx) => drawLaptop(ctx, done));
  const mobile = canvasTexture(464, 960, (ctx) => drawPhone(ctx, done));

  // Laptop
  const keys = new THREE.InstancedMesh(box(0.2, 0.05, 0.2, m.dark, 0.02).geometry, m.dark, 52);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 52; i++) {
    keys.setMatrixAt(i, matrix.makeTranslation(-1.44 + (i % 13) * 0.24, 0.1, -0.78 + Math.floor(i / 13) * 0.25));
  }
  const lid = group(box(3.5, 2.3, 0.09, m.graphite, 0.045).translateY(1.15));
  lid.add(at(screenPlane(3.32, 2.12, 0.05, desk.texture), 0, 1.16, 0.052));
  at(lid, 0, 0.08, -1.14);
  const laptop = group(
    box(3.5, 0.15, 2.35, m.graphite, 0.07),
    keys,
    at(box(1.2, 0.02, 0.66, m.dark, 0.01), 0, 0.075, 0.66),
    lid,
  );

  // Phone
  const phone = group(
    box(0.94, 1.9, 0.1, m.graphite, 0.05),
    at(screenPlane(0.84, 1.78, 0.08, mobile.texture), 0, 0, 0.056),
  );

  // Floating pieces: a finished task, a small chart, coins
  const tick = polygon([[-0.2, 0.02], [-0.12, 0.1], [-0.05, 0.03], [0.14, 0.22], [0.22, 0.14], [-0.05, -0.13]]);
  const task = group(box(0.72, 0.72, 0.3, m.red, 0.12), at(extrude(tick, 0.06, m.white, 0.01), 0, -0.04, 0.17));
  const chart = group(
    ...[0.35, 0.6, 0.45, 0.85].map((h, i) => at(box(0.17, h, 0.17, i === 3 ? m.red : m.white, 0.04), i * 0.24 - 0.36, h / 2, 0)),
  );
  const coins = group(...[0, 1, 2].map((i) => at(cylinder(0.26, 0.07, m.chrome), (i % 2) * 0.05, i * 0.09, 0)));

  const [ringA, ringB] = rings(m, 2.6, 0.035);
  ringA.position.x = -0.13;
  ringB.position.x = 0.13;

  const root = group(laptop, phone, task, chart, coins, at(group(ringA, ringB), 0, 1.05, -1.3));
  root.position.y = -1.15;

  let shown = -1;
  return {
    root,
    frame: { width: 5.7, height: 5.4 },
    yaw: -0.42,
    pitch: 0.16,
    update(t, still) {
      const open = still ? 1 : easeOut((t - 0.3) / 1.6);
      lid.rotation.x = THREE.MathUtils.lerp(CLOSED, OPEN, open);

      const rise = still ? 1 : easeOut((t - 0.9) / 1.4);
      const bob = (speed: number, offset: number, size = 0.06) => (still ? 0 : Math.sin(t * speed + offset) * size);
      phone.position.set(1.98, 0.2 + rise * 0.85 + bob(0.9, 0), 1.35);
      phone.rotation.set(-0.06, -0.1 + bob(0.5, 1, 0.08), 0.05);
      phone.scale.setScalar(0.4 + rise * 0.6);
      task.position.set(-2.1, 2.55 + bob(0.8, 2, 0.1), 0.2);
      task.rotation.set(0.15, 0.5 + bob(0.6, 0, 0.3), -0.12);
      task.scale.setScalar(rise);
      chart.position.set(-1.95, 0.5 + bob(0.7, 4), 1.3);
      chart.rotation.y = 0.4;
      chart.scale.setScalar(rise);
      coins.position.set(2.2, 2.85 + bob(0.75, 3, 0.09), -0.3);
      coins.rotation.set(0.5, still ? 0 : t * 0.4, 0.25);
      coins.scale.setScalar(rise);

      ringA.rotation.set(0.1 + bob(0.35, 0, 0.12), bob(0.3, 1, 0.22), 0);
      ringB.rotation.set(-0.1 + bob(0.3, 2, 0.12), bob(0.35, 3, 0.22), 0);

      // Every few seconds another order is delivered.
      const next = still ? 2 : Math.floor(Math.max(0, t - 2.5) / 2.4) % (ORDERS.length + 1);
      if (next !== shown) {
        shown = next;
        done = next;
        desk.paint();
        mobile.paint();
      }
    },
  };
}
