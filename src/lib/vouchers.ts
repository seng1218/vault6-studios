// What vouchers are worth and when they work. The cart and the payment both use this.

import { malaysianDay } from "./announcement.ts";
import { TIER_NAMES } from "./member-profile.ts";
import { dayText } from "./store.ts";
import { dayAhead, ringgit } from "./tags.ts";

/** What a voucher gives, and on which orders */
export interface Worth {
  /** Ringgit off. Null for free delivery */
  amount: number | null;
  /** The smallest order it works on, before delivery */
  minimum: number;
  /** Whether figures on a special price count too */
  onSpecial: boolean;
}
export interface NewVoucher extends Worth { until: string; note: string }

export const MAX_NOTE = 40;
const MOST_OFF = 500, MOST_MINIMUM = 10_000, LONGEST_DAYS = 366;

const sen = (n: number) => Math.round(n * 100);
const dayOf = (until: string) => dayText(until, { day: "numeric", month: "long" });

export const worthText = (v: Pick<Worth, "amount">) => (v.amount === null ? "Free delivery" : `${ringgit(v.amount)} off`);
export const orderText = (v: Worth) => `${v.minimum > 0 ? `orders of ${ringgit(v.minimum)} or more` : "any order"}${v.onSpecial ? "" : ", at usual prices"}`;
export const offerText = (v: Worth) => `${v.amount === null ? "free delivery on" : worthText(v)} ${v.minimum > 0 ? `an order of ${ringgit(v.minimum)} or more` : "an order"}`;
export const untilText = (until: string) => `Until ${dayOf(until)}`;

export interface Line { price: number; quantity: number; /** On a special price now */ special: boolean }

/** What a voucher takes off this order, or why it can't be used */
export function voucherUse(v: Worth, lines: Line[], shipping: number): { off: number } | { problem: string } {
  const counted = lines.filter((l) => v.onSpecial || !l.special);
  const total = counted.reduce((sum, l) => sum + sen(l.price) * l.quantity, 0);
  const without = counted.length < lines.length ? " Special prices don’t count." : "";
  if (total === 0) return { problem: "It doesn’t work on special prices." };
  if (total < sen(v.minimum)) return { problem: `Add ${ringgit((sen(v.minimum) - total) / 100)} more to use it.${without}` };
  if (v.amount !== null) return { off: Math.min(sen(v.amount), total) / 100 };
  return shipping > 0 ? { off: shipping } : { problem: "Delivery is already free, so keep it for another order." };
}

/** What a voucher took off an order. Orders only keep their three totals. */
export const takenOff = (order: { subtotal: number; shipping: number; total: number }) => Math.max(0, sen(order.subtotal) + sen(order.shipping) - sen(order.total)) / 100;

export type VoucherState = "ready" | "paying" | "used" | "ended";
/** `paying`: an order with this voucher is waiting for its payment */
export const voucherState = (v: { usedAt: Date | string | null; until: string }, paying: boolean, now: Date): VoucherState =>
  v.usedAt ? "used" : paying ? "paying" : malaysianDay(now) > v.until ? "ended" : "ready";

const amountOf = (typed: unknown) => {
  const plain = String(typed ?? "").replace(/^\s*RM/i, "").trim();
  return /^\d{1,6}(\.\d{1,2})?$/.test(plain) ? Number(plain) : NaN;
};

export interface WorthForm { free: boolean; amount: string; minimum: string; onSpecial: boolean }

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkWorth(form: unknown): Worth | string {
  const f = form as Partial<WorthForm> | null;
  const amount = f?.free ? null : amountOf(f?.amount), minimum = String(f?.minimum ?? "").trim() ? amountOf(f?.minimum) : 0;
  if (amount !== null && !(amount >= 1 && amount <= MOST_OFF)) return `Type how much it takes off, from RM 1 to RM ${MOST_OFF}.`;
  if (!(minimum <= MOST_MINIMUM)) return "Type the smallest order as a number, such as 60.";
  // So there is always something left to pay, and a voucher never buys a whole order
  if (amount !== null && minimum < amount + 1) return `The smallest order needs to be at least ${ringgit(amount + 1)}, so there’s something left to pay.`;
  return { amount, minimum, onSpecial: f?.onSpecial === true };
}

