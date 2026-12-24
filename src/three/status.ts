import * as THREE from 'three';
import { at, cylinder, easeOut, extrude, group, polygon, rings, type Materials } from './parts';
import type { SceneDef } from './stage';

/** The logo's rings, slowly turning inside each other. */
function turningRings(m: Materials, radius: number, tube: number) {
  const [a, b] = rings(m, radius, tube);
  return {
    parts: group(a, b),
    turn(t: number, still: boolean) {
      a.rotation.set(still ? 0.2 : Math.sin(t * 0.6) * 0.4, still ? 0 : Math.sin(t * 0.35) * 0.3, 0);
      b.rotation.set(0, still ? 0.35 : 0.2 + Math.sin(t * 0.5 + 1) * 0.5, 0);
    },
  };
}

function four(m: Materials) {
  const shape = polygon([
    [0.18, -1], [0.58, -1], [0.58, -0.5], [0.84, -0.5], [0.84, -0.14], [0.58, -0.14],
    [0.58, 1], [0.12, 1], [-0.84, -0.16], [-0.84, -0.5], [0.18, -0.5],
  ]);
  shape.holes.push(new THREE.Path([[0.18, -0.14], [0.18, 0.5], [-0.35, -0.14]].map(([x, y]) => new THREE.Vector2(x, y))));
  return extrude(shape, 0.36, m.letters, 0.03);
}

/** "404", with the logo's rings as the zero. */
export function notFoundScene(m: Materials): SceneDef {
  const zero = turningRings(m, 0.95, 0.12);
  const first = at(four(m), -2.05, 0, 0);
  const last = at(four(m), 2.05, 0, 0);
  return {
    root: group(first, zero.parts, last),
    frame: { width: 6.4, height: 3.2 },
    yaw: -0.3,
    pitch: 0.08,
    update(t, still) {
      const bob = (offset: number) => (still ? 0 : Math.sin(t * 0.9 + offset) * 0.08);
      const turnIn = still ? 0 : (1 - easeOut(t / 1.6)) * Math.PI;
      first.position.y = bob(0);
      last.position.y = bob(2);
      first.rotation.y = turnIn;
      last.rotation.y = -turnIn;
      zero.turn(t, still);
    },
  };
}

/** An exclamation mark inside the logo's rings. */
export function errorScene(m: Materials): SceneDef {
  const frame = turningRings(m, 1.75, 0.06);
  const dot = at(cylinder(0.24, 0.36, m.letters), 0, -0.85, 0);
  dot.rotation.x = Math.PI / 2;
  const mark = group(extrude(polygon([[-0.3, 1.1], [0.3, 1.1], [0.17, -0.4], [-0.17, -0.4]]), 0.36, m.letters, 0.04), dot);
  return {
    root: group(mark, frame.parts),
    frame: { width: 4.2, height: 4 },
    yaw: -0.35,
    pitch: 0.06,
    update(t, still) {
      mark.rotation.y = still ? 0 : Math.sin(t * 0.8) * 0.3;
      frame.turn(t, still);
    },
  };
}
