import { malaysianDay } from "./announcement.ts";

/** How the shop is dressed. Two festivals can share a look. The colours are in globals.css, the machine's ornament in festive-ornament.tsx. */
export type Look = "christmas" | "newyear" | "lunar" | "raya" | "harvest" | "national" | "deepavali";

export interface Festival {
  name: string;
  look: Look;
  hello: string;
  /** Said after the hello on the home page. */
  line: string;
  /** On the machine's plate, after "Vault 6 ·" */
  plate: string;
}

/** In the order they come round after the new year */
export const FESTIVALS = {
  newyear: { name: "New Year", look: "newyear", hello: "Happy New Year.", line: "Start it in good company.", plate: "New Year" },
  lunar: { name: "Chinese New Year", look: "lunar", hello: "Gong Xi Fa Cai.", line: "Room for one more at the table?", plate: "Spring" },
  raya: { name: "Hari Raya Aidilfitri", look: "raya", hello: "Selamat Hari Raya.", line: "The door’s open.", plate: "Raya" },
  haji: { name: "Hari Raya Aidiladha", look: "raya", hello: "Selamat Hari Raya Aidiladha.", line: "The door’s open.", plate: "Raya" },
  harvest: { name: "Kaamatan and Gawai", look: "harvest", hello: "Selamat Kaamatan dan Gawai.", line: "Good harvest, good company.", plate: "Harvest" },
  merdeka: { name: "Merdeka", look: "national", hello: "Selamat Hari Merdeka.", line: "Packed at home, sent all over it.", plate: "Merdeka" },
  malaysia: { name: "Malaysia Day", look: "national", hello: "Selamat Hari Malaysia.", line: "From Perlis to Sabah, we post there.", plate: "Malaysia" },
  deepavali: { name: "Deepavali", look: "deepavali", hello: "Happy Deepavali.", line: "We left a light on for you.", plate: "Deepavali" },
  christmas: { name: "Christmas", look: "christmas", hello: "Merry Christmas.", line: "Someone’s waiting to be unwrapped.", plate: "Winter 06" },
} satisfies Record<string, Festival>;
export type FestivalId = keyof typeof FESTIVALS;

/** Same days every year, as month-day. Days are Malaysian and include the last one. */
const FIXED: [from: string, to: string, FestivalId][] = [
  ["01-01", "01-03", "newyear"],
  ["05-28", "06-02", "harvest"], // Kaamatan 30 and 31 May, Gawai 1 and 2 June
  ["08-25", "08-31", "merdeka"],
  ["09-10", "09-16", "malaysia"],
  ["12-18", "12-26", "christmas"],
  ["12-27", "12-31", "newyear"],
];

/** These move with the moon, so add each year once its dates are announced. */
const MOVING: [from: string, to: string, FestivalId][] = [
  ["2027-01-30", "2027-02-14", "lunar"], // 6 February
  ["2027-03-10", "2027-03-21", "raya"], // expected 10 March
  ["2027-05-14", "2027-05-19", "haji"], // expected 17 May
  ["2027-10-22", "2027-10-30", "deepavali"], // 28 October
];

/** The festival on the calendar that day */
export function festivalOn(when: Date): FestivalId | null {
  const day = malaysianDay(when);
  const within = (d: string) => ([from, to]: [string, string, FestivalId]) => d >= from && d <= to;
  return (MOVING.find(within(day)) ?? FIXED.find(within(day.slice(5))))?.[2] ?? null;
}

/** When the calendar puts that festival up next, or null while its dates are not known */
export function nextTime(id: FestivalId, when: Date): { from: string; to: string } | null {
  const day = malaysianDay(when), year = Number(day.slice(0, 4));
  const all = [
    ...MOVING.map(([from, to, f]) => ({ from, to, f })),
    ...[year, year + 1].flatMap((y) => FIXED.map(([from, to, f]) => ({ from: `${y}-${from}`, to: `${y}-${to}`, f }))),
  ];
  const found = all.filter((t) => t.f === id && t.to >= day).sort((a, b) => a.from.localeCompare(b.from))[0];
  if (!found) return null;
  // The new year is two rows, one on each side of midnight
  const rest = found.to.endsWith("12-31") && all.find((t) => t.f === id && t.from === `${Number(found.to.slice(0, 4)) + 1}-01-01`);
  return { from: found.from, to: rest ? rest.to : found.to };
}

/** What the shop chose in its admin page: the calendar, no festival, or one of them until it is changed. Kept as the "theme" setting. */
export type ThemeChoice = "calendar" | "none" | FestivalId;

export const isChoice = (choice: unknown): choice is ThemeChoice => typeof choice === "string" && (choice === "calendar" || choice === "none" || Object.hasOwn(FESTIVALS, choice));

/** The calendar decides when nothing was saved, or when it cannot be read */
export function readChoice(saved: string | undefined): ThemeChoice {
  try {
    const choice: unknown = JSON.parse(saved ?? "")?.choice;
    return isChoice(choice) ? choice : "calendar";
  } catch {
    return "calendar";
  }
}

export function festivalFor(choice: ThemeChoice, when: Date): Festival | null {
  const id = choice === "calendar" ? festivalOn(when) : choice === "none" ? null : choice;
  return id && FESTIVALS[id];
}
