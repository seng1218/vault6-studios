// The flat picture of a box front that stands on the shelf. The admin page makes it from a photo.
// Its address is kept as one more line with the figure's photos, ending in its size: /api/images/1.webp#box=500x1068
// BTS merchandise has a cut-out of the toy instead, kept the same way: /api/images/2.webp#cut=562x802

export interface Box { src: string; w: number; h: number; /** A toy cut out of its photo, not a box front */ cut?: true }
/** Top left, top right, bottom right, bottom left */
export type Corners = [Point, Point, Point, Point];
export interface Point { x: number; y: number }

const LONG_SIDE = 1068;
const BOX_LINE = /^(\S+)#(box|cut)=([1-9]\d{1,3})x([1-9]\d{1,3})$/;

/** Splits a listing's photo lines into the photos shoppers flick through and the box, if there is one */
export function splitPhotos(imageUrls: string): { photos: string[]; box: Box | null } {
  const photos: string[] = [];
  let box: Box | null = null;
  for (const line of imageUrls.split("\n").map((u) => u.trim()).filter(Boolean)) {
    const found = BOX_LINE.exec(line);
    if (found) box = { src: found[1], w: Number(found[3]), h: Number(found[4]), ...(found[2] === "cut" && { cut: true as const }) };
    else photos.push(line);
  }
  return { photos, box };
}

/** The box goes last, so the first line is still the main photo */
export function joinPhotos(photos: string[], box: Box | null): string {
  return [...photos, ...(box ? [`${box.src}#${box.cut ? "cut" : "box"}=${box.w}x${box.h}`] : [])].join("\n");
}

/** How big the flat picture will be. Null when the corners do not outline a box front. */
export function boxSize(c: Corners): { w: number; h: number } | null {
  // Every turn has to go the same way, or the outline crosses itself
  const turns = c.map((p, i) => {
    const q = c[(i + 1) % 4], r = c[(i + 2) % 4];
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
  });
  if (!turns.every((t) => t > 0)) return null;
  const side = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  const w = (side(c[0], c[1]) + side(c[3], c[2])) / 2, h = (side(c[0], c[3]) + side(c[1], c[2])) / 2;
  if (Math.min(w, h) < 40 || w / h < 0.25 || w / h > 1.6) return null;
  const scale = LONG_SIDE / Math.max(w, h);
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

interface Pixels { data: Uint8ClampedArray; width: number; height: number }

/** Straightens the part of the photo between the corners into a flat w by h picture */
export function flatten(photo: Pixels, [a, b, c, d]: Corners, w: number, h: number): Uint8ClampedArray<ArrayBuffer> {
  // Where a point of the flat picture (u and v from 0 to 1) lies in the photo, seen in perspective
  const sx = a.x - b.x + c.x - d.x, sy = a.y - b.y + c.y - d.y;
  const x1 = b.x - c.x, x2 = d.x - c.x, y1 = b.y - c.y, y2 = d.y - c.y;
  const whole = x1 * y2 - x2 * y1;
  const g = (sx * y2 - x2 * sy) / whole, k = (x1 * sy - sx * y1) / whole;
  const out = new Uint8ClampedArray(w * h * 4);
  const { data, width, height } = photo;
  for (let row = 0, at = 0; row < h; row++) {
    const v = (row + 0.5) / h;
    for (let col = 0; col < w; col++, at += 4) {
      const u = (col + 0.5) / w, z = g * u + k * v + 1;
      const x = ((b.x - a.x + g * b.x) * u + (d.x - a.x + k * d.x) * v + a.x) / z - 0.5;
      const y = ((b.y - a.y + g * b.y) * u + (d.y - a.y + k * d.y) * v + a.y) / z - 0.5;
      const px = Math.min(Math.max(x, 0), width - 1), py = Math.min(Math.max(y, 0), height - 1);
      const left = Math.floor(px), above = Math.floor(py), fx = px - left, fy = py - above;
      const p = (above * width + left) * 4, right = left < width - 1 ? 4 : 0, below = above < height - 1 ? width * 4 : 0;
      for (let i = 0; i < 3; i++) {
        out[at + i] = (data[p + i] * (1 - fx) + data[p + right + i] * fx) * (1 - fy) + (data[p + below + i] * (1 - fx) + data[p + below + right + i] * fx) * fy;
      }
      out[at + 3] = 255;
    }
  }
  return out;
}
