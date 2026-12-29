// Prices, regions and delivery rules shared by the checkout page and the payment routes.
// All amounts are in MYR unless stated otherwise.

import { btsKind, heightOf, type BtsKind } from "./bts.ts";
import { dhlPrice, type Country } from "./dhl.ts";

/** How many ringgit one of each buys, kept as the "rates" setting */
export type Rates = { SGD: number; USD: number };
export type Currency = "MYR" | keyof Rates;
export const CURRENCIES: Currency[] = ["MYR", "SGD", "USD"];
export const USUAL_RATES: Rates = { SGD: 3.29, USD: 4.17 };
// Wide enough for years of change, and narrow enough to catch a rate typed the wrong way round
export const RATE_LIMITS = { SGD: [2, 5], USD: [2.5, 7] } as const;

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkRates(form: unknown): Rates | string {
  const rates = { SGD: NaN, USD: NaN };
  for (const [code, name] of [["SGD", "Singapore"], ["USD", "US"]] as const) {
    const n = (form as Partial<Rates> | null)?.[code], [least, most] = RATE_LIMITS[code];
    if (!(typeof n === "number" && n >= least && n <= most)) return `Type how many ringgit one ${name} dollar buys, such as ${USUAL_RATES[code]}. It needs to be from ${least} to ${most}.`;
    rates[code] = Math.round(n * 10_000) / 10_000;
  }
  return rates;
}

export function readRates(saved: string | undefined): Rates {
  try {
    const rates = checkRates(JSON.parse(saved ?? ""));
    return typeof rates === "string" ? USUAL_RATES : rates;
  } catch {
    return USUAL_RATES;
  }
}

/** An amount in MYR, in the smallest unit of a currency. Both the cart and the payment page add these up, so they always agree. */
export const cents = (myr: number, currency: Currency, rates: Rates) => Math.round((myr * 100) / (currency === "MYR" ? 1 : rates[currency]));
export const showCents = (amount: number, currency: Currency) =>
  currency === "MYR" ? `RM ${amount % 100 ? (amount / 100).toFixed(2) : amount / 100}` : `${currency} ${(amount / 100).toFixed(2)}`;

/** Inside Malaysia the price goes by the size of the parcel. Singapore is one price. Anywhere else it is DHL's price for that country. */
export const REGIONS = [
  { label: "PENINSULAR MALAYSIA", country: "MALAYSIA", zone: "west", fee: null, freeFrom: 100, currency: "MYR" },
  { label: "EAST MALAYSIA (SABAH/SARAWAK)", country: "MALAYSIA", zone: "east", fee: null, freeFrom: 100, currency: "MYR" },
  { label: "SINGAPORE (FLAT-RATE SECURE)", country: "SINGAPORE", zone: null, fee: 40, freeFrom: 400, currency: "SGD" },
  { label: "INTERNATIONAL", country: "INTERNATIONAL", zone: null, fee: null, freeFrom: Infinity, currency: "USD" },
] as const;

/** Not a place we send to: the buyer collects from the shop. It is saved as the order's state, like the areas above. */
export const PICKUP = { label: "STORE PICKUP", country: "MALAYSIA", zone: null, fee: 0, freeFrom: 0, currency: "MYR" } as const;

export type Region = (typeof REGIONS)[number] | typeof PICKUP;

export function findRegion(label: unknown): Region | undefined {
  return [...REGIONS, PICKUP].find((r) => r.label === label);
}

export const PARCELS = {
  small: { name: "Small parcel", upTo: 1, holds: "Keychains, small chibi figures, or a plushie up to about 20 cm" },
  standard: { name: "Standard parcel", upTo: 3, holds: "One or two boxed figures, or a plushie up to about 30 cm" },
  large: { name: "Large parcel", upTo: Infinity, holds: "Three or more boxed figures, or a bigger plushie" },
} as const;
export type Parcel = keyof typeof PARCELS;
export const PARCEL_SIZES = Object.keys(PARCELS) as Parcel[];

