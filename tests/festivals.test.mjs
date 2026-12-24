import test from "node:test";
import assert from "node:assert/strict";
import { festivalOn } from "../src/lib/festivals.ts";

const hello = (iso) => festivalOn(new Date(iso))?.hello ?? null;

test("greets each festival on Malaysian days", () => {
  assert.equal(hello("2026-12-24T12:00:00+08:00"), "Merry Christmas.");
  assert.equal(hello("2026-12-26T23:59:59+08:00"), "Merry Christmas.");
  assert.equal(hello("2026-12-27T00:00:00+08:00"), "Happy New Year.");
  assert.equal(hello("2027-01-01T00:00:00+08:00"), "Happy New Year.");
  assert.equal(hello("2027-01-03T23:59:59+08:00"), "Happy New Year.");
  assert.equal(hello("2027-02-06T09:00:00+08:00"), "Gong Xi Fa Cai.");
  assert.equal(hello("2027-03-10T09:00:00+08:00"), "Selamat Hari Raya.");
  assert.equal(hello("2027-10-28T09:00:00+08:00"), "Happy Deepavali.");
  assert.equal(hello("2030-12-25T09:00:00+08:00"), "Merry Christmas.");
});

test("says nothing the rest of the year", () => {
  for (const day of ["2027-01-04T00:00:00+08:00", "2027-01-29T12:00:00+08:00", "2027-02-15T00:00:00+08:00", "2027-03-09T23:59:00+08:00", "2027-06-15T12:00:00+08:00", "2027-12-17T23:59:00+08:00"]) {
    assert.equal(hello(day), null, day);
  }
});
