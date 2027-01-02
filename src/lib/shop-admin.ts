// The rules behind the admin page: what an order's status means, and the totals at the top.
import { PICKUP } from "./pricing.ts";
import { SITE } from "./seo.ts";
import { ADDRESS_LINE, KEEP_DAYS } from "./store.ts";

/** How the stored statuses are shown to the shop and to members */
export const ORDER_STATUS: Record<string, string> = {
  PENDING: "Waiting for payment", PAID: "Paid", SHIPPED: "On its way", COMPLETED: "Delivered", FAILED: "Payment failed", CANCELLED: "Cancelled",
};

const PICKUP_STATUS: Record<string, string> = { SHIPPED: "Ready to collect", COMPLETED: "Collected" };
export const isPickup = (order: { state: string }) => order.state === PICKUP.label;
export const statusText = (status: string, pickup: boolean) => (pickup && PICKUP_STATUS[status]) || ORDER_STATUS[status] || status;

/** The same number however it was typed: 012-345 6789, +60 12 345 6789 or 6012 3456789 */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "").replace(/^(?:0(?=1)|(?=1\d{8,9}$))/, "60");

/** WhatsApp to a customer, already written. Null when the phone number can't be one. */
export function whatsapp(phone: string, text: string): string | null {
  const digits = phoneDigits(phone);
  return /^[1-9]\d{7,14}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}

/** Tells a buyer their order is ready */
export const readyMessage = (order: { customerName: string; orderNumber: string; phone: string }) =>
  whatsapp(order.phone, `Hi ${order.customerName}, your order ${order.orderNumber} is ready to collect from Vault 6 Studios. We’re at ${ADDRESS_LINE}. Please show your order number at the counter. We’ll keep your order for ${KEEP_DAYS} days. Opening hours and map: ${SITE}/visit`);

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

/** The number for a new listing: one after the highest ever used, such as V6-030 */
export function nextListingNumber(used: string[]): string {
  const numbers = used.map((code) => Number(/^V6-(\d{1,5})$/.exec(code)?.[1] ?? 0));
  return `V6-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}

/** The three prices the shop uses most, lowest first */
export function usualPrices(prices: string[]): string[] {
  const count = new Map<string, number>();
  for (const price of prices) count.set(price.trim(), (count.get(price.trim()) ?? 0) + 1);
  const amount = (price: string) => parseFloat(price.replace(/[^0-9.]/g, "")) || 0;
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([price]) => price).sort((a, b) => amount(a) - amount(b));
}

interface Lined { line: string; maker: string }

/** The figure lines on show, most used first. With a maker, only that maker's. */
export function linesOf(figures: Lined[], maker?: string): string[] {
  const count = new Map<string, number>();
  for (const f of figures) if (f.line && (maker === undefined || f.maker === maker)) count.set(f.line, (count.get(f.line) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([line]) => line);
}

/** What was typed, spelled like a line already on show, so shoppers don't get two buttons for one line */
export function settledLine(typed: string, known: string[]): string {
  const clean = typed.replace(/\s+/g, " ").trim();
  const plain = (line: string) => line.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return (plain(clean) && known.find((line) => plain(line) === plain(clean))) || clean;
}
