// What DHL charges for a parcel leaving Malaysia, from its "Express Easy" price card for people without a DHL account.
// Card dated 22 June 2026: https://www.dhl.com/content/dam/dhl/local/my/dhl-express/documents/pdf/DHL%20Express%20Malaysia%20Retail-ExpressEasy_Rate2026.pdf
// The prices are in MYR and include DHL's fuel charge. Import tax and remote-area charges are not in them.

/** [up to this many kg, then the price for zones 2 to 6]. The card's thin 0.5 kg box is left out: it is 1 cm deep. */
const CARD = [
  [1.5, 168, 198, 256, 471, 385],
  [2.5, 385, 432, 562, 1103, 577],
  [5, 505, 623, 754, 1378, 832],
  [10, 564, 694, 874, 1511, 927],
  [15, 630, 946, 1015, 1766, 1262],
  [20, 763, 1249, 1255, 2020, 1666],
  [25, 823, 1382, 1509, 2153, 1842],
];
const HEAVIEST = 25;

// DHL's zones. Zone 1 is Singapore, which has the shop's own price. Left out: countries where DHL says it works
// at elevated risk or under trade restrictions (other than Saudi Arabia), and Russia, Belarus and Cuba.
const ZONES: Record<number, string> = {
  2: "BD Bangladesh, BT Bhutan, BN Brunei, KH Cambodia, CN China, HK Hong Kong, ID Indonesia, JP Japan, LA Laos, MO Macau, MM Myanmar, NP Nepal, PH Philippines, KR South Korea, LK Sri Lanka, TW Taiwan, TH Thailand, VN Vietnam",
  3: "AU Australia, NZ New Zealand",
  4: "AL Albania, AD Andorra, AT Austria, BH Bahrain, BE Belgium, BA Bosnia & Herzegovina, BG Bulgaria, HR Croatia, CY Cyprus, CZ Czechia, DK Denmark, EE Estonia, FI Finland, FR France, DE Germany, GI Gibraltar, GR Greece, GG Guernsey, HU Hungary, IN India, IE Ireland, IT Italy, JE Jersey, JO Jordan, XK Kosovo, KW Kuwait, LV Latvia, LI Liechtenstein, LT Lithuania, LU Luxembourg, MT Malta, MC Monaco, ME Montenegro, NL Netherlands, MK North Macedonia, NO Norway, OM Oman, PL Poland, PT Portugal, QA Qatar, RO Romania, SM San Marino, SA Saudi Arabia, RS Serbia, SK Slovakia, SI Slovenia, ES Spain, SE Sweden, CH Switzerland, TR Türkiye, AE United Arab Emirates, GB United Kingdom, VA Vatican City",
  5: "DZ Algeria, AS American Samoa, AO Angola, AI Anguilla, AG Antigua & Barbuda, AR Argentina, AM Armenia, AW Aruba, AZ Azerbaijan, BS Bahamas, BB Barbados, BZ Belize, BJ Benin, BM Bermuda, BO Bolivia, BW Botswana, BR Brazil, VG British Virgin Islands, BI Burundi, CM Cameroon, IC Canary Islands, CV Cape Verde, BQ Caribbean Netherlands, KY Cayman Islands, TD Chad, CL Chile, CO Colombia, KM Comoros, CG Congo (Brazzaville), CK Cook Islands, CR Costa Rica, CI Côte d’Ivoire, CW Curaçao, DJ Djibouti, DM Dominica, DO Dominican Republic, EC Ecuador, EG Egypt, SV El Salvador, GQ Equatorial Guinea, ER Eritrea, SZ Eswatini, ET Ethiopia, FK Falkland Islands, FO Faroe Islands, FJ Fiji, GF French Guiana, PF French Polynesia, GA Gabon, GM Gambia, GE Georgia, GH Ghana, GL Greenland, GD Grenada, GP Guadeloupe, GU Guam, GT Guatemala, GN Guinea, GW Guinea-Bissau, GY Guyana, HN Honduras, IS Iceland, IL Israel, JM Jamaica, KZ Kazakhstan, KE Kenya, KI Kiribati, KG Kyrgyzstan, LS Lesotho, LR Liberia, MG Madagascar, MW Malawi, MV Maldives, MH Marshall Islands, MQ Martinique, MR Mauritania, MU Mauritius, YT Mayotte, MX Mexico, FM Micronesia, MD Moldova, MN Mongolia, MS Montserrat, MA Morocco, MZ Mozambique, NA Namibia, NR Nauru, NC New Caledonia, NI Nicaragua, NE Niger, NG Nigeria, NU Niue, MP Northern Mariana Islands, PK Pakistan, PW Palau, PA Panama, PG Papua New Guinea, PY Paraguay, PE Peru, PR Puerto Rico, RE Réunion, RW Rwanda, WS Samoa, ST São Tomé & Príncipe, SN Senegal, SC Seychelles, SL Sierra Leone, SX Sint Maarten, SB Solomon Islands, ZA South Africa, SS South Sudan, BL St. Barthélemy, SH St. Helena, KN St. Kitts & Nevis, LC St. Lucia, VC St. Vincent & Grenadines, SR Suriname, TJ Tajikistan, TZ Tanzania, TL Timor-Leste, TG Togo, TO Tonga, TT Trinidad & Tobago, TN Tunisia, TM Turkmenistan, TC Turks & Caicos Islands, TV Tuvalu, VI U.S. Virgin Islands, UG Uganda, UY Uruguay, UZ Uzbekistan, VU Vanuatu, ZM Zambia, ZW Zimbabwe",
  6: "CA Canada, US United States",
};

