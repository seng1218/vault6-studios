import { readChange } from "@/lib/dhl";
import { pricesOn, readPrices, readRates, type DeliveryPrices, type Rates } from "@/lib/pricing";
import { getPrisma } from "@/lib/prisma";
import { readHours, type Hours } from "@/lib/store";
import { readTags, type Tags } from "@/lib/tags";
import { readAuto, type AutoVouchers } from "@/lib/vouchers";

/** What the shop can change from its admin page. Login secrets share the table, so only these may be read here. */
type Setting = "announcement" | "bts-sign" | "delivery" | "dhl" | "hidden-members" | "hours" | "rates" | "tags" | "theme" | "vouchers";

export async function readSetting(key: Setting): Promise<string | undefined> {
  const db = await getPrisma();
  return (await db.siteSetting.findUnique({ where: { key } }))?.value;
}

export async function saveSetting(key: Setting, content: object) {
  const db = await getPrisma(), value = JSON.stringify(content);
  await db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

/** The delivery prices the shop has set. A page can still open with the usual ones when the shop's records cannot be read. */
export const deliveryPrices = (): Promise<DeliveryPrices> => readSetting("delivery").catch(() => undefined).then(readPrices);
/** How far the shop's overseas prices are from DHL's card, in percent */
export const dhlChange = (): Promise<number> => readSetting("dhl").catch(() => undefined).then(readChange);
/** The exchange rates shoppers see and pay by */
export const exchangeRates = (): Promise<Rates> => readSetting("rates").catch(() => undefined).then(readRates);
/** When people can visit the shop */
export const openingHours = (): Promise<Hours> => readSetting("hours").catch(() => undefined).then(readHours);
/** The paper tags on the figures. A page can still open, at the usual prices, when they cannot be read. */
export const shopTags = (): Promise<Tags> => readSetting("tags").catch(() => undefined).then(readTags);
/** The vouchers members get by themselves. None when they cannot be read. */
export const autoVouchers = (): Promise<AutoVouchers> => readSetting("vouchers").catch(() => undefined).then(readAuto);
/** Members the shop keeps off the public page. Not caught: when this can't be read, nobody should be shown. */
export async function hiddenMembers(): Promise<string[]> {
  const { ids } = JSON.parse((await readSetting("hidden-members")) ?? "{}");
  return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
}
/** What shoppers pay now */
export const deliveryPricesNow = async (): Promise<DeliveryPrices> => pricesOn(await deliveryPrices(), new Date());
