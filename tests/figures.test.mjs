// Run with: node --test "tests/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { clawLineup, gashaponLineup, inStore, saleNote, searchFigures, similarTo, toFigure } from "../src/lib/figures.ts";
import { joinNote, splitNote } from "../src/lib/note.ts";

const row = (over = {}) => ({
  id: "id-" + (over.deploymentId ?? "V6-029"), deploymentId: "V6-029", name: "Maomao", series: "ORIGINS", price: "RM 98",
  status: "AVAILABLE", scale: "Non-scale", material: "PVC", highlights: "", imageUrls: "/a.png\r\n/b.png\n",
  condition: "MISB", manufacturer: "FuRyu", figureLine: "", inventory: 1, ...over,
});
const all = { q: "", series: "", line: "", sort: "new" };

test("tidies a listing", () => {
  const f = toFigure(row());
  assert.equal(f.series, "The Apothecary Diaries");
  assert.equal(f.maker, "Banpresto");
  assert.deepEqual(f.photos, ["/a.png", "/b.png"]);
});

test("an admin edit wins over the tidied wording", () => {
  const f = toFigure(row({ deploymentId: "V6-010", name: "Dorothy Serendipity", series: "NIKKE" }));
  assert.equal(f.name, "Dorothy Serendipity");
  assert.equal(f.version, "");
  assert.equal(f.series, "Nikke");
});

test("a new listing has no box, and plain capitals", () => {
  const f = toFigure(row({ deploymentId: "V6-900", name: "HATSUNE MIKU", series: "RE:ZERO " }));
  assert.equal(f.box, null);
  assert.equal(f.name, "Hatsune Miku");
  assert.equal(f.series, "Re:Zero");
  assert.equal(f.note, "");
  assert.equal(toFigure(row({ deploymentId: "V6-017", name: "2B" })).name, "2B");
});

test("sold follows status and stock, but pre-orders need no stock", () => {
  assert.equal(toFigure(row({ status: "SOLD OUT" })).sold, true);
  assert.equal(toFigure(row({ inventory: 0 })).sold, true);
  assert.match(toFigure(row({ inventory: 0 })).note, /light on/);
  const pre = toFigure(row({ status: "PRE-ORDER", inventory: 0 }));
  assert.equal(pre.sold, false);
  assert.equal(pre.stock, 20);
});

test("the claw only holds figures in stock and fills gaps", () => {
  const codes = ["V6-025", "V6-015", "V6-028", "V6-008", "V6-029", "V6-013", "V6-016", "V6-027", "V6-006", "V6-900"];
  const lineup = clawLineup(codes.map((deploymentId) => toFigure(row({ deploymentId, inventory: deploymentId === "V6-029" ? 0 : 1 }))));
  assert.equal(lineup.length, 8);
  assert.equal(lineup[4].code, "V6-006");
  assert.deepEqual(clawLineup([]), []);
});

test("the gashapon only picks ready stock and excludes sold-out and pre-order items", () => {
  const pool = [
    toFigure(row({ deploymentId: "V6-029", status: "AVAILABLE", inventory: 2 })),
    toFigure(row({ deploymentId: "V6-028", status: "LIMITED", inventory: 1 })),
    toFigure(row({ deploymentId: "V6-027", status: "SOLD OUT", inventory: 3 })),
    toFigure(row({ deploymentId: "V6-025", status: "AVAILABLE", inventory: 0 })),
    toFigure(row({ deploymentId: "V6-016", status: "PRE-ORDER", inventory: 5 })),
  ];
  const lineup = gashaponLineup(pool);
  assert.deepEqual(lineup.map((f) => f.code), ["V6-029", "V6-028"]);
  assert.ok(lineup.every((f) => !f.sold && !f.preorder && f.stock > 0));
});

