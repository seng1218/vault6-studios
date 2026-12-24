// Prices, regions and shipping rules shared by the checkout page and the payment routes.
// All amounts are in MYR unless stated otherwise.

export const MYR_TO_SGD = 0.304;

export const REGIONS = [
  { label: "PENINSULAR MALAYSIA", country: "MALAYSIA", fee: 10, freeFrom: 100 },
  { label: "EAST MALAYSIA (SABAH/SARAWAK)", country: "MALAYSIA", fee: 15, freeFrom: 100 },
  { label: "SINGAPORE (FLAT-RATE SECURE)", country: "SINGAPORE", fee: 40, freeFrom: 400 },
  { label: "INTERNATIONAL", country: "INTERNATIONAL", fee: 150, freeFrom: Infinity },
] as const;

export type Region = (typeof REGIONS)[number];

export function findRegion(label: unknown): Region | undefined {
  return REGIONS.find((r) => r.label === label);
}

export function shippingFor(region: Region, subtotal: number): number {
  return subtotal >= region.freeFrom ? 0 : region.fee;
}

/** Reads the number out of a stored price such as "RM 98". NaN when there is none. */
export function parsePrice(price: string): number {
  return parseFloat(price.replace(/[^0-9.]/g, ""));
}
