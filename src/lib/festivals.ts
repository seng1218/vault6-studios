/** The small greeting on the home page and after someone pays. Days are Malaysian and include the last one. */
export interface Festival {
  hello: string;
  /** Said after the hello on the home page. */
  line: string;
}

const CHRISTMAS: Festival = { hello: "Merry Christmas.", line: "Someone’s waiting to be unwrapped." };
const NEW_YEAR: Festival = { hello: "Happy New Year.", line: "Start it in good company." };
const LUNAR: Festival = { hello: "Gong Xi Fa Cai.", line: "Room for one more at the table?" };
const RAYA: Festival = { hello: "Selamat Hari Raya.", line: "The door’s open." };
const DEEPAVALI: Festival = { hello: "Happy Deepavali.", line: "We left a light on for you." };

/** Same days every year, as month-day. */
const FIXED: [from: string, to: string, Festival][] = [
  ["12-18", "12-26", CHRISTMAS],
  ["12-27", "12-31", NEW_YEAR],
  ["01-01", "01-03", NEW_YEAR],
];

/** These move with the moon, so add each year once its dates are announced. */
const MOVING: [from: string, to: string, Festival][] = [
  ["2027-01-30", "2027-02-14", LUNAR], // 6 February
  ["2027-03-10", "2027-03-21", RAYA], // expected 10 March
  ["2027-10-22", "2027-10-30", DEEPAVALI], // 28 October
];

export function festivalOn(when: Date): Festival | null {
  // Malaysia is eight hours ahead of UTC all year
  const day = new Date(when.getTime() + 8 * 3600_000).toISOString().slice(0, 10);
  const within = (d: string) => ([from, to]: [string, string, Festival]) => d >= from && d <= to;
  return (MOVING.find(within(day)) ?? FIXED.find(within(day.slice(5))))?.[2] ?? null;
}
