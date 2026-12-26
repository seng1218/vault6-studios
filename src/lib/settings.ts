import { readPrices, type DeliveryPrices } from "@/lib/pricing";
import { getPrisma } from "@/lib/prisma";

/** What the shop can change from its admin page. Login secrets share the table, so only these may be read here. */
type Setting = "announcement" | "bts-sign" | "delivery";

export async function readSetting(key: Setting): Promise<string | undefined> {
  const db = await getPrisma();
  return (await db.siteSetting.findUnique({ where: { key } }))?.value;
}

export async function saveSetting(key: Setting, content: object) {
  const db = await getPrisma(), value = JSON.stringify(content);
  await db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

/** What delivery costs now. A page can still open with the usual prices when the shop's records cannot be read. */
export const deliveryPricesForPage = (): Promise<DeliveryPrices> => readSetting("delivery").catch(() => undefined).then(readPrices);
