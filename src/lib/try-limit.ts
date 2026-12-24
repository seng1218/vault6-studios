import { headers } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const TOO_MANY_TRIES = "Too many tries. Please wait a minute, then try again.";

/** Counts a password try, and says whether there have been too many in the last minute (LOGIN_LIMIT in wrangler.jsonc). */
export async function tooManyTries(form: string, account?: string): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const limiter = (env as { LOGIN_LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> } }).LOGIN_LIMIT;
  if (!limiter) return false; // local development
  const visitor = (await headers()).get("cf-connecting-ip") ?? "unknown";
  const keys = [`${form}:visitor:${visitor}`, ...(account ? [`${form}:account:${account}`] : [])];
  const results = await Promise.all(keys.map((key) => limiter.limit({ key })));
  return results.some((r) => !r.success);
}
