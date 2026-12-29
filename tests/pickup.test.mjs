import test from "node:test";
import assert from "node:assert/strict";
import { orderEmail } from "../src/lib/order-email.ts";
import { findRegion, PICKUP, REGIONS, shippingFor } from "../src/lib/pricing.ts";
import { isPickup, readyMessage, statusText } from "../src/lib/shop-admin.ts";
import { ADDRESS_LINE } from "../src/lib/store.ts";

const prices = { west: { small: 6, standard: 10, large: 20 }, east: { small: 15, standard: 30, large: 45 } };
const item = (over = {}) => ({ artifactName: "2B", price: 15, quantity: 1, preorder: false, left: 0, ...over });
const mail = (...items) => orderEmail({ orderNumber: "V6-TEST1234", shipping: 0, total: 15, state: PICKUP.label, country: "MALAYSIA", items }, new Date("2026-12-25T17:00:00Z"));

test("collecting is always free, paid in ringgit, and not a delivery area", () => {
  assert.equal(findRegion("STORE PICKUP"), PICKUP);
  for (const subtotal of [1, 99, 5000]) assert.equal(shippingFor(PICKUP, subtotal, [{ bts: null, cm: null, quantity: 9 }], prices), 0);
  assert.deepEqual([PICKUP.currency, PICKUP.country], ["MYR", "MALAYSIA"]);
  assert.ok(!REGIONS.includes(PICKUP));
});

test("the shop's email says to get it ready, not to post it", () => {
  const { text, html } = mail(item());
  assert.match(text, /The buyer will collect from your shop\. Get her ready by Saturday,? 2 January\./);
  assert.match(text, /press “Ready to collect” and message the buyer\. Keep it for 14 days\./);
  assert.match(text, /Pickup: Free/);
  assert.match(text, /Collecting from your shop\n/);
  for (const said of [text, html]) assert.doesNotMatch(said, /\bpost\b|Going to|STORE PICKUP|address/i);
  const later = mail(item({ preorder: true })).text;
  assert.match(later, /collect from your shop\. There’s a pre-order here\. Message the buyer the date you expect to have it in your shop\./);
  assert.doesNotMatch(later, /Get her ready/);
});

test("statuses speak of collecting only for orders that are collected", () => {
  assert.deepEqual(["PAID", "SHIPPED", "COMPLETED"].map((s) => statusText(s, true)), ["Paid", "Ready to collect", "Collected"]);
  assert.deepEqual(["SHIPPED", "COMPLETED", "ODD"].map((s) => statusText(s, false)), ["On its way", "Delivered", "ODD"]);
  assert.ok(isPickup({ state: "STORE PICKUP" }) && !isPickup({ state: REGIONS[0].label }));
});

test("the ready message reaches the number however it was typed", () => {
  const to = (phone) => readyMessage({ customerName: "Aisyah & Co", orderNumber: "V6-TEST1234", phone })?.match(/wa\.me\/(\d+)/)[1];
  for (const phone of ["012-345 6789", "+60 12 345 6789", "60123456789", "0060123456789", "123456789"]) assert.equal(to(phone), "60123456789", phone);
  assert.equal(to("011-1234 5678"), "601112345678");
  assert.equal(to("+65 9123 4567"), "6591234567");
  for (const phone of ["", "abc", "123", "03-8912 3456"]) assert.equal(readyMessage({ customerName: "A", orderNumber: "V6-1", phone }), null, phone);
  const text = new URL(readyMessage({ customerName: "Aisyah & Co", orderNumber: "V6-TEST1234", phone: "0123456789" })).searchParams.get("text");
  assert.ok(text.startsWith("Hi Aisyah & Co, your order V6-TEST1234 is ready to collect") && text.includes(ADDRESS_LINE));
});
