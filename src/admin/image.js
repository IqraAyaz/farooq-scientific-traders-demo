// Makes any photo safe to put on the website: large phone and camera photos are shrunk and saved as WebP,
// so the owner never has to resize anything before uploading.
export const MAX_PICK_BYTES = 25 * 1024 * 1024; // what the owner may pick; the stored copy is far smaller
const MAX_EDGE = 2000; // longest side, in pixels. Plenty for a product page, light for a phone connection.

const stem = (name) => name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'photo';

/** Draws the photo onto a canvas of the target size and encodes it; resolves null if the browser cannot encode `type`. */
function encode(bitmap, width, height, type, quality, opaque) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (opaque) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); } // JPEG has no transparency
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b && b.type === type ? b : null), type, quality));
}

/** Returns a smaller WebP (or JPEG) File made from any photo. Throws an Error with a plain-language message. */
export async function prepareImage(file) {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not a photo. Choose a JPG or PNG file.`);
  if (file.size > MAX_PICK_BYTES) throw new Error(`${file.name} is larger than 25 MB. Choose a smaller photo.`);
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); } // 'from-image' keeps phone photos upright
  catch { throw new Error(`${file.name} cannot be read. Save it as a JPG or PNG and try again.`); }
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const webp = await encode(bitmap, width, height, 'image/webp', 0.85, false);
    const blob = webp || await encode(bitmap, width, height, 'image/jpeg', 0.88, true);
    if (!blob) throw new Error(`${file.name} could not be prepared. Try a different photo.`);
    return new File([blob], `${stem(file.name)}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`, { type: blob.type });
  } finally { bitmap.close?.(); }
}
