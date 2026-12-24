import * as THREE from 'three';
import { at, box, cylinder, damp, extrude, group, polygon, type Materials } from './parts';
import type { SceneDef } from './stage';

function parcel(w: number, h: number, d: number, m: Materials, body: THREE.Material = m.white) {
  const tape = body === m.red ? m.white : m.red;
  return group(
    box(w, h, d, body, 0.05),
    box(w * 0.2, h + 0.012, d + 0.012, tape, 0.02),
  );
}

function customerCard(m: Materials, body: THREE.Material, person: THREE.Material) {
  const shoulders = new THREE.Shape();
  shoulders.moveTo(-0.3, 0);
  shoulders.absarc(0, 0, 0.3, Math.PI, 0, true);
  shoulders.closePath();
  const head = at(cylinder(0.17, 0.12, person), -0.62, 0.98, 0.1);
  head.rotation.x = Math.PI / 2;
  return group(
    at(box(2.1, 1.35, 0.1, body, 0.05), 0, 0.72, 0),
    head,
    at(extrude(shoulders, 0.08, person, 0.02), -0.62, 0.44, 0.1),
    at(box(0.95, 0.13, 0.05, m.dark, 0.02), 0.4, 1.03, 0.07),
    at(box(0.7, 0.08, 0.05, m.grey, 0.02), 0.275, 0.8, 0.07),
    at(box(0.85, 0.08, 0.05, m.grey, 0.02), 0.35, 0.62, 0.07),
    at(box(0.5, 0.18, 0.07, m.red, 0.05), 0.175, 0.34, 0.07),
  );
}

function orders(m: Materials) {
  const top = at(parcel(0.85, 0.65, 0.85, m, m.red), 0.05, 1.42, 0.05);
  top.rotation.y = 0.5;
  const front = at(parcel(0.8, 0.6, 0.75, m, m.grey), 0.85, 0.3, 0.75);
  front.rotation.y = -0.35;
  return group(at(parcel(1.35, 1.08, 1.2, m), -0.15, 0.54, -0.1), top, front);
}

function bookings(m: Materials) {
  const days: THREE.Object3D[] = [];
  for (let i = 0; i < 20; i++) {
    const picked = i === 12;
    days.push(
      at(box(0.3, 0.3, picked ? 0.24 : 0.07, picked ? m.red : i % 7 === 3 ? m.grey : m.white, 0.04),
        -0.8 + (i % 5) * 0.4, 1.38 - Math.floor(i / 5) * 0.38, picked ? 0.2 : 0.13),
    );
  }
  const loops = [-0.6, 0.6].map((x) => {
    const loop = at(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 14, 32), m.chrome), x, 2.12, 0);
    loop.rotation.y = Math.PI / 2;
    return loop;
  });
  const calendar = group(
    at(box(2.25, 2.1, 0.2, m.graphite, 0.08), 0, 1.05, 0),
    at(box(2.25, 0.42, 0.26, m.red, 0.08), 0, 1.9, 0),
    ...days,
    ...loops,
  );
  calendar.rotation.x = -0.12;
  return calendar;
}

function stock(m: Materials) {
  const parts: THREE.Object3D[] = [];
  for (const x of [-1.15, 1.15]) for (const z of [-0.42, 0.42]) parts.push(at(box(0.09, 2.35, 0.09, m.chrome, 0.02), x, 1.17, z));
  const rows = [
    [0.55, 0.4, 0.7],
    [0.42, 0.42, 0.42, 0.42],
    [0.75, 0.35, 0.5],
  ];
  rows.forEach((row, level) => {
    const y = 0.18 + level * 0.78;
    parts.push(at(box(2.4, 0.07, 1, m.graphite, 0.02), 0, y, 0));
    let x = -1.02;
    row.forEach((w, i) => {
      const h = 0.36 + ((i * 7 + level * 3) % 4) * 0.06;
      const material = level === 1 && i === 2 ? m.red : (i + level) % 2 ? m.grey : m.white;
      parts.push(at(box(w, h, 0.66, material, 0.04), x + w / 2, y + 0.035 + h / 2, 0));
      x += w + 0.08;
    });
  });
  return group(...parts);
}

