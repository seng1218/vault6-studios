import { aboutShop } from "@/lib/plain-pages";
import { openingHours } from "@/lib/settings";

export const dynamic = "force-dynamic";

/** The shop in plain text, for AI search */
export async function GET() {
  return new Response(aboutShop(await openingHours()), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
