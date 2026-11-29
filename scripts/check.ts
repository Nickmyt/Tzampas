// Self-check for the money and order-status logic. Run: bunx tsx scripts/check.ts
import assert from "node:assert/strict";
import { cartTotals } from "@/lib/cart";
import { computeOrderStatus } from "@/lib/orders";

const line = (price: string, quantity: number, shippingCost: string) => ({
  quantity,
  listing: { price, shippingCost },
});

// Shipping is charged once per line, not per unit.
assert.deepEqual(cartTotals([line("10.50", 2, "3.90"), line("5.00", 1, "0")]), {
  subtotal: 26,
  shipping: 3.9,
  total: 29.9,
});
assert.deepEqual(cartTotals([]), { subtotal: 0, shipping: 0, total: 0 });

const t0 = new Date("2026-01-01T00:00:00Z");
const at = (min: number) => t0.getTime() + min * 60_000;
assert.equal(computeOrderStatus(t0, at(1.9)), "CONFIRMED");
assert.equal(computeOrderStatus(t0, at(2)), "SHIPPED");
assert.equal(computeOrderStatus(t0.toISOString(), at(5)), "DELIVERED");

console.log("check ok");
process.exit(0);