/** What the shop charges inside Malaysia, kept as the "delivery" setting */
export type DeliveryPrices = Record<"west" | "east", Record<Parcel, number>>;
export const USUAL_PRICES: DeliveryPrices = { west: { small: 6, standard: 10, large: 10 }, east: { small: 15, standard: 15, large: 15 } };
export const MOST_DELIVERY = 200;

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkPrices(form: unknown): DeliveryPrices | string {
  const f = form as Partial<Record<string, Partial<Record<string, unknown>>>> | null;
  const read = (zone: "west" | "east") => {
    const [small, standard, large] = PARCEL_SIZES.map((size) => f?.[zone]?.[size]);
    return { small, standard, large } as Record<Parcel, number>;
  };
  const prices = { west: read("west"), east: read("east") };
  const all = Object.values(prices).flatMap((zone) => Object.values(zone));
  if (!all.every((n) => typeof n === "number" && n >= 0 && n <= MOST_DELIVERY && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6)) return `Each delivery price needs to be a number from 0 to ${MOST_DELIVERY}.`;
  if (Object.values(prices).some((z) => z.small > z.standard || z.standard > z.large)) return "A bigger parcel can’t cost less than a smaller one.";
  return prices;
}

/** What was saved, or the usual prices when nothing was, or when it cannot be read */
export function readPrices(saved: string | undefined): DeliveryPrices {
  try {
    const prices = checkPrices(JSON.parse(saved ?? ""));
    return typeof prices === "string" ? USUAL_PRICES : prices;
  } catch {
    return USUAL_PRICES;
  }
}

// The delivery page promised that nothing would cost more before this day, so higher prices wait for it by themselves
const RISE = new Date("2027-01-08T00:00:00+08:00");
export const RISE_DAY = "8 January 2027";
const BEFORE_RISE = { west: 10, east: 15 };

/** What shoppers pay at that moment, from the prices the shop has set */
export function pricesOn(set: DeliveryPrices, now: Date): DeliveryPrices {
  if (now >= RISE) return set;
  const capped = (zone: "west" | "east") => {
    const at = (size: Parcel) => Math.min(set[zone][size], BEFORE_RISE[zone]);
    return { small: at("small"), standard: at("standard"), large: at("large") };
  };
  return { west: capped("west"), east: capped("east") };
}

/** The prices that go up on RISE_DAY */
export const risesAfter = (set: DeliveryPrices, now: Date) => {
  const today = pricesOn(set, now);
  return (["west", "east"] as const).flatMap((zone) => PARCEL_SIZES.filter((size) => today[zone][size] !== set[zone][size]).map((size) => ({ zone, size, price: set[zone][size] })));
};

/** What a courier would charge one for, in kg: they go by the room a parcel takes when that is more than it weighs */
function chargedKg({ bts, cm }: { bts: BtsKind | null; cm: number | null }): number {
  if (bts === "BTS KEYCHAIN") return 0.1;
  if (bts === "BTS CHIBI") return !cm ? 0.4 : cm <= 6 ? 0.1 : cm <= 10 ? 0.25 : cm <= 15 ? 0.6 : 1.5;
  // Plushies are about as wide as 0.8 and as deep as 0.6 of their height. Couriers divide by 5000.
  if (bts === "BTS PLUSHIE") return cm ? Math.max(0.1, (cm ** 3 * 0.48) / 5000) : 0.8;
  return 1.5; // an anime figure in her box
}

export type Sized = { bts: BtsKind | null; cm: number | null; quantity: number };

/** The parcel that everything in the cart goes into */
export function parcelFor(items: Sized[]): Parcel {
  const kg = items.reduce((sum, i) => sum + chargedKg(i) * i.quantity, 0);
  return PARCEL_SIZES.find((size) => kg <= PARCELS[size].upTo + 1e-6)!;
}

/** The same, from the shop's own records */
export const sizeOfListing = (row: { category: string; scale: string }) => {
  const bts = btsKind(row.category);
  return { bts, cm: bts && heightOf(row.scale) };
};

/** Delivery for a cart, in MYR. `abroad` is only for the INTERNATIONAL region. */
export function shippingFor(region: Region, subtotal: number, items: Sized[], prices: DeliveryPrices, abroad?: { country: Country; change: number }): number {
  if (subtotal >= region.freeFrom) return 0;
  if (region.zone) return prices[region.zone][parcelFor(items)];
  if (region.fee !== null) return region.fee;
  if (!abroad) throw new Error("No country to deliver to");
  return dhlPrice(abroad.country, items.map((i) => ({ kg: chargedKg(i), quantity: i.quantity })), abroad.change);
}

/** Reads the number out of a stored price such as "RM 98". NaN when there is none. */
export function parsePrice(price: string): number {
  return parseFloat(price.replace(/[^0-9.]/g, ""));
}
