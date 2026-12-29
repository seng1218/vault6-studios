import { PARCEL_SIZES, PARCELS, pricesOn, REGIONS, RISE_DAY, risesAfter, type DeliveryPrices } from "./pricing.ts";
import { ADDRESS_LINE, COMPANY, EMAIL, PHONE, spanText, type Hours } from "./store.ts";

const FREE = `RM ${REGIONS[0].freeFrom}`;

/** What /llms.txt says */
export const aboutShop = (hours: Hours) => `# Vault 6 Studios

> An anime figure and official BTS merch shop in Cheras, Malaysia, and online. Every item is genuine and checked by hand. Free delivery in Malaysia from ${FREE}.

## Who we are

Vault 6 Studios is run by ${COMPANY.name}, company number ${COMPANY.number}. We opened in 2023.

We sell scale figures and prize figures from Japanese makers, and official BTS plushies, chibi figures and keychains. Figures are new or preloved. We do not sell bootlegs. Each figure's page says if her box is still sealed (MISB) or has been opened (BIB).

We are an independent shop. We are not connected with BTS or their company, and we are not an authorised distributor of any figure maker.

## Visit

- Address: ${ADDRESS_LINE}, Malaysia
- Monday to Friday: ${spanText(hours.weekday)}
- Saturday and Sunday: ${spanText(hours.weekend)}
- WhatsApp: ${PHONE.shown}
- Email: ${EMAIL}

## Key facts

- Delivery: free inside Malaysia from ${FREE}, Sabah and Sarawak included. Under that, it goes by the size of the parcel.
- In-stock items are posted within 7 days.
- Pickup: free from the shop in Cheras. Pay online, then wait for our message that the order is ready.
- Payment in Malaysia: FPX, credit or debit card, e-wallet, through Razorpay Curlec
- Payment from other countries: card, through Stripe. The delivery page says if overseas orders are open.
- Membership: free, with four levels (New, Regular, Collector, Curator)

## Key pages

- [Figures](/collection)
- [BTS corner](/bts)
- [Visit us](/visit)
- [Delivery](/shipping)
- [Returns](/return-policy)
- [Payment](/payment-policy)
- [Prices in plain text](/pricing.md)
- [Contact](/contact)
- [About](/about)
`;

/** What /pricing.md says */
export function priceList(set: DeliveryPrices, now: Date): string {
  const today = pricesOn(set, now), rises = risesAfter(set, now);
  const zones = { west: "Peninsular Malaysia", east: "Sabah and Sarawak" };
  return `# Prices at Vault 6 Studios

All prices are in Malaysian ringgit (RM). Each item's own page has its price today.

- Prize figures: about RM 60 to RM 200. Smaller ones can cost less.
- Scale figures: about RM 150 to RM 800 and up

## Delivery inside Malaysia

Free from ${FREE}. Under that:

| Parcel | ${zones.west} | ${zones.east} |
|--------|------|------|
${PARCEL_SIZES.map((size) => `| ${PARCELS[size].name} | RM ${today.west[size]} | RM ${today.east[size]} |`).join("\n")}
${rises.length ? `\nFrom ${RISE_DAY}:\n\n${rises.map(({ zone, size, price }) => `- ${PARCELS[size].name}, ${zones[zone]}: RM ${price}`).join("\n")}\n` : ""}
Collecting from the shop in Cheras is free.

The delivery page (/shipping) has the prices for other countries.

## Membership

Free to join, with no fees.

| Level | How to reach it |
|-------|-----------------|
| New | Sign up |
| Regular | 1 completed order |
| Collector | 3 completed orders, or RM 150 spent |
| Curator | 10 completed orders, or RM 800 spent |
`;
}
