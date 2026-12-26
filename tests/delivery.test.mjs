import test from "node:test";
import assert from "node:assert/strict";
import { checkPrices, parcelFor, pricesOn, readPrices, REGIONS, risesAfter, shippingFor, sizeOfListing, USUAL_PRICES } from "../src/lib/pricing.ts";

const plush = (cm, quantity = 1) => ({ bts: "BTS PLUSHIE", cm, quantity });
const chibi = (cm, quantity = 1) => ({ bts: "BTS CHIBI", cm, quantity });
const keychain = (quantity = 1) => ({ bts: "BTS KEYCHAIN", cm: null, quantity });
const figure = (quantity = 1) => ({ bts: null, cm: null, quantity });

test("the parcel goes by everything in the cart, as the delivery page says", () => {
  for (const items of [[keychain()], [keychain(10)], [chibi(4.5)], [chibi(10)], [plush(17)], [plush(20)], [plush(null)], [plush(17), chibi(4.5), keychain()]]) assert.equal(parcelFor(items), "small");
  for (const items of [[figure()], [figure(2)], [plush(25)], [plush(30)], [figure(), chibi(4.5), keychain()], [plush(17, 3)]]) assert.equal(parcelFor(items), "standard");
  for (const items of [[figure(3)], [plush(40)], [figure(2), plush(20)]]) assert.equal(parcelFor(items), "large");
});

test("more in the cart never makes the parcel smaller", () => {
  const order = ["small", "standard", "large"];
  for (const more of [keychain, chibi, plush, figure]) {
    let last = 0;
    for (let n = 1; n <= 12; n++) {
      const now = order.indexOf(parcelFor([more === chibi ? chibi(8, n) : more === plush ? plush(17, n) : more(n)]));
      assert.ok(now >= last);
      last = now;
    }
  }
});

test("the price goes by the parcel in Malaysia, and is one price elsewhere", () => {
  const [west, east, sg, world] = REGIONS, p = { west: { small: 6, standard: 10, large: 15 }, east: { small: 12, standard: 15, large: 25 } };
  assert.deepEqual([shippingFor(west, 12, "small", p), shippingFor(west, 68, "standard", p), shippingFor(west, 60, "large", p)], [6, 10, 15]);
  assert.deepEqual([shippingFor(east, 12, "small", p), shippingFor(east, 68, "standard", p), shippingFor(east, 60, "large", p)], [12, 15, 25]);
  assert.deepEqual([shippingFor(west, 99.99, "small", p), shippingFor(west, 100, "large", p), shippingFor(east, 100, "large", p)], [6, 0, 0]);
  assert.deepEqual([shippingFor(sg, 98, "large", p), shippingFor(sg, 400, "small", p), shippingFor(world, 5000, "small", p)], [40, 0, 150]);
});

test("the size comes from the shop's own records", () => {
  assert.deepEqual(sizeOfListing({ category: "BTS PLUSHIE", scale: "17 cm" }), { bts: "BTS PLUSHIE", cm: 17 });
  assert.deepEqual(sizeOfListing({ category: "COLLECTIBLE", scale: "20 cm" }), { bts: null, cm: null });
});

test("saved prices are read back, and mistakes are explained", () => {
  const mine = { west: { small: 5.5, standard: 9, large: 14 }, east: { small: 12, standard: 20, large: 36 } };
  assert.deepEqual(checkPrices(mine), mine);
  assert.deepEqual(readPrices(JSON.stringify(mine)), mine);
  const but = (size, n) => ({ ...mine, west: { ...mine.west, [size]: n } });
  for (const bad of [null, {}, { west: mine.west }, but("small", -1), but("large", 201), but("small", "6"), but("small", NaN), but("small", 1.234), but("small", 10), but("large", 8)]) assert.equal(typeof checkPrices(bad), "string");
  for (const bad of [undefined, "", "{", "null", "5", "{}"]) assert.equal(readPrices(bad), USUAL_PRICES);
});

test("higher prices wait for the day the delivery page promised", () => {
  const set = { west: { small: 6, standard: 10, large: 20 }, east: { small: 15, standard: 30, large: 45 } };
  const before = new Date("2027-01-07T15:59:59Z"), after = new Date("2027-01-07T16:00:00Z"); // midnight in Malaysia
  assert.deepEqual(pricesOn(set, before), { west: { small: 6, standard: 10, large: 10 }, east: { small: 15, standard: 15, large: 15 } });
  assert.equal(pricesOn(set, after), set);
  assert.deepEqual(risesAfter(set, before).map((r) => [r.zone, r.size, r.price]), [["west", "large", 20], ["east", "standard", 30], ["east", "large", 45]]);
  assert.deepEqual([risesAfter(set, after), risesAfter(USUAL_PRICES, before)], [[], []]);
});
