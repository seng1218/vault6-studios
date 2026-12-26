import test from "node:test";
import assert from "node:assert/strict";
import { FESTIVALS, festivalFor, festivalOn, nextTime, readChoice } from "../src/lib/festivals.ts";
import { HOUSE, inLook, lookColours } from "../src/lib/look.ts";

const at = (iso) => new Date(iso);

test("follows the festivals on Malaysian days", () => {
  for (const [day, festival] of [
    ["2026-12-17T23:59:59", null], ["2026-12-18T00:00:00", "christmas"], ["2026-12-26T23:59:59", "christmas"],
    ["2026-12-27T00:00:00", "newyear"], ["2027-01-03T23:59:59", "newyear"], ["2027-01-04T00:00:00", null],
    ["2027-01-29T12:00:00", null], ["2027-02-06T09:00:00", "lunar"], ["2027-02-15T00:00:00", null],
    ["2027-03-09T23:59:00", null], ["2027-03-10T09:00:00", "raya"], ["2027-05-17T09:00:00", "haji"],
    ["2027-05-30T09:00:00", "harvest"], ["2027-06-01T09:00:00", "harvest"], ["2027-06-15T12:00:00", null],
    ["2027-08-31T23:59:59", "merdeka"], ["2027-09-01T00:00:00", null], ["2027-09-16T09:00:00", "malaysia"],
    ["2027-10-28T09:00:00", "deepavali"], ["2030-12-25T09:00:00", "christmas"],
  ]) assert.equal(festivalOn(at(`${day}+08:00`)), festival, day);
});

test("the shop's choice wins over the calendar until it is changed", () => {
  const june = at("2027-06-15T12:00:00+08:00"), christmas = at("2026-12-25T12:00:00+08:00");
  assert.equal(festivalFor("raya", june), FESTIVALS.raya);
  assert.equal(festivalFor("none", christmas), null);
  assert.equal(festivalFor("calendar", christmas), FESTIVALS.christmas);
  assert.equal(festivalFor("calendar", june), null);
});

test("anything unreadable falls back to the calendar", () => {
  for (const saved of [undefined, "", "null", "{", "{}", '{"choice":"easter"}', '{"choice":"toString"}', '{"choice":3}']) assert.equal(readChoice(saved), "calendar", saved);
  assert.equal(readChoice('{"choice":"none"}'), "none");
  assert.equal(readChoice('{"choice":"lunar"}'), "lunar");
});

test("says when a festival comes round next", () => {
  assert.deepEqual(nextTime("christmas", at("2026-12-26T12:00:00+08:00")), { from: "2026-12-18", to: "2026-12-26" });
  assert.deepEqual(nextTime("christmas", at("2026-12-27T12:00:00+08:00")), { from: "2027-12-18", to: "2027-12-26" });
  assert.deepEqual(nextTime("newyear", at("2026-12-26T12:00:00+08:00")), { from: "2026-12-27", to: "2027-01-03" });
  assert.equal(nextTime("raya", at("2027-06-01T12:00:00+08:00")), null);
});

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test("words stay easy to read in every theme", () => {
  const looks = [...new Set(Object.values(FESTIVALS).map((f) => f.look))];
  assert.equal(looks.length, 7);
  for (const look of looks) {
    const paint = { ...HOUSE, ...lookColours(look) };
    for (const [name, hex] of Object.entries(paint)) assert.match(hex, /^#[0-9a-f]{6}$/, `${look} ${name}`);
    for (const name of ["--v6-ink", "--v6-wine", "--v6-cherry", "--v6-surface", "--v6-field", "--v6-field-on", "--v6-stage", "--v6-deep", "--v6-ribbon"]) {
      assert.ok(contrast("#f7ebdf", paint[name]) >= 4.5, `${look}: words on ${name} ${paint[name]}`);
      assert.ok(contrast("#ffd21f", paint[name]) >= 4.5, `${look}: prices on ${name} ${paint[name]}`);
    }
    assert.ok(contrast(paint["--v6-on-light"], "#f7ebdf") >= 10, `${look}: words on a pale button`);
  }
  assert.deepEqual(lookColours(null), {});
  assert.equal(inLook("#470816", "christmas"), "#470816");
});

test("the names a theme repaints are the ones the site uses", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  for (const [name, hex] of Object.entries(HOUSE)) assert.ok(css.includes(`${name}: ${hex};`), name);
});
