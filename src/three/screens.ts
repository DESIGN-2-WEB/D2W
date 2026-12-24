import { RED } from './parts';

// The app shown on the laptop and phone. Invented sample data.

const FONT = '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif';

type Ctx = CanvasRenderingContext2D;

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx: Ctx, value: string, x: number, y: number, size: number, fill: string, weight = 400) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillText(value, x, y);
}

export const ORDERS = ['Meera Stores', 'City Clinic', 'Arun Travels', 'Green Cafe'];

export function drawLaptop(ctx: Ctx, done: number) {
  const { width: W, height: H } = ctx.canvas;
  rect(ctx, 0, 0, W, H, 0, '#0d0d10');
  rect(ctx, 0, 0, 230, H, 0, '#16161b');
  rect(ctx, 32, 36, 40, 40, 20, RED);
  text(ctx, 'D2W', 86, 66, 28, '#ffffff', 700);
  ['Orders', 'Bookings', 'Stock', 'Bills', 'Team'].forEach((label, i) => {
    if (i === 0) rect(ctx, 18, 116, 194, 54, 10, '#2a2a32');
    text(ctx, label, 40, 151 + i * 62, 24, i === 0 ? '#ffffff' : '#9a9aa6', i === 0 ? 600 : 400);
  });

  text(ctx, 'Orders today', 274, 76, 40, '#ffffff', 700);
  const tiles: [string, string][] = [
    ['New', '24'],
    ['Delivered', String(16 + done)],
    ['To deliver', String(8 - done)],
  ];
  tiles.forEach(([label, value], i) => {
    const x = 274 + i * 238;
    rect(ctx, x, 110, 218, 118, 14, i === 2 ? RED : '#1b1b21');
    text(ctx, label, x + 22, 148, 22, i === 2 ? '#ffffff' : '#a9a9b5');
    text(ctx, value, x + 22, 204, 46, '#ffffff', 700);
  });

  rect(ctx, 274, 252, 456, H - 284, 14, '#1b1b21');
  ORDERS.forEach((name, i) => {
    const y = 268 + i * 82;
    const isDone = i < done;
    text(ctx, name, 298, y + 48, 25, '#ffffff', 500);
    rect(ctx, 566, y + 18, 142, 44, 22, isDone ? '#12492b' : '#3a3a44');
    text(ctx, isDone ? 'Delivered' : 'To deliver', isDone ? 589 : 588, y + 47, 21, isDone ? '#7ff0ac' : '#ffffff', 600);
  });

  rect(ctx, 750, 252, 218, H - 284, 14, '#1b1b21');
  text(ctx, 'This week', 772, 292, 22, '#a9a9b5');
  [0.45, 0.62, 0.5, 0.8, 0.95].forEach((v, i) => {
    const h = v * 230;
    rect(ctx, 774 + i * 36, H - 54 - h, 24, h, 6, i === 4 ? RED : '#50505c');
  });
}

export function drawPhone(ctx: Ctx, done: number) {
  const { width: W, height: H } = ctx.canvas;
  rect(ctx, 0, 0, W, H, 0, '#f4f4f7');
  rect(ctx, 0, 0, W, 250, 0, RED);
  text(ctx, 'Your booking', 36, 118, 42, '#ffffff', 700);
  text(ctx, 'Tuesday, 11:30', 36, 176, 32, '#ffffff', 500);
  ['10:00', '10:45', '11:30', '1:15', '2:00', '2:45'].forEach((time, i) => {
    const x = 36 + (i % 2) * 206;
    const y = 296 + Math.floor(i / 2) * 116;
    const chosen = i === 2;
    rect(ctx, x, y, 186, 92, 18, chosen ? '#17171b' : '#ffffff');
    text(ctx, time, x + 50, y + 59, 34, chosen ? '#ffffff' : '#2b2b33', 600);
  });
  rect(ctx, 36, 690, W - 72, 100, 50, done >= 2 ? '#15803d' : '#17171b');
  text(ctx, done >= 2 ? 'Booked' : 'Confirm', done >= 2 ? 176 : 170, 752, 36, '#ffffff', 700);
}
