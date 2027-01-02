// The paper tags the shop hangs on its figures: a special price, a few words, or both. Kept as the "tags" setting.

import { malaysianDay } from "./announcement.ts";
import { parsePrice } from "./pricing.ts";

export interface Tag {
  /** In ringgit. Null for a tag with words only */
  price: number | null;
  words: string;
  /** The last Malaysian day it hangs, as 2027-01-09, or "" until it is taken off */
  until: string;
}
/** By the listing's id */
export type Tags = Record<string, Tag>;

export const MAX_WORDS = 28;
/** A special price that never ends is just the price */
export const MAX_DAYS = 31;
export const USUAL_WORDS = "Special price";

const isDay = (day: unknown): day is string => typeof day === "string" && /^\d{4}-\d\d-\d\d$/.test(day) && new Date(`${day}T00:00:00Z`).toJSON()?.slice(0, 10) === day;
/** The Malaysian day that many days from now */
export const dayAhead = (now: Date, days: number) => malaysianDay(new Date(now.getTime() + days * 86_400_000));
export const ringgit = (amount: number) => `RM ${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;

/** What was saved. A tag that cannot be read is left out. */
export function readTags(saved: string | undefined): Tags {
  try {
    const all = Object.entries(JSON.parse(saved ?? "{}") as Record<string, Partial<Record<keyof Tag, unknown>> | null>);
    return Object.fromEntries(all.flatMap(([id, t]) => {
      const price = t?.price ?? null, words = t?.words, until = t?.until;
      const fine = (price === null || (typeof price === "number" && price > 0)) && typeof words === "string" && (until === "" || isDay(until)) && (price !== null || words !== "");
      return fine ? [[id, { price, words, until } as Tag]] : [];
    }));
  } catch {
    return {};
  }
}

/** Why a tag is not on show, or null when it is */
export function tagProblem(tag: Tag, usual: string, now: Date): "ended" | "not lower" | null {
  if (tag.until && malaysianDay(now) > tag.until) return "ended";
  // The shop may have lowered the usual price since
  return tag.price !== null && !(tag.price < parsePrice(usual)) ? "not lower" : null;
}

/** Hangs on each listing the tag that shoppers see now */
export function withTags<T extends { id: string; price: string }>(listings: T[], tags: Tags, now: Date): (T & { tag: Tag | null })[] {
  return listings.map((l) => {
    const tag = Object.hasOwn(tags, l.id) ? tags[l.id] : null;
    return { ...l, tag: tag && !tagProblem(tag, l.price, now) ? tag : null };
  });
}

/** What one costs now, in ringgit. Pages and payments both use this. */
export const priceNow = (listing: { price: string; tag?: Tag | null }) => listing.tag?.price ?? parsePrice(listing.price);

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkTag(form: unknown, usual: string, now: Date): Tag | string {
  const f = form as Partial<Record<keyof Tag, unknown>> | null;
  if (typeof f?.price !== "string" || typeof f.words !== "string" || typeof f.until !== "string") return "The tag could not be read. Please try again.";
  const words = f.words.replace(/\s+/g, " ").trim(), typed = f.price.replace(/^\s*RM/i, "").trim(), until = f.until;
  if (!typed && !words) return "Type a special price, a few words, or both.";
  if (words.length > MAX_WORDS) return `Please keep the words to ${MAX_WORDS} letters or fewer, so they fit on the tag.`;
  let price: number | null = null;
  if (typed) {
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(typed) || !(Number(typed) > 0)) return "Type the special price as a number, such as 78.";
    price = Number(typed);
    if (!(price < parsePrice(usual))) return `The special price needs to be lower than the usual ${usual}.`;
    if (!until) return "Choose the last day of the special price.";
  }
  if (until) {
    if (!isDay(until)) return "Choose the last day again.";
    if (until < malaysianDay(now)) return "That last day has already passed. Choose today or later.";
    if (price !== null && until > dayAhead(now, MAX_DAYS - 1)) return `A special price can run for up to ${MAX_DAYS} days. You can set it again after that.`;
  }
  return { price, words, until };
}