function paperBill(m: Materials) {
  const edge: [number, number][] = [[-0.72, 2.3], [0.72, 2.3], [0.72, 0.15]];
  for (let i = 0; i < 9; i++) edge.push([0.72 - (i + 0.5) * 0.16, i % 2 ? 0.15 : 0.02]);
  edge.push([-0.72, 0.15]);
  const lines = [1.72, 1.48, 1.24, 1.0].flatMap((y, i) => [
    at(box(0.55 + (i % 2) * 0.12, 0.07, 0.03, m.grey, 0.01), -0.27, y, 0.07),
    at(box(0.24, 0.07, 0.03, m.dark, 0.01), 0.43, y, 0.07),
  ]);
  const bill = group(
    extrude(polygon(edge), 0.06, m.white, 0.01),
    at(box(0.7, 0.14, 0.04, m.dark, 0.02), -0.2, 2.03, 0.07),
    ...lines,
    at(box(1.18, 0.3, 0.06, m.red, 0.05), 0, 0.58, 0.07),
  );
  return bill;
}

/** A counter with a touch screen, the bill it printed and the change. */
function billing(m: Materials) {
  const buttons: THREE.Object3D[] = [];
  for (let i = 0; i < 9; i++) {
    buttons.push(at(box(0.34, 0.25, 0.05, i === 4 ? m.red : i % 2 ? m.grey : m.white, 0.03), -0.72 + (i % 3) * 0.41, 0.36 - Math.floor(i / 3) * 0.33, 0.07));
  }
  const screen = group(
    box(2.2, 1.4, 0.12, m.graphite, 0.06),
    ...buttons,
    ...[0.4, 0.22, 0.04].map((y) => at(box(0.5, 0.07, 0.04, m.grey, 0.01), 0.66, y, 0.07)),
    at(box(0.5, 0.3, 0.06, m.red, 0.04), 0.66, -0.3, 0.07),
  );
  screen.rotation.x = -0.28;
  const paper = at(paperBill(m), 1.05, 0.16, 0.62);
  paper.scale.setScalar(0.5);
  paper.rotation.set(-0.12, -0.2, 0.05);
  const coins = [0, 1, 2].map((i) => at(cylinder(0.24, 0.08, i === 2 ? m.red : m.chrome), -0.95 + (i % 2) * 0.04, 0.04 + i * 0.09, 1.0));
  return group(
    at(box(1.7, 0.16, 1.1, m.graphite, 0.06), -0.3, 0.08, -0.1),
    at(box(0.4, 0.9, 0.24, m.chrome, 0.05), -0.3, 0.55, -0.3),
    at(screen, -0.3, 1.45, -0.05),
    paper,
    ...coins,
  );
}

/** A hotel, a customer's card and a gear: the places a management system runs. */
function management(m: Materials) {
  const windows: THREE.Object3D[] = [];
  for (let i = 0; i < 12; i++) {
    windows.push(at(box(0.27, 0.3, 0.05, i === 4 || i === 9 ? m.red : m.dark, 0.02), -0.42 + (i % 3) * 0.42, 2.15 - Math.floor(i / 3) * 0.44, 0.51));
  }
  const hotel = group(
    at(box(1.5, 2.45, 1, m.white, 0.04), 0, 1.23, 0),
    ...windows,
    at(box(1.7, 0.12, 1.2, m.graphite, 0.03), 0, 2.5, 0),
    at(box(0.95, 0.26, 0.12, m.red, 0.04), 0, 2.72, 0.3),
    at(box(0.4, 0.46, 0.06, m.graphite, 0.02), 0, 0.24, 0.51),
    at(box(0.8, 0.07, 0.4, m.red, 0.02), 0, 0.54, 0.66),
  );
  const card = at(customerCard(m, m.white, m.red), 0.62, 0, 0.98);
  card.scale.setScalar(0.72);
  const wheel = at(gear(m.chrome), 1.0, 1.62, -0.25);
  wheel.name = 'gear';
  return group(at(hotel, -0.6, 0, -0.35), card, wheel);
}

/** A wedding card coming out of its envelope, with two linked rings. */
function invitations(m: Materials) {
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.3);
  heart.bezierCurveTo(-0.52, 0.04, -0.3, 0.42, 0, 0.18);
  heart.bezierCurveTo(0.3, 0.42, 0.52, 0.04, 0, -0.3);
  const card = group(
    box(1.8, 1.9, 0.06, m.white, 0.03),
    at(extrude(heart, 0.08, m.red, 0.02), 0, 0.42, 0.06),
    at(box(1.0, 0.08, 0.04, m.dark, 0.02), 0, -0.04, 0.04),
    at(box(0.7, 0.06, 0.04, m.grey, 0.02), 0, -0.2, 0.04),
  );
  const pocket = polygon([[-1.08, 0], [1.08, 0], [1.08, 1.3], [0, 0.62], [-1.08, 1.3]]);
  const envelope = group(
    at(box(2.2, 1.34, 0.07, m.graphite, 0.03), 0, 0.67, -0.12),
    at(card, 0, 1.5, 0),
    at(extrude(pocket, 0.06, m.red, 0.02), 0, 0.02, 0.12),
  );
  envelope.rotation.x = -0.08;
  const ring = () => new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 18, 60), m.chrome);
  const left = at(ring(), 0.62, 0.36, 0.95);
  const right = at(ring(), 0.98, 0.36, 0.95);
  left.rotation.y = 0.55;
  right.rotation.y = -0.75;
  return group(at(envelope, -0.1, 0, -0.1), left, right);
}