export interface VoucherForm extends WorthForm { until: string; note: string }

export function checkVoucher(form: unknown, now: Date): NewVoucher | string {
  const worth = checkWorth(form);
  if (typeof worth === "string") return worth;
  const f = form as Partial<VoucherForm>, note = String(f.note ?? "").replace(/\s+/g, " ").trim(), until = String(f.until ?? "");
  if (!/^\d{4}-\d\d-\d\d$/.test(until) || new Date(`${until}T00:00:00Z`).toJSON()?.slice(0, 10) !== until) return "Choose the last day it can be used.";
  if (until < malaysianDay(now)) return "That last day has already passed. Choose today or later.";
  if (until > dayAhead(now, LONGEST_DAYS)) return "A voucher can last for up to a year.";
  if (note.length > MAX_NOTE) return `Please keep the words to ${MAX_NOTE} letters or fewer.`;
  return { ...worth, until, note };
}

// ─── Vouchers members get by themselves, kept as the "vouchers" setting ───────

export const AUTO_KINDS = ["WELCOME", "AGENT", "OPERATIVE", "DIRECTOR"] as const;
export type AutoKind = (typeof AUTO_KINDS)[number];
export interface AutoVoucher extends Worth { on: boolean; days: number }
export type AutoVouchers = Record<AutoKind, AutoVoucher>;

/** Only suggestions: nothing is given until the shop switches it on */
export const USUAL_AUTO: AutoVouchers = {
  WELCOME: { on: false, amount: 5, minimum: 60, onSpecial: false, days: 30 },
  AGENT: { on: false, amount: 5, minimum: 60, onSpecial: false, days: 60 },
  OPERATIVE: { on: false, amount: 10, minimum: 100, onSpecial: false, days: 60 },
  DIRECTOR: { on: false, amount: 20, minimum: 150, onSpecial: false, days: 60 },
};
export const autoNote = (kind: AutoKind) => (kind === "WELCOME" ? "Welcome to Vault 6" : `You’re a ${TIER_NAMES[kind]} now`);

export type AutoForm = Record<AutoKind, WorthForm & { on: boolean; days: string }>;
export function checkAuto(form: unknown): AutoVouchers | string {
  const all = {} as AutoVouchers;
  for (const kind of AUTO_KINDS) {
    const f = (form as Partial<AutoForm> | null)?.[kind], worth = checkWorth(f), days = Number(f?.days);
    const fine = typeof worth !== "string" && Number.isInteger(days) && days >= 1 && days <= LONGEST_DAYS;
    if (!fine && f && f.on !== true) {
      all[kind] = USUAL_AUTO[kind]; // switched off, so what was left half typed does not matter
      continue;
    }
    const name = kind === "WELCOME" ? "Welcome voucher" : `${TIER_NAMES[kind]} voucher`;
    if (typeof worth === "string") return `${name}: ${worth}`;
    if (!fine) return `${name}: type how many days it lasts, from 1 to ${LONGEST_DAYS}.`;
    all[kind] = { ...worth, on: f?.on === true, days };
  }
  return all;
}

export const autoForm = (auto: AutoVouchers) => Object.fromEntries(AUTO_KINDS.map((kind) => {
  const v = auto[kind];
  return [kind, { on: v.on, free: v.amount === null, amount: v.amount === null ? "" : String(v.amount), minimum: v.minimum ? String(v.minimum) : "", onSpecial: v.onSpecial, days: String(v.days) }];
})) as AutoForm;

export function readAuto(saved: string | undefined): AutoVouchers {
  try {
    const auto = checkAuto(autoForm(JSON.parse(saved ?? "")));
    return typeof auto === "string" ? USUAL_AUTO : auto;
  } catch {
    return USUAL_AUTO;
  }
}
