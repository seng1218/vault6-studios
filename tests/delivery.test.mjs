import test from "node:test";
import assert from "node:assert/strict";
import { checkChange, COUNTRIES, dhlPrice, findCountry, readChange, USUAL_CHANGE } from "../src/lib/dhl.ts";
import { cents, checkPrices, checkRates, parcelFor, pricesOn, readPrices, readRates, REGIONS, risesAfter, shippingFor, showCents, sizeOfListing, USUAL_PRICES, USUAL_RATES } from "../src/lib/pricing.ts";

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

test("the price goes by the parcel in Malaysia, and is one price in Singapore", () => {
  const [west, east, sg, world] = REGIONS, p = { west: { small: 6, standard: 10, large: 15 }, east: { small: 12, standard: 15, large: 25 } };
  const small = [plush(17)], standard = [figure()], large = [figure(3)];
  assert.deepEqual([shippingFor(west, 12, small, p), shippingFor(west, 68, standard, p), shippingFor(west, 60, large, p)], [6, 10, 15]);
  assert.deepEqual([shippingFor(east, 12, small, p), shippingFor(east, 68, standard, p), shippingFor(east, 60, large, p)], [12, 15, 25]);
  assert.deepEqual([shippingFor(west, 99.99, small, p), shippingFor(west, 100, large, p), shippingFor(east, 100, large, p)], [6, 0, 0]);
  assert.deepEqual([shippingFor(sg, 98, large, p), shippingFor(sg, 400, small, p)], [40, 0]);
  assert.equal(shippingFor(world, 5000, standard, p, { country: findCountry("US"), change: 0 }), 385);
  assert.throws(() => shippingFor(world, 98, small, p));
});

test("other countries pay what is on DHL's price card", () => {
  const price = (code, items, change = 0) => dhlPrice(findCountry(code), items, change);
  const one = [{ kg: 1.5, quantity: 1 }];
  assert.deepEqual(["JP", "AU", "GB", "BR", "US"].map((c) => price(c, one)), [168, 198, 256, 471, 385]);
  assert.deepEqual([2.5, 5, 10, 15, 20, 25].map((kg) => price("US", [{ kg, quantity: 1 }])), [577, 832, 927, 1262, 1666, 1842]);
  assert.equal(price("US", [{ kg: 26, quantity: 1 }]), 1842 + 385);
  assert.equal(price("SA", one), 256 + 15);
  // Two figures cost less as two parcels, and four cost less as one to the USA
  assert.deepEqual([price("JP", [{ kg: 1.5, quantity: 2 }]), price("US", [{ kg: 1.5, quantity: 4 }])], [336, 927]);
  assert.deepEqual([price("US", one, 5.9), price("US", one, -10), price("JP", one, 100 / 168)], [408, 347, 169]);
});

test("more in the cart never makes DHL cheaper", () => {
  for (const country of COUNTRIES.filter((c) => ["JP", "NZ", "SA", "BR", "CA"].includes(c.code)))
    for (const kg of [0.1, 0.8, 1.5, 6.1]) for (let n = 1, last = 0; n <= 40; n++) {
      const now = dhlPrice(country, [{ kg, quantity: n }], USUAL_CHANGE);
      assert.ok(now >= last, `${country.code} ${kg} kg × ${n}`);
      last = now;
    }
});

test("each country is listed once, and those with a price of their own are not", () => {
  assert.equal(new Set(COUNTRIES.map((c) => c.code)).size, COUNTRIES.length);
  assert.ok(COUNTRIES.length > 200 && COUNTRIES.every((c) => /^[A-Z]{2}$/.test(c.code) && c.name.length > 2 && c.zone >= 2 && c.zone <= 6));
  for (const code of ["MY", "SG", "KP", "IR", undefined, "INTERNATIONAL"]) assert.equal(findCountry(code), undefined);
});

test("the change to DHL's prices is read safely", () => {
  assert.deepEqual([checkChange(0), checkChange(-12.34), typeof checkChange(NaN), typeof checkChange(61), typeof checkChange("5")], [0, -12.3, "string", "string", "string"]);
  assert.deepEqual([readChange(undefined), readChange("{"), readChange("null"), readChange('{"change":99}'), readChange('{"change":0}')], [USUAL_CHANGE, USUAL_CHANGE, USUAL_CHANGE, USUAL_CHANGE, 0]);
});

test("the cart and the payment page add up the same amounts", () => {
  const rates = { SGD: 3.2, USD: 4 };
  assert.deepEqual([cents(98, "USD", rates), cents(98, "SGD", rates), cents(98.5, "MYR", rates)], [2450, 3063, 9850]);
  assert.deepEqual([showCents(2352, "USD"), showCents(2979, "SGD"), showCents(9800, "MYR"), showCents(9850, "MYR")], ["USD 23.52", "SGD 29.79", "RM 98", "RM 98.50"]);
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

test("exchange rates are read safely, and one typed the wrong way round is explained", () => {
  assert.deepEqual(checkRates({ SGD: 3.21, USD: 4.071234, more: 1 }), { SGD: 3.21, USD: 4.0712 });
  assert.match(checkRates({ SGD: 3.29, USD: 0.24 }), /how many ringgit one US dollar buys, such as 4\.17/);
  for (const bad of [null, {}, { SGD: 0.3, USD: 4 }, { SGD: "3.2", USD: 4 }, { SGD: NaN, USD: 4 }, { SGD: 3.2, USD: Infinity }]) assert.equal(typeof checkRates(bad), "string");
  for (const bad of [undefined, "{", "null", '{"SGD":3.2}', '{"SGD":3.2,"USD":0}']) assert.equal(readRates(bad), USUAL_RATES);
  assert.deepEqual(readRates('{"SGD":3.1,"USD":4.2}'), { SGD: 3.1, USD: 4.2 });
});