test("search matches every word and sorts by price", () => {
  const list = [
    toFigure(row({ deploymentId: "V6-025", name: "Rem", series: "RE:ZERO ", price: "RM 68" })),
    toFigure(row({ deploymentId: "V6-024", name: "Rem (bicute pure)", series: "RE:ZERO", price: "RM 98" })),
    toFigure(row({ deploymentId: "V6-018", name: "Brid", series: "GODDESS OF VICTORY: NIKKE", price: "RM 58" })),
  ];
  assert.equal(searchFigures(list, { ...all, q: " REM pure " }).length, 1);
  assert.equal(searchFigures(list, { ...all, q: "rem hololive" }).length, 0);
  assert.equal(searchFigures(list, { ...all, series: "Re:Zero" }).length, 2);
  assert.deepEqual(searchFigures(list, { ...all, sort: "low" }).map((f) => f.price), ["RM 58", "RM 68", "RM 98"]);
});

test("every box picture named exists", () => {
  for (const file of readdirSync(new URL("../public/boxes/", import.meta.url))) {
    const code = file.match(/^(V6-\d{3})\.webp$/)?.[1];
    if (code) assert.ok(existsSync(new URL(`../public${toFigure(row({ deploymentId: code })).box.src}`, import.meta.url)));
  }
});

test("a box made in the admin page stands on the shelf and is not one of her photos", () => {
  const f = toFigure(row({ deploymentId: "V6-900", imageUrls: "/api/images/1.jpg\n/api/images/2.webp#box=500x1068" }));
  assert.deepEqual(f.box, { src: "/api/images/2.webp", w: 500, h: 1068 });
  assert.deepEqual(f.photos, ["/api/images/1.jpg"]);
  assert.equal(toFigure(row({ imageUrls: "/api/images/2.webp#box=500x1068" })).box.src, "/api/images/2.webp"); // wins over the drawn one
});

test("a short line typed in the admin page shows under her name, and never among her details", () => {
  const lum = (highlights, over) => toFigure(row({ deploymentId: "V6-900", highlights, ...over }));
  const saved = joinNote("Pink top.\nTeal hair.\n", " The ears  stay on. ");
  assert.equal(saved, "Pink top.\nTeal hair.\n[note: The ears stay on.]");
  assert.equal(lum(saved).note, "The ears stay on.");
  assert.deepEqual(lum(saved).highlights, ["Pink top.", "Teal hair."]);
  assert.match(lum(saved, { inventory: 0 }).note, /gone home/);
  assert.equal(saleNote(row({ deploymentId: "V6-900", highlights: saved, status: "SOLD OUT", inventory: 0 })), "The ears stay on.");
  assert.deepEqual(splitNote(saved), { details: "Pink top.\nTeal hair.", note: "The ears stay on." });
  assert.equal(joinNote("[Product Highlights]\r\nPink top.", null), "[Product Highlights]\r\nPink top.");
});

test("the shop can change or remove the line of an older figure", () => {
  assert.equal(toFigure(row()).note, "Would rather be in the medicine room than at this party.");
  assert.equal(toFigure(row({ highlights: joinNote("", "Busy.") })).note, "Busy.");
  assert.equal(toFigure(row({ highlights: joinNote("", "") })).note, "");
});

test("those who have gone home stand last, and point to others like them", () => {
  const list = [row({ id: "a", status: "SOLD OUT", price: "RM 10" }), row({ id: "b", price: "RM 98" }), row({ id: "c", series: "Nikke", price: "RM 20" }), row({ id: "d", series: "Nikke", status: "SOLD OUT" })].map(toFigure);
  const all = { q: "", series: "", line: "", sort: "new" };
  assert.deepEqual(searchFigures(list, all).map((f) => f.id), ["b", "c", "a", "d"]);
  assert.deepEqual(searchFigures(list, { ...all, sort: "low" }).slice(0, 2).map((f) => f.id), ["c", "b"]);
  assert.deepEqual(similarTo(list[3], list).map((f) => f.id), ["c", "b"]);
});

test("only what has a photo and is really here can be seen in the shop", () => {
  const here = (over) => inStore(toFigure(row({ imageUrls: "/api/images/a.png", ...over })));
  assert.equal(here({}), true);
  assert.equal(here({ imageUrls: "" }), false);
  assert.equal(here({ status: "PRE-ORDER" }), false);
  assert.equal(here({ status: "SOLD OUT" }), false);
});
