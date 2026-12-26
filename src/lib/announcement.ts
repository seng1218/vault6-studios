// One short line the shop can put at the top of its pages, kept as the "announcement" setting.

export interface Announcement {
  text: string;
  /** A page of this shop, such as /bts, or "" for none */
  link: string;
  /** The last Malaysian day it shows, as 2026-12-31, or "" to show it until it is taken down */
  until: string;
  /** Taken down, but kept so that it can be used again */
  off: boolean;
}

export const LONGEST = 100;
export const NOTHING: Announcement = { text: "", link: "", until: "", off: true };

const PAGE = /^\/(?!\/)[a-z0-9/-]*$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Malaysia is eight hours ahead of UTC all year */
export const malaysianDay = (when: Date) => new Date(when.getTime() + 8 * 3600_000).toISOString().slice(0, 10);

/** What was saved, or null when it cannot be read */
export function readAnnouncement(saved: string | undefined): Announcement | null {
  try {
    const a = JSON.parse(saved ?? "") as Partial<Record<keyof Announcement, unknown>>;
    if (typeof a.text !== "string") return null;
    return {
      text: a.text,
      link: typeof a.link === "string" && PAGE.test(a.link) ? a.link : "",
      until: typeof a.until === "string" && DAY.test(a.until) ? a.until : "",
      off: a.off === true,
    };
  } catch {
    return null;
  }
}

export const isShowing = (a: Announcement, now: Date) => !a.off && a.text !== "" && (!a.until || malaysianDay(now) <= a.until);

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkAnnouncement(form: { text: unknown; link: unknown; until: unknown }, now: Date): Announcement | string {
  if (typeof form?.text !== "string" || typeof form.link !== "string" || typeof form.until !== "string") return "The announcement could not be read. Please try again.";
  const text = form.text.replace(/\s+/g, " ").trim(), { link, until } = form;
  if (!text) return "Write your announcement first.";
  if (text.length > LONGEST) return `Please keep it to ${LONGEST} letters or fewer.`;
  if (link && !PAGE.test(link)) return "Choose a page of your shop for the link.";
  if (until && (!DAY.test(until) || Number.isNaN(Date.parse(until)))) return "Choose the last day again.";
  if (until && until < malaysianDay(now)) return "That last day has already passed. Choose today or later.";
  return { text, link, until, off: false };
}
