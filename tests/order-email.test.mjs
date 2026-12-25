import test from "node:test";
import assert from "node:assert/strict";
import { orderEmail } from "../src/lib/order-email.ts";

const item = (over = {}) => ({ artifactName: "2B Noodle Stopper", price: 68, quantity: 1, preorder: false, ...over });
const order = (over = {}) => ({ orderNumber: "V6-TEST1234", shipping: 10, total: 78, state: "PENINSULAR MALAYSIA", items: [item()], ...over });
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

test("never carries the buyer's details, and names cannot add markup or headers", () => {
  const { subject, text, html } = orderEmail({ ...order({ items: [item({ artifactName: "<b>Rem</b>\r\nBcc: x@example.com" })] }), customerName: "Aisyah", address: "1 Jalan Test", phone: "0123456789", customerEmail: "a@example.com" }, paidAt);
  assert.doesNotMatch(subject, /[\r\n]/);
  assert.doesNotMatch(html, /<b>/);
  for (const secret of ["Aisyah", "Jalan Test", "0123456789", "a@example.com"]) assert.ok(!(subject + text + html).includes(secret), secret);
});
