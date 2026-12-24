import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Theme } from '@/lib/theme';
import { catalogScene } from './catalog';
import { heroScene } from './hero';
import { logoScene } from './logo';
import { createMaterials, damp, RED } from './parts';
import { servicesScene } from './services';
import { errorScene, notFoundScene } from './status';

export type SceneDef = {
  root: THREE.Object3D;
  /** Size of the area that must always stay in view, in scene units. */
  frame: { width: number; height: number };
  yaw: number;
  pitch: number;
  /** `t` is seconds since the scene started. `still` asks for the finished pose without motion. */
  update(t: number, still: boolean): void;
  setActive?(id: string): void;
};

const SCENES = { hero: heroScene, services: servicesScene, logo: logoScene, catalog: catalogScene, notFound: notFoundScene, error: errorScene };
export type SceneName = keyof typeof SCENES;

export type Stage = { setActive(id: string): void; dispose(): void };

const FOV = 30;

/** Runs one 3D scene inside `host`. Throws if the browser can't do WebGL. */
export function createStage(host: HTMLElement, name: SceneName, theme: Theme, still: boolean): Stage {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.append(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(4, 6, 6);
  const rim = new THREE.DirectionalLight(RED, 5);
  rim.position.set(-6, 2, -4);
  scene.add(key, rim);

  const def = SCENES[name](createMaterials(theme));
  const pivot = new THREE.Group();
  pivot.add(def.root);
  scene.add(pivot);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  const start = performance.now();
  let last = start;
  let running = false;
  let dragX = 0;
  let lookX = 0;
  let lookY = 0;
  let dragFrom: number | null = null;

  // On high-density screens that can't keep up, draws fewer extra pixels, but never fewer than
  // one per screen pixel: below that the edges turn blocky. Long gaps are a paused tab, not a slow device.
  let ratio = Infinity;
  let frames = 0;
  let spent = 0;
  function watchSpeed(gap: number) {
    if (gap > 200) return;
    frames++;
    spent += gap;
    if (frames < 45) return;
    if (spent / frames > 26 && renderer.getPixelRatio() > 1) {
      ratio = Math.max(1, renderer.getPixelRatio() - 0.25);
      resize();
    }
    frames = 0;
    spent = 0;
  }

  function render() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    def.update((now - start) / 1000, still);
    if (dragFrom === null) dragX = damp(dragX, 0, 1.6, dt);
    pivot.rotation.y = still ? def.yaw + dragX : damp(pivot.rotation.y, def.yaw + lookX * 0.3 + dragX, 6, dt);
    pivot.rotation.x = still ? def.pitch : damp(pivot.rotation.x, def.pitch + lookY * 0.12, 6, dt);
    renderer.render(scene, camera);
  }
  function loop() {
    watchSpeed(performance.now() - last);
    render();
  }
  pivot.rotation.set(def.pitch, def.yaw, 0);

  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 600 ? 1.75 : 2, ratio));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.z = Math.max(def.frame.height / 2 / half, def.frame.width / 2 / (half * camera.aspect)) + 1;
    camera.updateProjectionMatrix();
    render();
  }
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);

  // Draw only while the scene is on screen.
  const visibility = new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting && !still;
    last = performance.now();
    renderer.setAnimationLoop(running ? loop : null);
  });
  visibility.observe(host);

  const onLook = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    lookX = (event.clientX / window.innerWidth) * 2 - 1;
    lookY = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const onDown = (event: PointerEvent) => {
    dragFrom = event.clientX - dragX * 160;
    host.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (dragFrom === null) return;
    dragX = (event.clientX - dragFrom) / 160;
    if (still) render();
  };
  const onUp = () => {
    dragFrom = null;
  };
  window.addEventListener('pointermove', onLook, { passive: true });
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);

  resize();

  return {
    setActive(id) {
      def.setActive?.(id);
      if (still) render();
    },
    dispose() {
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onLook);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          (material as THREE.MeshBasicMaterial).map?.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
