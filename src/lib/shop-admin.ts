// The rules behind the admin page: what an order's status means, and the totals at the top.

/** How the stored statuses are shown to the shop and to members */
export const ORDER_STATUS: Record<string, string> = {
  PENDING: "Waiting for payment", PAID: "Paid", SHIPPED: "On its way", COMPLETED: "Delivered", FAILED: "Payment failed", CANCELLED: "Cancelled",
};

/** The statuses of an order the shop has the money for */
export const PAID_STATUSES = ["PAID", "SHIPPED", "COMPLETED"];

export type Delivery = { status: string; trackingNumber: string | null };

/** What to store when the shop updates a paid order's delivery. Null when the request makes no sense. */
export function deliveryChange(status: unknown, trackingNumber: unknown): Delivery | null {
  if (typeof status !== "string" || !PAID_STATUSES.includes(status)) return null;
  if (status === "PAID") return { status, trackingNumber: null }; // not sent after all
  const number = typeof trackingNumber === "string" ? trackingNumber.replace(/\s+/g, "").toUpperCase() : "";
  if (!/^[A-Z0-9-]{0,40}$/.test(number)) return null;
  return { status, trackingNumber: number || null };
}

interface Stocked { price: string; status: string; inventory: number }

/** Figures that can still be sold, and what they would bring in */
export function stockTotals(figures: Stocked[]) {
  const left = figures.filter((f) => f.status !== "SOLD OUT" && f.inventory > 0);
  return {
    listings: left.length,
    units: left.reduce((sum, f) => sum + f.inventory, 0),
    value: left.reduce((sum, f) => sum + f.inventory * (parseFloat(f.price.replace(/[^0-9.]/g, "")) || 0), 0),
  };
}
