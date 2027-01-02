/**
 * Turns a shop listing into what the pages show.
 *
 * The database stays the source of truth. SHELF only adds what a listing cannot
 * hold: a flat picture of the box, a line about the character, and tidier wording.
 * A tidied word is used only while the listing still says exactly what it
 * corrects, so anything changed in the admin page wins.
 */

import { splitPhotos, type Box } from "./box.ts";
import { chatLink } from "./store.ts";
import { btsKind, heightOf, type BtsKind } from "./bts.ts";
import { splitNote } from "./note.ts";
import { priceNow, ringgit, USUAL_WORDS, type Tag } from "./tags.ts";

type Tidied = [listed: string, shown: string];

interface ShelfEntry {
  /** Width and height of public/boxes/<item number>.webp */
  box?: [number, number];
  note: string;
  /** Said once she has sold */
  soldNote?: string;
  name?: Tidied;
  version?: string;
  series?: Tidied;
  maker?: Tidied;
  line?: string;
}

export interface Listing {
  id: string;
  deploymentId: string;
  name: string;
  /** The member, for BTS merchandise */
  series: string;
  category: string;
  price: string;
  status: string;
  scale: string;
  material: string;
  highlights: string;
  imageUrls: string;
  condition: string;
  manufacturer: string;
  figureLine: string;
  inventory: number;
  /** The tag that hangs on it now */
  tag?: Tag | null;
}

export interface Figure {
  id: string;
  code: string;
  name: string;
  version: string;
  series: string;
  line: string;
  /** What a shopper pays now */
  price: string;
  /** The paper tag on the shelf. "was" is the usual price, or "" when the tag has words only. */
  tag: { words: string; was: string; until: string } | null;
  sold: boolean;
  preorder: boolean;
  /** How many one shopper can take home */
  stock: number;
  note: string;
  box: Box | null;
  photos: string[];
  maker: string;
  material: string;
  scale: string;
  condition: string;
  highlights: string[];
  /** Null for an anime figure. BTS merchandise is shown on its own page only. */
  bts: BtsKind | null;
  /** The toy cut out of its photo, and how tall it is */
  cut: Box | null;
  cm: number | null;
}

const BB = "BiCute Bunnies", BP = "BiCute Pure", BD = "BiCute Dark", NS = "Noodle Stopper", RT = "Relax time", GG = "Glitter & Glamours";
const NIKKE: Tidied = ["GODDESS OF VICTORY: NIKKE", "Nikke"];
const RAILGUN: Tidied = ["A CERTAIN SCIENTIFIC RAILGUN T", "A Certain Scientific Railgun T"];
const REZERO: Tidied = ["RE:ZERO", "Re:Zero"];
const DATE: Tidied = ["DATE A LIVE", "Date A Live"];

