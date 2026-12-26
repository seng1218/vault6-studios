import test from "node:test";
import assert from "node:assert/strict";
import { checkLines, NEW_LINE, pickLine, readLines, showLine, USUAL } from "../src/lib/home-line.ts";

const item = (id, over = {}) => ({ id, name: id.toUpperCase(), price: "RM 50", note: `About ${id}.`, bts: null, sold: false, preorder: false, box: { src: `/${id}.webp`, w: 1, h: 1 }, cut: null, ...over });
const toy = (id, over = {}) => item(id, { bts: "BTS PLUSHIE", box: null, cut: { src: `/${id}.webp`, w: 1, h: 1, cut: true }, ...over });
const line = (over) => ({ ...NEW_LINE, ...over });
// Newest first, as the shop lists them
const all = [item("soon", { preorder: true }), item("gone", { sold: true }), toy("jin"), item("rem"), toy("suga"), item("lum", { box: null })];

test("a line keeps up with the newest item", () => {
  assert.deepEqual(showLine(NEW_LINE, all), { text: "REM just moved in.", more: "About rem.", button: "Have a look", href: "/collection/rem", picture: { src: "/rem.webp", w: 1, h: 1 }, bts: false });
  assert.equal(showLine(line({ about: "newest" }), all).href, "/bts/jin");
  assert.equal(showLine(line({ about: "newest-bts", text: "[Name], [price]" }), all.slice(4)).text, "SUGA, RM 50");
});

test("a line can be about a page or one item", () => {
  const src = (over) => showLine(line(over), all)?.picture?.src;
  assert.deepEqual([src({ about: "/bts" }), src({ about: "/collection" }), src({ about: "/shipping" }), src({ about: "/bts/suga" })], ["/jin.webp", "/rem.webp", undefined, "/suga.webp"]);
  assert.equal(showLine(line({ about: "/shipping", text: "Free delivery from RM 100. [name]" }), all).text, "Free delivery from RM 100.");
  assert.deepEqual([src({ picture: "suga" }), src({ picture: "none" }), src({ picture: "gone" }), src({ about: "/collection/lum" })], ["/suga.webp", undefined, "/rem.webp", undefined]);
});

test("a line waits while there is nothing to show for it", () => {
  for (const about of ["/collection/gone", "/bts/unknown"]) assert.equal(showLine(line({ about }), all), null);
  for (const about of ["newest", "newest-bts", "newest-figure", "/bts", "/collection"]) assert.equal(showLine(line({ about }), []), null);
  assert.equal(showLine(line({ about: "/shipping", text: "[name]" }), all), null);
});

test("the lines take turns", () => {
  const at = (chance, items = all, lines = USUAL) => pickLine(lines, items, chance)?.text;
  assert.deepEqual([at(0), at(0.49), at(0.5), at(0.999)], ["REM just moved in.", "REM just moved in.", "There’s a BTS corner now.", "There’s a BTS corner now."]);
  assert.equal(at(0.9, [item("rem")]), "REM just moved in.");
  assert.equal(at(0, []), undefined);
  assert.equal(at(0, all, { ...USUAL, hidden: true }), undefined);
});

test("what the shop saved is kept, and the first kind of saved line still counts", () => {
  const mine = checkLines({ lines: [line({ text: " Hello \n there " })], hidden: false });
  assert.equal(mine.lines[0].text, "Hello there");
  assert.deepEqual(readLines(JSON.stringify(mine)), mine);
  assert.deepEqual(readLines(JSON.stringify({ text: "Jin moved in.", more: "", button: "Meet them", item: "jin", hidden: true })), { lines: [{ text: "Jin moved in.", more: "", button: "Meet them", about: "/bts", picture: "jin" }], hidden: true });
  for (const bad of [undefined, "", "{", "null", "5", "{}", '{"lines":[]}']) assert.equal(readLines(bad), USUAL);
});

test("mistakes are explained", () => {
  for (const lines of [[], null, [null], [line({ text: " " })], [line({ button: "" })], [line({ text: "x".repeat(61) })], [line({ about: "https://example.com" })], [line({ about: "//example.com" })], [line({ about: "toString" })], Array(6).fill(NEW_LINE)]) assert.equal(typeof checkLines({ lines, hidden: false }), "string");
});
