import assert from "node:assert/strict";
import { test } from "node:test";
import { checkTag, priceNow, readTags, tagProblem, withTags } from "../src/lib/tags.ts";
import { toFigure } from "../src/lib/figures.ts";
import { figureSchema } from "../src/lib/seo.ts";

const NOW = new Date("2027-01-02T10:00:00Z");
const row = { id: "a", deploymentId: "V6-900", name: "Test", series: "S", category: "COLLECTIBLE", price: "RM 98", status: "AVAILABLE", scale: "", material: "", highlights: "", imageUrls: "", condition: "MISB", manufacturer: "FuRyu", figureLine: "", inventory: 1 };
const tag = { price: 78, words: "New Year price", until: "2027-01-04" };
const form = { price: "78", words: " New  Year price ", until: "2027-01-04" };

test("a typed tag is tidied", () => {
  assert.deepEqual(checkTag(form, "RM 98", NOW), tag);
  assert.deepEqual(checkTag({ ...form, price: "RM 78.50" }, "RM 98", NOW), { ...tag, price: 78.5 });
  assert.deepEqual(checkTag({ price: "", words: "Hard to find", until: "" }, "RM 98", NOW), { price: null, words: "Hard to find", until: "" });
  assert.deepEqual(checkTag({ price: "78", words: "", until: "2027-01-02" }, "RM 98", NOW), { price: 78, words: "", until: "2027-01-02" });
});

test("a tag that makes no sense is refused in words", () => {
  const no = (change, usual = "RM 98") => assert.equal(typeof checkTag({ ...form, ...change }, usual, NOW), "string", JSON.stringify(change));
  for (const price of ["98", "99", "0", "-5", "7 8", "78.555", "1e1", "abc", "NaN"]) no({ price });
  no({ price: "", words: " " });
  no({ words: "x".repeat(29) });
  no({ until: "" });
  for (const until of ["2027-01-01", "2027-02-30", "soon", "2027-02-02"]) no({ until });
  no({}, "Ask us");
  for (const bad of [null, undefined, "x", {}, { ...form, price: 78 }, { ...form, words: {} }]) assert.equal(typeof checkTag(bad, "RM 98", NOW), "string");
  assert.equal(typeof checkTag({ ...form, until: "2027-02-01" }, "RM 98", NOW), "object", "31 days is fine");
});

test("the tag comes off after its last Malaysian day", () => {
  assert.equal(tagProblem(tag, "RM 98", new Date("2027-01-04T15:59:59Z")), null);
  assert.equal(tagProblem(tag, "RM 98", new Date("2027-01-04T16:00:00Z")), "ended");
  assert.equal(tagProblem({ ...tag, until: "" }, "RM 98", new Date("2030-01-01")), null);
  assert.equal(tagProblem(tag, "RM 78", NOW), "not lower");
});

test("unreadable settings mean no tags, and one bad tag does not take the others down", () => {
  for (const saved of [undefined, "", "x", "null", "[]", "3"]) assert.deepEqual(readTags(saved), {});
  assert.deepEqual(readTags(JSON.stringify({ a: tag, b: { ...tag, price: -1 }, c: null, d: { ...tag, price: "78" }, e: { price: null, words: "", until: "" }, f: { ...tag, until: "x" } })), { a: tag });
});

test("what shoppers see is what they pay", () => {
  const [on] = withTags([row], { a: tag }, NOW), f = toFigure(on);
  assert.equal(f.price, "RM 78");
  assert.equal(priceNow(on), 78);
  assert.deepEqual(f.tag, { words: "New Year price", was: "RM 98", until: "2027-01-04" });
  const [off] = withTags([row], { a: tag }, new Date("2027-01-05")), g = toFigure(off);
  assert.equal(g.price, "RM 98");
  assert.equal(priceNow(off), 98);
  assert.equal(g.tag, null);
  assert.equal(priceNow(row), 98);
  assert.equal(toFigure(row).tag, null);
  assert.equal(withTags([{ ...row, id: "constructor" }], {}, NOW)[0].tag, null);
});

test("words alone keep the price, and a price alone gets usual words", () => {
  const words = toFigure({ ...row, tag: { price: null, words: "Hard to find", until: "" } });
  assert.deepEqual([words.price, words.tag], ["RM 98", { words: "Hard to find", was: "", until: "" }]);
  assert.equal(toFigure({ ...row, tag: { ...tag, words: "" } }).tag.words, "Special price");
  assert.equal(toFigure({ ...row, inventory: 0, tag }).tag, null, "nobody needs a tag on a figure who has gone");
});

test("search engines get the special price and its last day", () => {
  const offer = (r) => figureSchema(toFigure(r))["@graph"][0].offers;
  assert.deepEqual([offer({ ...row, tag }).price, offer({ ...row, tag }).priceValidUntil], ["78.00", "2027-01-04"]);
  assert.deepEqual([offer(row).price, offer(row).priceValidUntil], ["98.00", undefined]);
});
