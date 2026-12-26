import test from "node:test";
import assert from "node:assert/strict";
import { checkSign, readSign, SIGN, signPicture } from "../src/lib/bts-sign.ts";

const toy = (id, over = {}) => ({ id, bts: "BTS PLUSHIE", sold: false, cut: { src: `/${id}.webp`, w: 1, h: 1, cut: true }, ...over });

test("the line keeps what the shop typed, tidied", () => {
  const saved = checkSign({ ...SIGN, text: " New \n plushies ", more: "", item: "abc-1", hidden: true });
  assert.deepEqual(saved, { ...SIGN, text: "New plushies", more: "", item: "abc-1", hidden: true });
  assert.deepEqual(readSign(JSON.stringify(saved)), saved);
});

test("mistakes are explained, and a damaged setting gives the usual line", () => {
  for (const bad of [null, {}, { ...SIGN, text: " " }, { ...SIGN, button: "" }, { ...SIGN, text: "x".repeat(51) }, { ...SIGN, hidden: "yes" }]) assert.equal(typeof checkSign(bad), "string");
  for (const bad of [undefined, "", "{", "null", "5"]) assert.equal(readSign(bad), SIGN);
});

test("the chosen item stands beside it, or the newest one still in stock", () => {
  const all = [toy("fig", { bts: null }), toy("a", { sold: true }), toy("plain", { cut: null }), toy("b"), toy("c")];
  const src = (item) => signPicture({ ...SIGN, item }, all)?.src;
  assert.deepEqual([src(""), src("c"), src("a"), src("gone"), src("none")], ["/b.webp", "/c.webp", "/b.webp", "/b.webp", undefined]);
  assert.equal(signPicture(SIGN, []), null);
});
