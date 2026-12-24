export type PictureKind = 'photo' | 'logo';

/**
 * Makes a logo's background see-through: the colour in its corners, or white inside a logo that is already cut out.
 * The site draws logos in a single colour, so whatever stays solid here is what people see.
 */
function clearBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((i) => i * 4);
  const solid = corners.filter((i) => data[i + 3] > 200);
  const [r, g, b] = solid.length >= 3 ? data.subarray(solid[0], solid[0] + 3) : [255, 255, 255];

  let before = 0;
  let after = 0;
  for (let i = 0; i < data.length; i += 4) {
    const distance = Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b);
    before += data[i + 3];
    data[i + 3] *= Math.min(1, distance / 110);
    after += data[i + 3];
  }
  // Nearly nothing left means the logo itself has that colour, such as a white logo: keep it as it was.
  if (after > before * 0.02) ctx.putImageData(image, 0, 0);
}

/**
 * Prepares a chosen picture for upload: photos become JPGs, logos stay PNG so their background can be see-through.
 * Redrawing it also drops hidden data such as where a photo was taken.
 */
export async function shrinkImage(file: File, kind: PictureKind): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Choose a picture (JPG or PNG). For a PDF, take a screenshot of it and use that.');

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This picture can’t be opened. Save it as a JPG or PNG and try again.');
  });
  const scale = Math.min(1, (kind === 'logo' ? 600 : 1800) / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d')!;
  if (kind === 'photo') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (kind === 'logo') clearBackground(ctx, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, kind === 'logo' ? 'image/png' : 'image/jpeg', 0.88));
  if (!blob) throw new Error('This picture couldn’t be processed. Try a different one.');
  return blob;
}
