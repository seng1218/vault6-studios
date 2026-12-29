// Who runs the shop, where it is and when it is open. Every page takes these from here.
export const COMPANY = { name: "Crafted Legacies Sdn. Bhd.", number: "202301023321 (1517244-M)" };
export const EMAIL = "support@vault6studios.com";
export const PHONE = { digits: "60103581396", shown: "+60 10-358 1396" };
export const ADDRESS = { street: "17-3, Jalan Angsana 1, Taman Bukit Angsana", postcode: "56000", area: "Cheras", state: "Selangor" };
export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.postcode} ${ADDRESS.area}, ${ADDRESS.state}`;
export const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ADDRESS_LINE}, Malaysia`)}`;
export const WAZE = `https://waze.com/ul?q=${encodeURIComponent(`${ADDRESS_LINE}, Malaysia`)}&navigate=yes`;

/** How long an order waits at the counter after the buyer hears it's ready */
export const KEEP_DAYS = 14;

/** Opens WhatsApp with the message already written */
export const chatLink = (text: string) => `https://wa.me/${PHONE.digits}?text=${encodeURIComponent(text)}`;

/** Times as "10:00". Null on days the shop stays closed. */
export type Span = { open: string; close: string } | null;
export interface Hours {
  weekday: Span;
  weekend: Span;
  /** Closed from the first day to the last, both as "2027-02-06" */
  away: { from: string; to: string } | null;
}
export const USUAL_HOURS: Hours = { weekday: { open: "10:00", close: "16:00" }, weekend: { open: "10:00", close: "22:00" }, away: null };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const isDay = (day: unknown): day is string => typeof day === "string" && /^\d{4}-\d\d-\d\d$/.test(day) && new Date(`${day}T00:00:00Z`).toJSON()?.slice(0, 10) === day;

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkHours(form: unknown): Hours | string {
  const f = form as Partial<Record<keyof Hours, Partial<Record<string, unknown>> | null>> | null;
  const read = (span: Partial<Record<string, unknown>> | null | undefined): Span | undefined => {
    if (span === null) return null;
    const { open, close } = span ?? {};
    return typeof open === "string" && typeof close === "string" && TIME.test(open) && TIME.test(close) && open < close ? { open, close } : undefined;
  };
  const weekday = read(f?.weekday), weekend = read(f?.weekend);
  if (weekday === undefined || weekend === undefined) return "Each closing time needs to be later than the opening time.";
  if (!f?.away) return { weekday, weekend, away: null };
  const { from, to } = f.away;
  if (!isDay(from) || !isDay(to)) return "Please choose both the first and the last day you’re closed.";
  if (from > to) return "The last day you’re closed can’t be before the first.";
  return { weekday, weekend, away: { from, to } };
}

/** What was saved, or the usual hours when nothing was, or when it cannot be read */
export function readHours(saved: string | undefined): Hours {
  try {
    const hours = checkHours(JSON.parse(saved ?? ""));
    return typeof hours === "string" ? USUAL_HOURS : hours;
  } catch {
    return USUAL_HOURS;
  }
}

/** "10 am", "4:30 pm" */
export function clock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}
export const spanText = (span: Span) => (span ? `${clock(span.open)} to ${clock(span.close)}` : "Closed");
/** "6 February 2027" */
export const dayText = (day: string, how: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...how, timeZone: "UTC" });

const DAY = 86_400_000;
/** That moment on a clock in Malaysia */
const here = (now: Date) => new Date(now.getTime() + 8 * 3_600_000).toJSON();
const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

function hoursOn(hours: Hours, day: string): Span {
  if (hours.away && hours.away.from <= day && day <= hours.away.to) return null;
  return isWeekend(day) ? hours.weekend : hours.weekday;
}

/** Whether the shop is open at that moment, in words */
export function openNow(hours: Hours, now: Date): { open: boolean; text: string } {
  const today = here(now).slice(0, 10), time = here(now).slice(11, 16);
  const span = hoursOn(hours, today);
  if (span && span.open <= time && time < span.close) return { open: true, text: `Open now, until ${clock(span.close)}` };
  if (span && time < span.open) return { open: false, text: `Opens today at ${clock(span.open)}` };
  for (let ahead = 1; ahead <= 90; ahead++) {
    const day = new Date(Date.parse(`${today}T00:00:00Z`) + ahead * DAY).toJSON().slice(0, 10), next = hoursOn(hours, day);
    if (next) return { open: false, text: `Closed now. Opens ${ahead === 1 ? "tomorrow" : ahead < 7 ? dayText(day, { weekday: "long" }) : dayText(day, { day: "numeric", month: "long" })} at ${clock(next.open)}` };
  }
  return { open: false, text: "Closed for now" };
}

/** The days the shop is away, until they are over */
export const awayText = ({ away }: Hours, now: Date) =>
  away && here(now).slice(0, 10) <= away.to ? (away.from === away.to ? `Closed on ${dayText(away.from)}.` : `Closed from ${dayText(away.from)} to ${dayText(away.to)}.`) : null;

/** The shop, for search engines and maps */
export function storeSchema(site: string, hours: Hours): object {
  const days = (dayOfWeek: string[], span: Span) => (span ? [{ "@type": "OpeningHoursSpecification", dayOfWeek, opens: span.open, closes: span.close }] : []);
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${site}/visit#store`,
    name: "Vault 6 Studios",
    legalName: COMPANY.name,
    parentOrganization: { "@id": `${site}/#organization` },
    url: `${site}/visit`,
    image: `${site}/share.jpg`,
    telephone: `+${PHONE.digits}`,
    email: EMAIL,
    address: postalAddress(),
    hasMap: MAPS,
    openingHoursSpecification: [...days(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], hours.weekday), ...days(["Saturday", "Sunday"], hours.weekend)],
    ...(hours.away && { specialOpeningHoursSpecification: { "@type": "OpeningHoursSpecification", validFrom: hours.away.from, validThrough: hours.away.to, opens: "00:00", closes: "00:00" } }),
  };
}

export const postalAddress = () => ({ "@type": "PostalAddress", streetAddress: ADDRESS.street, postalCode: ADDRESS.postcode, addressLocality: ADDRESS.area, addressRegion: ADDRESS.state, addressCountry: "MY" });
