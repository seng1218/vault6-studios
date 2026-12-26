import test from "node:test";
import assert from "node:assert/strict";
import { checkAnnouncement, isShowing, LONGEST, readAnnouncement } from "../src/lib/announcement.ts";

const NOON = new Date("2026-12-26T04:00:00Z");
const say = (over = {}) => ({ text: "We’re away until Monday.", link: "/shipping", until: "", ...over });

test("what the shop types is tidied and kept", () => {
  const saved = checkAnnouncement(say({ text: "  Back \n on   Monday " }), NOON);
  assert.deepEqual(saved, { text: "Back on Monday", link: "/shipping", until: "", off: false });
  assert.deepEqual(readAnnouncement(JSON.stringify(saved)), saved);
});

test("it shows through its last day in Malaysia", () => {
  const a = checkAnnouncement(say({ until: "2026-12-26" }), NOON);
  assert.ok(isShowing(a, new Date("2026-12-26T15:59:00Z")));
  assert.ok(!isShowing(a, new Date("2026-12-26T16:00:00Z")));
  assert.ok(!isShowing({ ...a, off: true }, NOON));
});

test("mistakes are explained, and only pages of this shop can be linked", () => {
  for (const bad of [say({ text: "  " }), say({ text: "x".repeat(LONGEST + 1) }), say({ until: "2026-12-25" }), say({ until: "2026-13-40" }), say({ link: "https://example.com" }), say({ link: "//example.com" }), say({ link: "javascript:alert(1)" }), { text: 5 }, null]) {
    assert.equal(typeof checkAnnouncement(bad, NOON), "string");
  }
});

test("a damaged setting shows nothing, or loses its link", () => {
  for (const bad of [undefined, "", "{", "null", "[]", '{"text":5}']) assert.equal(readAnnouncement(bad), null);
  assert.equal(readAnnouncement(JSON.stringify(say({ link: "//example.com" }))).link, "");
});
