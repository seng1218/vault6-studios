// Cuts a toy out of its photo. Cloudflare finds the outline (app/admin/cut-tool.tsx); this turns it into a clean picture.

/** Fainter than this is background */
const FAINT = 12;
const SOLID = 250;

export interface Cut { data: Uint8ClampedArray<ArrayBuffer>; w: number; h: number }

/** Takes the see-through part of the mask and the colours of the photo. Null when no toy stands out. */
export function cutWith(photo: Uint8ClampedArray, mask: Uint8ClampedArray, w: number, h: number): Cut | null {
  const size = w * h, alpha = new Uint8Array(size);
  for (let i = 0; i < size; i++) alpha[i] = mask[i * 4 + 3] < FAINT ? 0 : mask[i * 4 + 3];

  // Loose specks go. A set of several toys keeps all of them.
  const piece = new Int32Array(size), queue = new Int32Array(size), counts = [0];
  const spread = (from: number, visit: (to: number) => void) => {
    const x = from % w;
    if (x > 0) visit(from - 1);
    if (x < w - 1) visit(from + 1);
    if (from >= w) visit(from - w);
    if (from < size - w) visit(from + w);
  };
  for (let start = 0; start < size; start++) {
    if (!alpha[start] || piece[start]) continue;
    const name = counts.length;
    let end = 0;
    const take = (i: number) => { if (alpha[i] && !piece[i]) { piece[i] = name; queue[end++] = i; } };
    take(start);
    for (let at = 0; at < end; at++) spread(queue[at], take);
    counts.push(end);
  }
  const least = counts.reduce((a, b) => Math.max(a, b), 0) * 0.03;
  let left = w, right = -1, top = h, bottom = -1, kept = 0;
  for (let i = 0; i < size; i++) {
    if (!alpha[i]) continue;
    if (counts[piece[i]] < least) { alpha[i] = 0; continue; }
    if (alpha[i] < 128) continue;
    const x = i % w, y = (i - x) / w;
    kept++;
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = y;
  }
  // Next to nothing, or the whole photo: no toy was found
  if (kept < size * 0.005 || kept > size * 0.97) return null;

  // Half see-through edges still hold some wall. They take the colour of the toy next to them.
  const colour = new Int32Array(size).fill(-1);
  let end = 0;
  for (let i = 0; i < size; i++) if (alpha[i] >= SOLID) { colour[i] = i; queue[end++] = i; }
  for (let at = 0; at < end; at++) spread(queue[at], (to) => { if (alpha[to] && colour[to] < 0) { colour[to] = colour[queue[at]]; queue[end++] = to; } });

  const cw = right - left + 1, ch = bottom - top + 1, data = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0, at = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++, at += 4) {
      const i = (y + top) * w + x + left, from = (colour[i] < 0 ? i : colour[i]) * 4;
      if (!alpha[i]) continue;
      data[at] = photo[from]; data[at + 1] = photo[from + 1]; data[at + 2] = photo[from + 2]; data[at + 3] = alpha[i];
    }
  }
  return { data, w: cw, h: ch };
}
