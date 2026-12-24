import test from "node:test";
import assert from "node:assert/strict";
import { deliveryChange, stockTotals } from "../src/lib/shop-admin.ts";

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
