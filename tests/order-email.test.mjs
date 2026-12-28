import test from "node:test";
import assert from "node:assert/strict";
import { orderEmail } from "../src/lib/order-email.ts";

const item = (over = {}) => ({ artifactName: "2B Noodle Stopper", price: 68, quantity: 1, preorder: false, left: 0, ...over });
const order = (over = {}) => ({ orderNumber: "V6-TEST1234", shipping: 10, total: 78, state: "PENINSULAR MALAYSIA", country: "MALAYSIA", items: [item()], ...over });
const paidAt = new Date("2026-12-25T17:00:00Z"); // already the 26th in Malaysia

test("says what sold, for how much and when to post it", () => {
  const { subject, text } = orderEmail(order(), paidAt);
  assert.equal(subject, "Paid: 2B Noodle Stopper, RM 78 (V6-TEST1234)");
  assert.match(text, /Post her by Saturday,? 2 January\./);
  assert.match(text, /2B Noodle Stopper: RM 68\nDelivery: RM 10\nTotal: RM 78/);
  assert.match(text, /Going to: Peninsular Malaysia\n/);
  assert.doesNotMatch(text, /pre-order/);
});

test("counts several figures and points out pre-orders", () => {
  const mixed = orderEmail(order({ items: [item({ quantity: 2 }), item({ artifactName: "Rem", price: 98.5, preorder: true })], shipping: 0, total: 234.5 }), paidAt);
  assert.equal(mixed.subject, "Paid: 2B Noodle Stopper + 1 more, RM 234.50 (V6-TEST1234)");
  assert.match(mixed.text, /Post the in-stock figures by/);
  assert.match(mixed.text, /Noodle Stopper × 2: RM 136\nRem \(pre-order\): RM 98\.50\nDelivery: Free/);
  const only = orderEmail(order({ items: [item({ preorder: true })] }), paidAt).text;
  assert.doesNotMatch(only, /Post (her|them|the)/);
  assert.match(only, /Message the buyer the date/);
});

test("reminds the shop to update Shopee", () => {
  const says = (...items) => orderEmail(order({ items }), paidAt).text.split("\n")[0];
  assert.match(says(item()), /If she’s on Shopee too, take her down there now\./);
  assert.match(says(item({ left: 2 })), /If she’s on Shopee too, change her stock there to 2 now\./);
  assert.match(says(item(), item({ artifactName: "Rem" })), /If any of these are on Shopee too, update their stock there now\./);
  assert.match(says(item(), item({ artifactName: "Rem", preorder: true })), /If 2B Noodle Stopper is on Shopee too, take her down there now\./);
  assert.doesNotMatch(says(item({ preorder: true })), /Shopee/);
});

test("never carries the buyer's details, and names cannot add markup or headers", () => {
  const { subject, text, html } = orderEmail({ ...order({ items: [item({ artifactName: "<b>Rem</b>\r\nBcc: x@example.com" })] }), customerName: "Aisyah", address: "1 Jalan Test", phone: "0123456789", customerEmail: "a@example.com" }, paidAt);
  assert.doesNotMatch(subject, /[\r\n]/);
  assert.doesNotMatch(html, /<b>/);
  for (const secret of ["Aisyah", "Jalan Test", "0123456789", "a@example.com"]) assert.ok(!(subject + text + html).includes(secret), secret);
});

test("says where an overseas parcel goes and what was paid for DHL", () => {
  const abroad = (...items) => orderEmail(order({ state: "INTERNATIONAL", country: "Japan", shipping: 178, total: 246, items }), paidAt).text;
  assert.match(abroad(item()), /Send it by DHL Express Easy to Japan\. The buyer paid RM 178 for that\.\n/);
  assert.match(abroad(item()), /Going to: Japan\n/);
  assert.match(abroad(item({ quantity: 2 })), /as one box and as separate boxes/);
  assert.doesNotMatch(orderEmail(order(), paidAt).text, /DHL/);
});
