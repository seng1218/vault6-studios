import type { Box } from "./box.ts";
import { pageOf, type Figure } from "./figures.ts";

// The lines that take turns under the machine on the home page, kept as the "bts-sign" setting,
// which held a single line about the BTS page at first.

export interface HomeLine {
  /** In handwriting. [name], [price] and [short line] are filled in from the item it is about. */
  text: string;
  /** Said beside it on wider screens, or "" for nothing */
  more: string;
  /** The words to press */
  button: string;
  /** One of NEWEST, which finds the item by itself, or a page of this shop, such as /bts */
  about: string;
  /** "" for the item it is about, "none" for no picture, or an item's id */
  picture: string;
}
export interface HomeLines { lines: HomeLine[]; hidden: boolean }

export const NEWEST = { "newest-figure": "My newest figure", "newest-bts": "My newest BTS item", newest: "My newest item of any kind" };
export const LINE_MAX = { text: 60, more: 80, button: 20 };
export const MOST_LINES = 5;

const BTS_LINE: HomeLine = { text: "There’s a BTS corner now.", more: "Plushies, chibi figures and keychains", button: "Have a look", about: "/bts", picture: "" };
export const NEW_LINE: HomeLine = { text: "[name] just moved in.", more: "[short line]", button: "Have a look", about: "newest-figure", picture: "" };
export const USUAL: HomeLines = { lines: [NEW_LINE, BTS_LINE], hidden: false };

const PAGE = /^\/(?!\/)[a-z0-9/-]*$/i;
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

function checkLine(form: unknown): HomeLine | string {
  const f = form as Partial<Record<keyof HomeLine, unknown>> | null;
  if (typeof f?.text !== "string" || typeof f.more !== "string" || typeof f.button !== "string" || typeof f.about !== "string" || typeof f.picture !== "string") return "The lines could not be read. Please try again.";
  const text = tidy(f.text), more = tidy(f.more), button = tidy(f.button);
  if (!text || !button) return "Every line needs its main words and its words to press.";
  if (text.length > LINE_MAX.text || more.length > LINE_MAX.more || button.length > LINE_MAX.button) return "Please make the words a little shorter.";
  if (!Object.hasOwn(NEWEST, f.about) && !PAGE.test(f.about)) return "Choose what each line is about.";
  return { text, more, button, about: f.about, picture: /^[\w-]{1,64}$/.test(f.picture) ? f.picture : "" };
}

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkLines(form: unknown): HomeLines | string {
  const f = form as Partial<Record<keyof HomeLines, unknown>> | null;
  if (!Array.isArray(f?.lines) || !f.lines.length || f.lines.length > MOST_LINES || typeof f.hidden !== "boolean") return "The lines could not be read. Please try again.";
  const lines: HomeLine[] = [];
  for (const one of f.lines) {
    const line = checkLine(one);
    if (typeof line === "string") return line;
    lines.push(line);
  }
  return { lines, hidden: f.hidden };
}

/** What was saved, or the usual lines when nothing was, or when it cannot be read */
export function readLines(saved: string | undefined): HomeLines {
  try {
    const found = JSON.parse(saved ?? "");
    // The single line about the BTS page, from before there could be more
    const all = checkLines(found?.lines ? found : { lines: [{ ...found, about: "/bts", picture: found?.item }], hidden: found?.hidden });
    return typeof all === "string" ? USUAL : all;
  } catch {
    return USUAL;
  }
}

type Item = Pick<Figure, "id" | "name" | "price" | "note" | "bts" | "sold" | "preorder" | "box" | "cut">;
export interface ShownLine { text: string; more: string; button: string; href: string; picture: Box | null; bts: boolean }

export const pictureOf = (f: Pick<Figure, "box" | "cut">) => f.cut ?? f.box;

/** The line as shoppers see it. Null while there is nothing in stock to show for it. The newest items come first. */
export function showLine(line: HomeLine, items: Item[]): ShownLine | null {
  const ready = items.filter((f) => !f.sold), arrived = ready.filter((f) => !f.preorder);
  // For a page: something that is here with a picture, or else whatever that page has
  const face = (wanted: (f: Item) => boolean) => arrived.find((f) => wanted(f) && pictureOf(f)) ?? ready.find(wanted);
  const isBts = (f: Item) => f.bts !== null, isFigure = (f: Item) => f.bts === null;

  let item: Item | undefined, href = line.about;
  if (line.about === "newest") item = arrived[0];
  else if (line.about === "newest-figure") item = arrived.find(isFigure);
  else if (line.about === "newest-bts") item = arrived.find(isBts);
  else if (line.about === "/bts") item = face(isBts);
  else if (line.about === "/collection") item = face(isFigure);
  else if (/^\/(bts|collection)\//.test(line.about)) item = ready.find((f) => pageOf(f) === line.about);

  const single = Object.hasOwn(NEWEST, line.about);
  if (single && item) href = pageOf(item);
  if (!item && (single || /^\/(bts|collection)(\/|$)/.test(line.about))) return null;

  const known: Record<string, string> = { "[name]": item?.name ?? "", "[price]": item?.price ?? "", "[short line]": item?.note ?? "" };
  const fill = (words: string) => tidy(words.replace(/\[(?:name|price|short line)\]/gi, (w) => known[w.toLowerCase()]));
  const text = fill(line.text);
  if (!text) return null;
  const chosen = line.picture === "none" ? undefined : ready.find((f) => f.id === line.picture && pictureOf(f)) ?? item;
  return { text, more: fill(line.more), button: line.button, href, picture: chosen ? pictureOf(chosen) : null, bts: /^\/bts(\/|$)/.test(href) };
}

/** One of the lines that can show now, a different one from visit to visit */
export function pickLine({ lines, hidden }: HomeLines, items: Item[], chance = Math.random()): ShownLine | null {
  const ready = hidden ? [] : lines.map((l) => showLine(l, items)).filter((l) => l !== null);
  return ready[Math.floor(chance * ready.length)] ?? null;
}
