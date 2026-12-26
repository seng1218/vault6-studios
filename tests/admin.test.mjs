import test from "node:test";
import assert from "node:assert/strict";
import { deliveryChange, linesOf, nextListingNumber, settledLine, stockTotals, usualPrices } from "../src/lib/shop-admin.ts";

test("sending an order keeps a tidy tracking number", () => {
  assert.deepEqual(deliveryChange("SHIPPED", " jnt 123 456 "), { status: "SHIPPED", trackingNumber: "JNT123456" });
  assert.deepEqual(deliveryChange("SHIPPED", ""), { status: "SHIPPED", trackingNumber: null });
  assert.deepEqual(deliveryChange("COMPLETED", "A1"), { status: "COMPLETED", trackingNumber: "A1" });
});

test("an order that was not sent after all loses its tracking number", () => {
  assert.deepEqual(deliveryChange("PAID", "A1"), { status: "PAID", trackingNumber: null });
});

test("refuses other statuses and odd tracking numbers", () => {
  for (const bad of ["PENDING", "FAILED", "", undefined, { not: "PAID" }]) assert.equal(deliveryChange(bad, "A1"), null);
  assert.equal(deliveryChange("SHIPPED", "<script>"), null);
  assert.equal(deliveryChange("SHIPPED", "A".repeat(41)), null);
});

test("stock totals leave out what is sold", () => {
  const f = (status, inventory, price = "RM 98") => ({ status, inventory, price });
  assert.deepEqual(stockTotals([f("AVAILABLE", 2), f("LIMITED", 1, "RM 1,000"), f("SOLD OUT", 1), f("AVAILABLE", 0)]), { listings: 2, units: 3, value: 1196 });
  assert.deepEqual(stockTotals([]), { listings: 0, units: 0, value: 0 });
});

test("a new listing gets the number after the highest ever used", () => {
  assert.equal(nextListingNumber(["V6-009", "V6-029", "V6-028", "V6-SPECIAL", ""]), "V6-030");
  assert.equal(nextListingNumber(["V6-999"]), "V6-1000");
  assert.equal(nextListingNumber([]), "V6-001");
});

test("offers the prices used most, lowest first", () => {
  assert.deepEqual(usualPrices(["RM 98", "RM 98", "RM 68", "RM 68", "RM 128", "RM 128", "RM 58"]), ["RM 68", "RM 98", "RM 128"]);
  assert.deepEqual(usualPrices([]), []);
});

test("offers the figure lines of the chosen maker, most used first", () => {
  const f = (maker, line) => ({ maker, line });
  const figures = [f("FuRyu", "BiCute Pure"), f("FuRyu", "BiCute Bunnies"), f("FuRyu", "BiCute Bunnies"), f("Banpresto", "Relax time"), f("SEGA", "")];
  assert.deepEqual(linesOf(figures, "FuRyu"), ["BiCute Bunnies", "BiCute Pure"]);
  assert.deepEqual(linesOf(figures, "SEGA"), []);
  assert.deepEqual(linesOf(figures), ["BiCute Bunnies", "BiCute Pure", "Relax time"]);
});

test("one figure line never becomes two buttons", () => {
  assert.equal(settledLine(" RELAXTIME ", ["Relax time"]), "Relax time");
  assert.equal(settledLine("glitter and  glamours", ["Relax time"]), "glitter and glamours");
  assert.equal(settledLine("  ", ["Relax time"]), "");
  assert.equal(settledLine("★", ["♥"]), "★");
});