// The notes are the shop's voice: rewrite them freely.
const SHELF: Record<string, ShelfEntry> = {
  "V6-030": { box: [500, 1068], note: "Someone told her it was a costume party.", version: "Easter bunny", line: BB },
  "V6-029": { box: [557, 706], note: "Would rather be in the medicine room than at this party.", series: ["ORIGINS", "The Apothecary Diaries"], maker: ["FuRyu", "Banpresto"] },
  "V6-028": { box: [486, 643], note: "Louder than your alarm clock. Much better company.", name: ["Oozora Subaru (relaxtime)", "Oozora Subaru"], series: ["ORIGINS", "Hololive"], line: RT },
  "V6-027": { box: [446, 584], note: "The moustache stays on.", name: ["SHIROGANE NOEL （relaxtime)", "Shirogane Noel"], series: ["HOLOLIVE IF", "Hololive"], line: RT },
  "V6-026": { box: [321, 423], note: "Off duty, technically.", name: ["Albedo (relaxtime)", "Albedo"], version: "relax time", line: RT },
  "V6-025": { box: [436, 633], note: "She already knows how you take your tea.", series: REZERO, version: "winter maid" },
  "V6-024": { box: [399, 819], note: "The calm one. Of course the wings suit her.", name: ["Rem (bicute pure)", "Rem"], series: REZERO, version: "little wings", line: BP },
  "V6-023": { box: [560, 351], note: "They’d rather not share a shelf. Too bad.", name: ["Mikoto Misaka & Shokuhou Misaki (combo)", "Mikoto and Misaki"], series: RAILGUN, version: "set of two" },
  "V6-022": { box: [543, 687], note: "You agreed to this already. You just don’t remember.", series: RAILGUN },
  "V6-021": { box: [515, 659], note: "Don’t leave her alone with a vending machine.", series: RAILGUN },
  "V6-020": { box: [384, 696], note: "She said something in Russian. It was probably nice.", name: ["Alisa Mikhailovna Kujou (Alya)", "Alya"], series: ["ALYA SOMETIMES HIDES HER FEELINGS IN RUSSIAN", "Alya Sometimes Hides Her Feelings in Russian"], line: GG },
  "V6-019": { note: "", soldNote: "Gone home with someone who keeps matcha soda in the fridge.", series: ["THE QUINTESSENTIAL QUINTUPLETS", "The Quintessential Quintuplets"], line: BD },
  "V6-018": { box: [334, 514], note: "The train leaves on time. So does she.", series: NIKKE, line: NS },
  "V6-017": { note: "", soldNote: "Reassigned. We kept her light on.", series: ["NIER: AUTOMATA VER1.1A", "Nier: Automata"], line: NS },
  "V6-016": { box: [533, 704], note: "That wink has got people into trouble.", series: ["HOLOLIVE PRODUCTION", "Hololive"], line: RT },
  "V6-015": { box: [494, 752], note: "Bored of everyone at this table except you.", series: NIKKE, line: NS },
  "V6-014": { box: [499, 1065], note: "Her sword is within reach, even dressed like this.", series: ["THE RISING OF THE SHIELD HERO SEASON 3", "The Rising of the Shield Hero"], line: BB },
  "V6-013": { box: [488, 1027], note: "She is not impressed yet. Keep trying.", line: BB },
  "V6-012": { box: [560, 1171], note: "Three steps ahead of you and smiling about it.", series: ["TO LOVE-RU DARKNESS", "To Love Ru Darkness"], line: BB },
  "V6-011": { box: [217, 336], note: "Low voice, high heels, one encore.", series: ["VOCALOID CV03", "Vocaloid"], line: BB },
  "V6-010": { box: [560, 734], note: "Kind smile. Long memory.", name: ["Dorothy Nostalgia", "Dorothy"], series: NIKKE, version: "nostalgia", line: NS },
  "V6-009": { note: "", name: ["Kobeni Higashiyama (SPECIAL LIGHT BLUE VER)", "Kobeni"], version: "light blue", line: BB },
  "V6-008": { box: [469, 1009], note: "She laughs first and explains the joke later.", name: ["Marin Kitagawa", "Marin"], series: ["MY DRESS-UP DARLING", "My Dress-Up Darling"], line: BP },
  "V6-007": { box: [534, 1269], note: "Runs the whole tomb and would like you to notice.", version: "black", line: BB },
  "V6-006": { box: [324, 668], note: "Fast with a sword. Faster with a sandwich.", line: BP },
  "V6-005": { box: [396, 838], note: "Not a villain. Not exactly not one, either.", name: ["Kurumi Tokisaki (bicute dark)", "Kurumi Tokisaki"], series: DATE, version: "dark", line: BD },
  "V6-004": { box: [560, 1004], note: "Her left eye is telling the time.", name: ["Kurumi Tokisaki (Banpresto Ver.)", "Kurumi Tokisaki"], series: DATE, version: "black and gold", line: GG },
  "V6-003": { box: [560, 1258], note: "On her third job today and still smiling.", name: ["Super Sonico - Waiters (Blue Ver.)", "Super Sonico"], version: "waitress", line: BB },
  "V6-002": { box: [308, 672], note: "Longer ears. Same good manners.", name: ["Rem (bicute bunnies)", "Rem"], series: REZERO, version: "two-tone", line: BB },
  "V6-001": { box: [285, 638], note: "She has all the time in the world. Some of it was yours.", name: ["Kurumi Tokisaki (bicute bunnies)", "Kurumi Tokisaki"], series: DATE, version: "red", line: BB },
};

/** Listing numbers that have a line and a box picture here, so a new figure never takes one over */
export const SHELF_CODES = Object.keys(SHELF);

const SOLD_NOTE = "She’s gone home with someone. We kept her light on.", BTS_SOLD_NOTE = "Found a home.";
/** Pre-orders are not limited by the stock on hand. Matches the limit in lib/orders.ts. */
const MAX_QUANTITY = 20;

function plainCase(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean !== clean.toUpperCase()) return clean;
  // Names with a number in them, such as 2B, are kept as they are
  return clean.replace(/[^\s:(-]+/g, (word) => (/\d/.test(word) ? word : word[0] + word.slice(1).toLowerCase()));
}

function tidy(listed: string, fix?: Tidied): string {
  return fix && fix[0] === listed.trim() ? fix[1] : plainCase(listed);
}