export interface Country { code: string; name: string; zone: number }
export const COUNTRIES: Country[] = Object.entries(ZONES)
  .flatMap(([zone, list]) => list.split(", ").map((c) => ({ code: c.slice(0, 2), name: c.slice(3), zone: Number(zone) })))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
export const findCountry = (code: unknown): Country | undefined => COUNTRIES.find((c) => c.code === code);

/** How far the shop's price is from the card, in percent, kept as the "dhl" setting. DHL said 2027 prices rise by 5.9% on average. */
export const USUAL_CHANGE = 5.9;
export const CHANGE_LIMITS = [-60, 60] as const;

/** Tidies what the shop typed. A string says what is wrong with it. */
export function checkChange(value: unknown): number | string {
  const [least, most] = CHANGE_LIMITS;
  return typeof value === "number" && value >= least && value <= most ? Math.round(value * 10) / 10 : `The percentage needs to be a number from ${least} to ${most}.`;
}

export function readChange(saved: string | undefined): number {
  try {
    const change = checkChange(JSON.parse(saved ?? "").change);
    return typeof change === "string" ? USUAL_CHANGE : change;
  } catch {
    return USUAL_CHANGE;
  }
}

function boxPrice(kg: number, country: Country): number {
  if (kg > HEAVIEST) return boxPrice(HEAVIEST, country) + boxPrice(kg - HEAVIEST, country);
  const row = CARD.find(([upTo]) => kg <= upTo + 1e-6)!;
  // DHL adds this to every parcel for Saudi Arabia
  return row[country.zone - 1] + (country.code === "SA" ? Math.max(10, 10 * kg) : 0);
}

/** What the shopper pays, in whole MYR: everything in one box, or each thing in its own box when that costs less */
export function dhlPrice(country: Country, items: { kg: number; quantity: number }[], change: number): number {
  const together = boxPrice(items.reduce((sum, i) => sum + i.kg * i.quantity, 0), country);
  const apart = items.reduce((sum, i) => sum + boxPrice(i.kg, country) * i.quantity, 0);
  return Math.ceil(Math.min(together, apart) * (1 + change / 100) - 1e-6);
}
