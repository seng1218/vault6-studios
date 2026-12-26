import test from "node:test";
import assert from "node:assert/strict";
import { boxSize, flatten, joinPhotos, splitPhotos } from "../src/lib/box.ts";

const P = (x, y) => ({ x, y });

test("photos and box survive a round trip", () => {
  const box = { src: "/b.webp", w: 500, h: 1068 };
  assert.deepEqual(splitPhotos(joinPhotos(["/1.jpg", "/2.jpg"], box)), { photos: ["/1.jpg", "/2.jpg"], box });
  assert.deepEqual(splitPhotos(joinPhotos(["/1.jpg"], null)), { photos: ["/1.jpg"], box: null });
  assert.deepEqual(splitPhotos("/1.jpg#box=0x0"), { photos: ["/1.jpg#box=0x0"], box: null });
});

test("only a real outline becomes a box", () => {
  assert.deepEqual(boxSize([P(0, 0), P(500, 0), P(500, 1000), P(0, 1000)]), { w: 534, h: 1068 });
  assert.equal(boxSize([P(500, 0), P(0, 0), P(500, 1000), P(0, 1000)]), null); // crossed
  assert.equal(boxSize([P(500, 0), P(0, 0), P(0, 1000), P(500, 1000)]), null); // mirrored
  assert.equal(boxSize([P(0, 0), P(5, 0), P(5, 9), P(0, 9)]), null); // tiny
  assert.equal(boxSize([P(0, 0), P(900, 0), P(900, 100), P(0, 100)]), null); // a strip
});

test("straightens a box seen at an angle", () => {
  // A checked box front drawn in perspective, then flattened: the checks must come back square
  const W = 400, H = 400, c = [P(80, 60), P(330, 30), P(300, 380), P(110, 340)];
  const solve = (m, v) => { // plain Gaussian elimination
    m = m.map((r, i) => [...r, v[i]]);
    for (let i = 0; i < 8; i++) {
      const p = m.slice(i).reduce((best, r, j) => (Math.abs(r[i]) > Math.abs(m[best][i]) ? i + j : best), i);
      [m[i], m[p]] = [m[p], m[i]];
      for (let j = 0; j < 8; j++) if (j !== i) { const k = m[j][i] / m[i][i]; m[j] = m[j].map((x, n) => x - k * m[i][n]); }
    }
    return m.map((r, i) => r[8] / r[i]);
  };
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]], rows = [], want = [];
  c.forEach(({ x, y }, i) => { const [u, v] = uv[i]; rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); want.push(u, v); });
  const t = solve(rows, want);
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5, Y = y + 0.5, z = t[6] * X + t[7] * Y + 1, u = (t[0] * X + t[1] * Y + t[2]) / z, v = (t[3] * X + t[4] * Y + t[5]) / z;
    data.fill((Math.floor(u * 4) + Math.floor(v * 4)) % 2 ? 255 : 0, (y * W + x) * 4, (y * W + x) * 4 + 3);
  }
  const out = flatten({ data, width: W, height: H }, c, 200, 200);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) assert.equal(out[((j * 50 + 25) * 200 + i * 50 + 25) * 4], (i + j) % 2 ? 255 : 0, `check ${i},${j}`);
  assert.equal(out[3], 255);
});
