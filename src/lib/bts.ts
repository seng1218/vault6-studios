// BTS merchandise has its own page and its own words. A listing belongs there when its type is one of these.

export const BTS_KINDS = {
  "BTS PLUSHIE": { one: "Plushie", many: "Plushies", slug: "plushies", material: "Plush" },
  "BTS CHIBI": { one: "Chibi figure", many: "Chibi figures", slug: "chibi-figures", material: "PVC" },
  "BTS KEYCHAIN": { one: "Keychain", many: "Keychains", slug: "keychains", material: "" },
} as const;
export type BtsKind = keyof typeof BTS_KINDS;

/** "RM" alone would read as a price */
export const MEMBERS = ["RM (Namjoon)", "Jin", "Suga", "J-Hope", "Jimin", "V", "Jung Kook"];
export const EVERYONE = "All seven";

export const BTS_CONDITIONS = ["New, sealed box", "New with tag", "New, box opened", "New, no box or tag", "Preloved, like new", "Preloved, good"];

/** Null for an anime figure */
export function btsKind(category: string): BtsKind | null {
  return Object.hasOwn(BTS_KINDS, category) ? (category as BtsKind) : null;
}

/** The height from a listing's size, such as "20 cm" or "8.5 cm" */
export function heightOf(size: string): number | null {
  const cm = Number(/^\s*(\d{1,3}(?:\.\d)?)\s*cm\s*$/i.exec(size)?.[1]);
  return cm > 0 ? cm : null;
}

/** Something with all seven of them is found under each name */
export const isOf = (member: string, wanted: string) => !wanted || member === wanted || member === EVERYONE;
