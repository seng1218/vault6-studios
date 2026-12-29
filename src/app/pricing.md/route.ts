import { priceList } from "@/lib/plain-pages";
import { deliveryPrices } from "@/lib/settings";

export const dynamic = "force-dynamic";

/** Prices in plain text, for AI search */
export async function GET() {
  return new Response(priceList(await deliveryPrices(), new Date()), { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
