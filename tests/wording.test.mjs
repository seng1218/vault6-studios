import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { aboutShop, priceList } from "../src/lib/plain-pages.ts";
import { REGIONS } from "../src/lib/pricing.ts";
import { ADDRESS, COMPANY, PHONE, USUAL_HOURS } from "../src/lib/store.ts";

// What shoppers read, so the pages cannot promise different things. The admin page and the blog are left out.
const root = new URL("../src/", import.meta.url);
const pages = ["app", "components", "lib"].flatMap((dir) => readdirSync(new URL(dir, root), { recursive: true }).map((f) => `${dir}/${f}`))
  .filter((f) => /\.tsx?$/.test(f) && !/^app\/(admin|api|blog)\//.test(f))
  .map((file) => ({ file, text: readFileSync(new URL(file, root), "utf8").replace(/&nbsp;|\\u00a0/g, " ").replace(/\s+/g, " ") }));
const find = (pattern) => pages.flatMap(({ file, text }) => [...text.matchAll(pattern)].map((m) => ({ file, found: m[0], n: Number(m[1]) })));

test("every page gives the same limit for free delivery", () => {
  const free = REGIONS[0].freeFrom;
  const claims = find(/(?:free (?:shipping|delivery)|ships free)[^.]{0,60}?RM ?(\d+)/gi).filter(({ found }) => !/ToyPanic|RM ?200/.test(found));
  assert.ok(claims.length >= 10, "the pages were read");
  assert.deepEqual(claims.filter((c) => c.n !== free), []);
  assert.equal(REGIONS[1].freeFrom, free, "the pages promise it for the whole of Malaysia");
});

test("in-stock items are posted within the same number of days everywhere", () => {
  const claims = [...find(/in-stock[^.]{0,80}?within (\d+) days/gi)];
  assert.ok(claims.length >= 5);
  assert.deepEqual(claims.filter((c) => c.n !== 7), []);
});

test("no page says what is no longer true", () => {
  assert.deepEqual(find(/online[- ]only(?! stores)|exclusively within Malaysia|private (?:individual )?seller|Registered under the Malaysian|(?:waifu|anime) (?:& |and )?(?:anime )?figures only/gi), []);
});

test("the address, phone and company number are written in one place", () => {
  for (const once of [PHONE.digits, ADDRESS.street, COMPANY.number]) assert.deepEqual(pages.filter(({ text }) => text.includes(once)).map((p) => p.file), ["lib/store.ts"], once);
});

test("the plain pages for AI search follow the shop's settings", () => {
  assert.match(aboutShop(USUAL_HOURS), /Monday to Friday: 10 am to 4 pm\n- Saturday and Sunday: 10 am to 10 pm/);
  const set = { west: { small: 6, standard: 12, large: 18 }, east: { small: 15, standard: 30, large: 45 } };
  const before = priceList(set, new Date("2027-01-07T23:59:00+08:00")), after = priceList(set, new Date("2027-01-08T00:00:00+08:00"));
  assert.match(before, /\| Standard parcel \| RM 10 \| RM 15 \|/);
  assert.match(before, /From 8 January 2027:[^]*Large parcel, Sabah and Sarawak: RM 45/);
  assert.match(after, /\| Standard parcel \| RM 12 \| RM 30 \|/);
  assert.doesNotMatch(after, /From 8 January/);
});
