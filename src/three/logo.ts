import * as THREE from 'three';
import { at, box, easeOut, extrude, group, polygon, rings, type Materials } from './parts';
import type { SceneDef } from './stage';

function letterD() {
  const s = new THREE.Shape();
  s.moveTo(-0.72, -0.9);
  s.lineTo(-0.02, -0.9);
  s.bezierCurveTo(0.95, -0.9, 0.95, 0.9, -0.02, 0.9);
  s.lineTo(-0.72, 0.9);
  s.lineTo(-0.72, 0.8);
  s.lineTo(-0.52, 0.76);
  s.lineTo(-0.52, -0.76);
  s.lineTo(-0.72, -0.8);
  s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-0.24, -0.79);
  hole.lineTo(-0.24, 0.79);
  hole.lineTo(-0.06, 0.79);
  hole.bezierCurveTo(0.56, 0.79, 0.56, -0.79, -0.06, -0.79);
  hole.closePath();
  s.holes.push(hole);
  return s;
}

/** Heavy down-strokes, thin up-strokes and flat serifs, as in the printed logo. */
function letterW() {
  return [
    polygon([[-0.98, 0.8], [-0.62, 0.8], [-0.17, -0.55], [-0.28, -0.9], [-0.36, -0.9]]),
    polygon([[-0.36, -0.9], [-0.28, -0.9], [0.1, 0.32], [0.05, 0.48]]),
    polygon([[-0.18, 0.8], [0.18, 0.8], [0.62, -0.55], [0.52, -0.9], [0.44, -0.9]]),
    polygon([[0.44, -0.9], [0.52, -0.9], [0.98, 0.8], [0.87, 0.8]]),
    polygon([[-1.1, 0.8], [-0.5, 0.8], [-0.5, 0.9], [-1.1, 0.9]]),
    polygon([[-0.3, 0.8], [0.3, 0.8], [0.3, 0.9], [-0.3, 0.9]]),
    polygon([[0.68, 0.8], [1.14, 0.8], [1.14, 0.9], [0.68, 0.9]]),
  ];
}

/** The D2W logo as a solid object. */
export function logoScene(m: Materials): SceneDef {
  const [ringA, ringB] = rings(m, 2.05, 0.055);
  ringA.position.x = -0.11;
  ringB.position.x = 0.11;
  // Sized to sit inside the rings.
  const letters = group(
    at(extrude(letterD(), 0.3, m.letters, 0.02), -0.95, 0, 0),
    at(extrude(letterW(), 0.3, m.letters, 0.02), 0.95, 0, 0),
  );
  letters.scale.setScalar(0.82);
  const root = group(
    letters,
    at(box(0.025, 2.4, 0.025, m.chrome, 0.01), -0.1, 0, 0),
    at(box(3.3, 0.3, 0.44, m.red, 0.09), 0, -0.05, 0),
    ringA,
    ringB,
  );
  return {
    root,
    frame: { width: 4.9, height: 4.7 },
    yaw: -0.35,
    pitch: 0.05,
    update(t, still) {
      const spin = still ? 1 : easeOut(t / 2);
      root.rotation.y = (1 - spin) * -Math.PI + (still ? 0 : Math.sin(t * 0.5) * 0.28);
      ringA.rotation.set(still ? 0.12 : Math.sin(t * 0.4) * 0.3, 0, 0);
      ringB.rotation.set(0, still ? 0.12 : Math.sin(t * 0.45 + 1) * 0.3, 0);
    },
  };
}
