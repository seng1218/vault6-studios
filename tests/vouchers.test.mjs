import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { orderEmail } from "../src/lib/order-email.ts";
import { autoForm, checkAuto, checkVoucher, offerText, orderText, readAuto, takenOff, USUAL_AUTO, voucherState, voucherUse } from "../src/lib/vouchers.ts";

const NOW = new Date("2027-01-02T10:00:00Z");
const five = { amount: 5, minimum: 60, onSpecial: false };
const form = { free: false, amount: "RM 5", minimum: "60", onSpecial: false, until: "2027-02-01", note: " Thank  you " };
const line = (price, special = false, quantity = 1) => ({ price, special, quantity });

test("a typed voucher is tidied", () => {
  assert.deepEqual(checkVoucher(form, NOW), { ...five, until: "2027-02-01", note: "Thank you" });
  assert.deepEqual(checkVoucher({ ...form, free: true, amount: "ignored", minimum: "", onSpecial: true }, NOW), { amount: null, minimum: 0, onSpecial: true, until: "2027-02-01", note: "Thank you" });
  assert.equal(checkVoucher({ ...form, until: "2027-01-02" }, NOW).until, "2027-01-02", "today still works");
});

test("a voucher that makes no sense is refused in words", () => {
  const no = (change) => assert.equal(typeof checkVoucher({ ...form, ...change }, NOW), "string", JSON.stringify(change));
  [{ amount: "" }, { amount: "0" }, { amount: "-5" }, { amount: "0.5" }, { amount: "501", minimum: "900" }, { amount: "1e2" }, { amount: "5.555" }].forEach(no);
  [{ minimum: "" }, { minimum: "5" }, { minimum: "5.99" }, { minimum: "lots" }, { free: true, minimum: "lots" }, { minimum: "99999" }].forEach(no);
  [{ until: "" }, { until: "2027-01-01" }, { until: "2027-02-30" }, { until: "2029-01-01" }, { note: "x".repeat(41) }].forEach(no);
  for (const nothing of [null, undefined, "x", 5, {}]) assert.equal(typeof checkVoucher(nothing, NOW), "string");
});

test("money comes off once the order is big enough", () => {
  assert.deepEqual(voucherUse(five, [line(68)], 10), { off: 5 });
  assert.deepEqual(voucherUse(five, [line(20, false, 3)], 10), { off: 5 });
  assert.deepEqual(voucherUse(five, [line(38)], 10), { problem: "Add RM 22 more to use it." });
  assert.deepEqual(voucherUse({ ...five, amount: 5.5 }, [line(59.99), line(0.01)], 0), { off: 5.5 });
});

test("special prices only count when the shop says so", () => {
  assert.deepEqual(voucherUse(five, [line(78, true)], 10), { problem: "It doesn’t work on special prices." });
  assert.deepEqual(voucherUse(five, [line(78, true), line(38)], 0), { problem: "Add RM 22 more to use it. Special prices don’t count." });
  assert.deepEqual(voucherUse(five, [line(78, true), line(68)], 0), { off: 5 });
  assert.deepEqual(voucherUse({ ...five, onSpecial: true }, [line(78, true)], 10), { off: 5 });
});

test("free delivery takes off the delivery, and is not wasted when there is none", () => {
  const free = { amount: null, minimum: 0, onSpecial: false };
  assert.deepEqual(voucherUse(free, [line(38)], 15), { off: 15 });
  assert.match(voucherUse(free, [line(138)], 0).problem, /already free/);
});

test("there is always something left to pay", () => {
  for (const amount of ["1", "5", "59", "500"]) {
    const v = checkVoucher({ ...form, amount, minimum: String(Number(amount) + 1) }, NOW), { off } = voucherUse(v, [line(v.minimum)], 0);
    assert.ok(v.minimum - off >= 1);
  }
});

test("a voucher is ready, being paid with, used or ended", () => {
  const v = { usedAt: null, until: "2027-01-02" };
  assert.equal(voucherState(v, false, NOW), "ready");
  assert.equal(voucherState(v, true, NOW), "paying");
  assert.equal(voucherState({ ...v, usedAt: NOW }, true, NOW), "used");
  assert.equal(voucherState(v, false, new Date("2027-01-02T15:59:00Z")), "ready", "the last day counts, Malaysian time");
  assert.equal(voucherState(v, false, new Date("2027-01-02T16:00:00Z")), "ended");
});

test("nothing is given by itself until the shop switches it on", () => {
  for (const saved of [undefined, "", "{}", "nonsense", "null", '{"WELCOME":{"on":true}}']) assert.ok(Object.values(readAuto(saved)).every((v) => !v.on), String(saved));
  const changed = { ...autoForm(USUAL_AUTO), WELCOME: { on: true, free: true, amount: "", minimum: "", onSpecial: true, days: "14" } };
  const auto = checkAuto(changed);
  assert.deepEqual(auto.WELCOME, { on: true, amount: null, minimum: 0, onSpecial: true, days: 14 });
  assert.deepEqual(readAuto(JSON.stringify(auto)), auto, "what is saved comes back the same");
  assert.match(checkAuto({ ...changed, AGENT: { ...changed.AGENT, on: true, amount: "x" } }), /^Regular voucher: /);
  assert.equal(checkAuto({ ...changed, AGENT: { ...changed.AGENT, amount: "x" } }).AGENT.on, false, "one that is off can't stop the others");
  assert.equal(typeof checkAuto({ ...changed, WELCOME: { ...changed.WELCOME, days: "0" } }), "string");
  assert.equal(typeof checkAuto(null), "string");
});

test("the words say what it is worth", () => {
  assert.equal(orderText(five), "orders of RM 60 or more, at usual prices");
  assert.equal(offerText(five), "RM 5 off an order of RM 60 or more");
  assert.equal(offerText({ amount: null, minimum: 0, onSpecial: true }), "free delivery on an order");
});

test("the shop's email shows the voucher, and only when there was one", () => {
  const order = { orderNumber: "V6-TEST", shipping: 10, total: 73, state: "PENINSULAR MALAYSIA", country: "MALAYSIA", items: [{ artifactName: "Rem", price: 68, quantity: 1, preorder: false, left: 0 }] };
  assert.match(orderEmail(order, NOW).text, /Delivery: RM 10\nVoucher: −RM 5\nTotal: RM 73/);
  assert.doesNotMatch(orderEmail({ ...order, total: 78 }, NOW).text, /Voucher/);
  assert.equal(takenOff({ subtotal: 68, shipping: 10, total: 78 }), 0);
  assert.equal(takenOff({ subtotal: 160.1, shipping: 10.2, total: 170.3 }), 0, "no stray cents");
});

test("the list of vouchers on paper matches the one the site expects", () => {
  const sql = readFileSync(new URL("../prisma/vouchers.sql", import.meta.url), "utf8"), schema = readFileSync(new URL("../prisma/schema.prisma", import.meta.url), "utf8");
  const model = schema.match(/model Voucher \{([^]*?)\n\}/)[1];
  const fields = [...model.matchAll(/^ {2}(\w+) +(?:String|Float|Boolean|DateTime)/gm)].map((m) => m[1]);
  assert.deepEqual([...sql.matchAll(/^ {4}"(\w+)"/gm)].map((m) => m[1]), fields);
  assert.doesNotMatch(sql, /^(?!-- |CREATE |    |\);)./m, "it only adds");
});
