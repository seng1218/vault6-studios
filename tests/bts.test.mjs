import test from "node:test";
import assert from "node:assert/strict";
import { joinPhotos, splitPhotos } from "../src/lib/box.ts";
import { btsKind, heightOf, isOf } from "../src/lib/bts.ts";
import { cutWith } from "../src/lib/cutout.ts";
import { clawLineup, gashaponLineup, pageOf, toFigure } from "../src/lib/figures.ts";

const row = (over = {}) => ({
  id: "abc", deploymentId: "V6-900", name: "Donut", series: "V", category: "BTS CHIBI", price: "RM 55", status: "AVAILABLE", scale: "8 cm", material: "PVC",
  highlights: "", imageUrls: "/api/images/a.jpg\n/api/images/b.webp#cut=400x600", condition: "New with tag", manufacturer: "", figureLine: "", inventory: 1, ...over,
});

test("a BTS item has its own page, size and cut-out", () => {
  const f = toFigure(row());
  assert.equal(f.bts, "BTS CHIBI");
  assert.equal(f.cm, 8);
  assert.deepEqual(f.cut, { src: "/api/images/b.webp", w: 400, h: 600, cut: true });
  assert.deepEqual([f.box, f.photos, f.series], [null, ["/api/images/a.jpg"], "V"]);
  assert.equal(pageOf(f), "/bts/abc");
  assert.equal(toFigure(row({ inventory: 0 })).note, "Found a home.");
});

test("BTS items never reach the gashapon or the claw machine", () => {
  const bts = toFigure(row()), her = toFigure(row({ category: "COLLECTIBLE", imageUrls: "/api/images/a.jpg\n/api/images/b.webp#box=400x600", scale: "Non-scale" }));
  assert.equal(pageOf(her), "/collection/abc");
  assert.deepEqual([her.bts, her.cut, her.cm, her.box.w], [null, null, null, 400]);
  assert.deepEqual(gashaponLineup([bts, her]), [her]);
  assert.deepEqual(gashaponLineup([bts]), []);
  assert.deepEqual(clawLineup([bts, her]), [her]);
});

test("a cut-out is kept with the photos, apart from a box", () => {
  const urls = "/api/images/a.jpg\n/api/images/b.webp#cut=400x600";
  const { photos, box } = splitPhotos(urls);
  assert.equal(joinPhotos(photos, box), urls);
  assert.equal(toFigure(row({ category: "COLLECTIBLE" })).box, null);
});

test("types, heights and names", () => {
  assert.equal(btsKind("COLLECTIBLE"), null);
  assert.equal(btsKind("toString"), null);
  assert.deepEqual(["20 cm", "8.5cm", " 45 CM ", "0 cm", "1/7", "Non-scale", ""].map(heightOf), [20, 8.5, 45, null, null, null, null]);
  assert.ok(isOf("Jin", "") && isOf("Jin", "Jin") && isOf("All seven", "Jin"));
  assert.ok(!isOf("Jin", "V"));
});

/** A photo of a wall (200) with a toy (50), and the outline found in it */
function scene(w, h, alphaAt) {
  const photo = new Uint8ClampedArray(w * h * 4), mask = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = alphaAt(i % w, Math.floor(i / w));
    photo.fill(a === 255 ? 50 : 200, i * 4, i * 4 + 3);
    photo[i * 4 + 3] = 255;
    mask[i * 4 + 3] = a;
  }
  return [photo, mask, w, h];
}
const inside = (x, y, l, t, r, b) => x >= l && x < r && y >= t && y < b;

test("the toy is trimmed, specks go, and the edge loses the colour of the wall", () => {
  const cut = cutWith(...scene(60, 80, (x, y) => (inside(x, y, 20, 30, 40, 70) ? 255 : inside(x, y, 19, 30, 41, 70) ? 140 : x === 3 && y === 3 ? 255 : 0)));
  assert.deepEqual([cut.w, cut.h], [22, 40]);
  assert.deepEqual([...cut.data.slice(0, 8)], [50, 50, 50, 140, 50, 50, 50, 255]);
});

test("two toys in one photo are both kept", () => {
  const cut = cutWith(...scene(60, 40, (x, y) => (inside(x, y, 5, 10, 20, 30) || inside(x, y, 40, 10, 55, 30) ? 255 : 0)));
  assert.deepEqual([cut.w, cut.h], [50, 20]);
  assert.equal(cut.data[25 * 4 + 3], 0);
});

test("a photo without a clear toy is refused", () => {
  assert.equal(cutWith(...scene(50, 50, () => 0)), null);
  assert.equal(cutWith(...scene(50, 50, () => 255)), null);
  assert.equal(cutWith(...scene(50, 50, (x, y) => (x < 2 && y < 2 ? 255 : 0))), null);
});