function gear(m: THREE.Material) {
  const teeth = 10;
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    ([[0, 0.52], [0.12, 0.7], [0.38, 0.7], [0.5, 0.52]] as const).forEach(([k, r], j) => {
      const x = Math.cos(a + k * step) * r;
      const y = Math.sin(a + k * step) * r;
      if (i === 0 && j === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  shape.holes.push(new THREE.Path().absarc(0, 0, 0.24, 0, Math.PI * 2, true));
  return extrude(shape, 0.18, m, 0.025);
}

function browserWindow(w: number, h: number, m: Materials, main: boolean) {
  const g = group(box(w, h, 0.1, main ? m.white : m.graphite, 0.05), at(box(w, 0.26, 0.13, main ? m.red : m.dark, 0.05), 0, h / 2 - 0.13, 0));
  [0, 1, 2].forEach((i) => {
    const dot = at(cylinder(0.035, 0.03, m.white), -w / 2 + 0.16 + i * 0.13, h / 2 - 0.13, 0.075);
    dot.rotation.x = Math.PI / 2;
    g.add(dot);
  });
  if (main) {
    g.add(
      at(box(w * 0.42, h * 0.42, 0.07, m.graphite, 0.03), -w * 0.23, -0.02, 0.07),
      at(box(w * 0.34, 0.1, 0.05, m.dark, 0.02), w * 0.23, 0.2, 0.07),
      at(box(w * 0.34, 0.07, 0.05, m.grey, 0.02), w * 0.23, 0.03, 0.07),
      at(box(w * 0.24, 0.17, 0.07, m.red, 0.05), w * 0.18, -0.2, 0.07),
      at(box(w * 0.88, 0.1, 0.05, m.grey, 0.02), 0, -h * 0.36, 0.07),
    );
  }
  return g;
}

function websites(m: Materials) {
  const pointer = polygon([[0, 0], [0, -0.62], [0.15, -0.48], [0.25, -0.72], [0.37, -0.67], [0.27, -0.43], [0.47, -0.43]]);
  return group(
    at(browserWindow(1.7, 1.25, m, false), 0.45, 1.75, -0.6),
    at(browserWindow(2.2, 1.55, m, true), -0.15, 0.95, 0),
    at(extrude(pointer, 0.1, m.red, 0.025), 0.75, 0.85, 0.42),
  );
}

const BUILDERS: Record<string, (m: Materials) => THREE.Group> = { billing, management, orders, bookings, stock, websites, invitations };

/** One model per service on a round stand. The chosen one spins in as the last one leaves. */
export function servicesScene(m: Materials): SceneDef {
  const models = new Map(Object.entries(BUILDERS).map(([id, build]) => [id, build(m)]));
  const rim = at(new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.03, 16, 120), m.red), 0, -0.02, 0);
  rim.rotation.x = Math.PI / 2;
  const stand = group(at(cylinder(1.95, 0.16, m.dark), 0, -0.1, 0), rim);
  const root = group(stand, ...models.values());
  root.position.y = -1.05;

  let active = 'billing';
  let previous = -1;
  models.forEach((model, id) => {
    model.scale.setScalar(id === active ? 1 : 0.001);
    model.visible = id === active;
  });

  return {
    root,
    frame: { width: 4.3, height: 4 },
    yaw: -0.5,
    pitch: 0.26,
    setActive(id) {
      if (models.has(id)) active = id;
    },
    update(t, still) {
      const dt = previous < 0 ? 0 : Math.min(t - previous, 0.05);
      previous = t;
      let leaving = 0;
      models.forEach((model, id) => {
        if (id === active) return;
        const size = still ? 0 : damp(model.scale.x, 0, 13, dt);
        leaving = Math.max(leaving, size);
        model.visible = size > 0.02;
        model.scale.setScalar(Math.max(size, 0.001));
      });
      const model = models.get(active)!;
      if (still || leaving < 0.2) {
        model.visible = true;
        model.scale.setScalar(still ? 1 : damp(model.scale.x, 1, 7, dt));
      }
      model.rotation.y = (1 - model.scale.x) * -2.4 + (still ? 0 : Math.sin(t * 0.45) * 0.22);
      if (!still) {
        for (const part of models.get('management')!.children) {
          if (part.name === 'gear') part.rotation.z += dt * 0.5;
        }
      }
    },
  };
}
