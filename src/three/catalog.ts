import { at, box, canvasTexture, easeOut, group, RED, screenPlane, type Materials } from './parts';
import type { SceneDef } from './stage';

const W = 2.3;
const H = 3.1;
const FONT = 'Inter, "Segoe UI", Arial, sans-serif';

function drawCover(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, 690, 930);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 190px ${FONT}`;
  ctx.fillText('D2W', 56, 250);
  ctx.font = `500 58px ${FONT}`;
  ctx.fillText('Catalog', 64, 338);
  ctx.fillRect(64, 800, 562, 6);
  ctx.font = `500 34px ${FONT}`;
  ctx.fillText('Custom software', 64, 864);
}

/** A page of the catalog: a heading, a big picture and two small ones. Shapes only, no made-up content. */
function drawPage(ctx: CanvasRenderingContext2D) {
  const bar = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(14, h / 2));
    ctx.fill();
  };
  ctx.fillStyle = '#f7f7fa';
  ctx.fillRect(0, 0, 690, 930);
  bar(56, 64, 330, 34, '#1d1d22');
  bar(56, 122, 500, 16, '#b9b9c4');
  bar(56, 176, 578, 300, '#26262d');
  bar(92, 212, 130, 228, '#3d3d47');
  [70, 130, 100, 190].forEach((h, i) => bar(300 + i * 76, 440 - h, 48, h, i === 3 ? RED : '#8d8d9a'));
  bar(56, 516, 276, 200, '#dcdce4');
  bar(358, 516, 276, 200, RED);
  [0, 1, 2].forEach((i) => {
    bar(56, 752 + i * 38, 276 - i * 50, 14, '#b9b9c4');
    bar(358, 752 + i * 38, 250 - i * 40, 14, '#b9b9c4');
  });
}

/** A booklet that opens flat enough to read: its name on the inside cover, the first page beside it. */
export function catalogScene(m: Materials): SceneDef {
  const cover = canvasTexture(690, 930, drawCover);
  const page = canvasTexture(690, 930, drawPage);

  // The front cover turns around the spine, on the left edge.
  const inside = at(screenPlane(W - 0.03, H - 0.03, 0.03, cover.texture), W / 2, 0, -0.03);
  inside.rotation.y = Math.PI;
  const front = group(
    at(box(W, H, 0.05, m.red, 0.02), W / 2, 0, 0),
    at(screenPlane(W - 0.03, H - 0.03, 0.03, cover.texture), W / 2, 0, 0.03),
    inside,
  );
  const spine = -W / 2;
  at(front, spine, 0, 0.15);

  const root = group(
    at(box(W, H, 0.05, m.red, 0.02), 0, 0, -0.15),
    at(box(0.06, H, 0.33, m.red, 0.02), spine, 0, 0),
    at(box(W - 0.1, H - 0.12, 0.22, m.white, 0.02), 0, 0, -0.01),
    at(screenPlane(W - 0.14, H - 0.16, 0.02, page.texture), 0, 0, 0.105),
    front,
  );
  return {
    root,
    frame: { width: 4.9, height: 4.1 },
    yaw: -0.12,
    pitch: 0.12,
    update(t, still) {
      const open = still ? 1 : easeOut((t - 0.5) / 2);
      const sway = still ? 0 : Math.sin(t * 0.6) * 0.14 * open;
      front.rotation.y = -open * 2.55 - sway;
      root.position.x = open * (W / 2) * 0.95;
      root.position.y = still ? 0 : Math.sin(t * 0.8) * 0.05;
    },
  };
}
