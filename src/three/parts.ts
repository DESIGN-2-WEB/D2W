import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Theme } from '@/lib/theme';

export const RED = '#ff0033';

/** Shared look of every model: graphite, soft white and the brand red. `letters` stands out from the page in either theme. */
export function createMaterials(theme: Theme) {
  return {
    graphite: new THREE.MeshStandardMaterial({ color: '#3a3a42', metalness: 0.75, roughness: 0.36 }),
    dark: new THREE.MeshStandardMaterial({ color: '#17171b', metalness: 0.4, roughness: 0.5 }),
    white: new THREE.MeshStandardMaterial({ color: '#ececf1', metalness: 0.05, roughness: 0.45 }),
    grey: new THREE.MeshStandardMaterial({ color: '#9b9ba5', metalness: 0.2, roughness: 0.5 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dcdce4', metalness: 1, roughness: 0.18 }),
    letters: new THREE.MeshStandardMaterial({ color: theme === 'light' ? '#1d1d22' : '#ececf1', metalness: 0.05, roughness: 0.45 }),
    red: new THREE.MeshStandardMaterial({ color: RED, metalness: 0.15, roughness: 0.35 }),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

export function box(w: number, h: number, d: number, material: THREE.Material, radius = 0.05) {
  const r = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), material);
}

export function cylinder(radius: number, height: number, material: THREE.Material) {
  return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 56), material);
}

/** The logo's two rings, one silver and one red. */
export function rings(m: Materials, radius: number, thickness: number) {
  const ring = (material: THREE.Material) => new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 24, 160), material);
  return [ring(m.chrome), ring(m.red)] as const;
}

export function at<T extends THREE.Object3D>(object: T, x: number, y: number, z: number): T {
  object.position.set(x, y, z);
  return object;
}

export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.add(...children);
  return g;
}

/** Solid shape from an outline, centred on its depth. */
export function extrude(shape: THREE.Shape | THREE.Shape[], depth: number, material: THREE.Material, bevel = 0.02) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 28,
  });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, material);
}

export function polygon(points: [number, number][]) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

/** Flat screen with rounded corners whose texture fills it edge to edge. */
export function screenPlane(w: number, h: number, radius: number, texture: THREE.Texture) {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + w - radius, y);
  s.quadraticCurveTo(x + w, y, x + w, y + radius);
  s.lineTo(x + w, y + h - radius);
  s.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  s.lineTo(x + radius, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  const geometry = new THREE.ShapeGeometry(s, 8);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - x) / w, (position.getY(i) - y) / h);
  }
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
}

/** A texture you paint with the 2D canvas API. Call `paint` again to update it. */
export function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const paint = () => {
    draw(ctx);
    texture.needsUpdate = true;
  };
  paint();
  return { texture, paint };
}

/** Moves `current` towards `target` at a speed that doesn't depend on the frame rate. */
export const damp = THREE.MathUtils.damp;

export const easeOut = (x: number) => 1 - (1 - THREE.MathUtils.clamp(x, 0, 1)) ** 4;