export function toFigure(row: Listing): Figure {
  const extra: Partial<ShelfEntry> = SHELF[row.deploymentId] ?? {};
  const preorder = row.status === "PRE-ORDER";
  const sold = row.status === "SOLD OUT" || (!preorder && row.inventory <= 0);
  const { photos, box } = splitPhotos(row.imageUrls);
  const bts = btsKind(row.category);
  const tag = sold ? null : row.tag ?? null, special = tag !== null && tag.price !== null;
  const renamed = Boolean(extra.name && extra.name[0] !== row.name.trim());
  return {
    id: row.id,
    code: row.deploymentId,
    name: tidy(row.name, extra.name),
    version: renamed ? "" : extra.version ?? "",
    series: tidy(row.series, extra.series),
    line: row.figureLine.trim() || extra.line || "",
    price: special ? ringgit(priceNow(row)) : row.price,
    tag: tag && { words: tag.words || USUAL_WORDS, was: special ? row.price : "", until: tag.until },
    sold,
    preorder,
    stock: sold ? 0 : Math.min(preorder ? MAX_QUANTITY : row.inventory, MAX_QUANTITY),
    note: sold ? extra.soldNote ?? (bts ? BTS_SOLD_NOTE : SOLD_NOTE) : splitNote(row.highlights).note ?? extra.note ?? "",
    box: bts ? null : box && !box.cut ? box : (extra.box ? { src: `/boxes/${row.deploymentId}.webp`, w: extra.box[0], h: extra.box[1] } : null),
    photos,
    maker: tidy(row.manufacturer, extra.maker),
    material: row.material,
    scale: row.scale,
    condition: row.condition,
    highlights: row.highlights.split("\n").map((h) => h.trim()).filter((h) => h && !/^\[.*\]$/.test(h)),
    bts,
    cut: bts && box?.cut ? box : null,
    cm: bts && heightOf(row.scale),
  };
}

/** Where shoppers see it */
export const pageOf = (f: Pick<Figure, "id" | "bts">) => `/${f.bts ? "bts" : "collection"}/${f.id}`;

/** The line under her name while she is for sale, also when she has sold */
export const saleNote = (row: Listing) => toFigure({ ...row, status: "AVAILABLE", inventory: 1 }).note;

/** Height in pixels on a shelf. Taller, narrower boxes stand taller, as they really do. */
export function shelfHeight(box: { w: number; h: number }): number {
  const ratio = box.w / box.h;
  if (ratio < 0.5) return 292;
  if (ratio < 0.56) return 280;
  if (ratio < 0.68) return 258;
  if (ratio < 0.74) return 240;
  return ratio < 1 ? 226 : 136;
}

// Tall boxes sit at odd places, in the back row
const CLAW = ["V6-025", "V6-015", "V6-028", "V6-008", "V6-029", "V6-013", "V6-016", "V6-027"];

/** Up to eight figures in stock for the claw machine. When one sells, another takes her place. */
export function clawLineup(figures: Figure[]): Figure[] {
  const ready = figures.filter((f) => !f.bts && f.box && f.box.w < f.box.h && !f.sold && !f.preorder && f.stock > 0);
  const spare = ready.filter((f) => !CLAW.includes(f.code));
  return CLAW.map((code) => ready.find((f) => f.code === code) ?? spare.shift()).filter((f): f is Figure => Boolean(f));
}

/** Every ready-stock figure available for the gashapon. Never includes sold-out or pre-order items. */
export function gashaponLineup(figures: Figure[]): Figure[] {
  const ready = figures.filter((f) => !f.bts && !f.sold && !f.preorder && f.stock > 0);
  const pictured = ready.filter((f) => Boolean(f.box || f.photos.length > 0));
  return pictured.length > 0 ? pictured : ready;
}

/** Everything with a photo stands in the shop as well, until it sells */
export const inStore = (f: Figure) => !f.sold && !f.preorder && f.photos.length > 0;

/** Up to four figures still here who are most like one who has gone */
export function similarTo(gone: Figure, figures: Figure[]): Figure[] {
  const like = (f: Figure) => (f.series === gone.series ? 4 : 0) + (gone.line && f.line === gone.line ? 2 : 0) + (f.maker === gone.maker ? 1 : 0);
  return figures.filter((f) => !f.bts && !f.sold && f.id !== gone.id).sort((a, b) => like(b) - like(a)).slice(0, 4);
}

export interface Filters {
  q: string;
  series: string;
  line: string;
  sort: "new" | "low" | "high";
}

const amount = (f: Figure) => parseFloat(f.price.replace(/[^0-9.]/g, "")) || 0;

export function searchFigures(figures: Figure[], { q, series, line, sort }: Filters): Figure[] {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = figures.filter((f) => {
    const about = `${f.name} ${f.version} ${f.series} ${f.line} ${f.maker} ${f.code}`.toLowerCase();
    return (!series || f.series === series) && (!line || f.line === line) && words.every((w) => about.includes(w));
  });
  if (sort === "low") found.sort((a, b) => amount(a) - amount(b));
  if (sort === "high") found.sort((a, b) => amount(b) - amount(a));
  // Those who have gone home stand after the ones still here
  return found.sort((a, b) => Number(a.sold) - Number(b.sold));
}

export function conditionText(condition: string): string {
  if (condition === "MISB") return "Factory sealed";
  if (condition === "BIB") return "Opened, back in box";
  return condition;
}

/** Opens WhatsApp with the question already written. */
export function askLink(name?: string): string {
  const text = name ? `Hi Vault 6, can you find ${name} for me?` : "Hi Vault 6, I’m looking for a figure: ";
  return chatLink(text);
}
