import type { Figure } from "./figures.ts";

// The line on the home page that leads to the BTS page, kept as the "bts-sign" setting.

export interface BtsSign {
  text: string;
  /** Said beside it on wider screens, or "" for nothing */
  more: string;
  /** The words to press */
  button: string;
  /** The item that stands beside it: "" for the newest, "none" for no picture, or its id */
  item: string;
  hidden: boolean;
}

export const SIGN: BtsSign = { text: "There’s a BTS corner now.", more: "Plushies, chibi figures and keychains", button: "Have a look", item: "", hidden: false };
export const SIGN_MAX = { text: 50, more: 60, button: 20 };

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkSign(form: unknown): BtsSign | string {
  const f = form as Partial<Record<keyof BtsSign, unknown>> | null;
  if (typeof f?.text !== "string" || typeof f.more !== "string" || typeof f.button !== "string" || typeof f.item !== "string" || typeof f.hidden !== "boolean") return "The line could not be read. Please try again.";
  const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
  const text = tidy(f.text), more = tidy(f.more), button = tidy(f.button);
  if (!text || !button) return "The main words and the link need something in them.";
  if (text.length > SIGN_MAX.text || more.length > SIGN_MAX.more || button.length > SIGN_MAX.button) return "Please make the words a little shorter.";
  return { text, more, button, item: /^[\w-]{1,64}$/.test(f.item) ? f.item : "", hidden: f.hidden };
}

/** What was saved, or the usual line when nothing was, or when it cannot be read */
export function readSign(saved: string | undefined): BtsSign {
  try {
    const sign = checkSign(JSON.parse(saved ?? ""));
    return typeof sign === "string" ? SIGN : sign;
  } catch {
    return SIGN;
  }
}

type Toy = Pick<Figure, "id" | "bts" | "sold" | "cut">;

/** The cut-out beside the line. When the chosen item is sold, the newest one in stock takes its place. */
export function signPicture(sign: BtsSign, figures: Toy[]) {
  if (sign.item === "none") return null;
  const ready = figures.filter((f) => f.bts && !f.sold && f.cut);
  return (ready.find((f) => f.id === sign.item) ?? ready[0])?.cut ?? null;
}
