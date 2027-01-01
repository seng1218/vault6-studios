import { headers } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { visitorOf } from "@/lib/visitor";

export const TOO_MANY_TRIES = "Too many tries. Please wait a minute, then try again.";

type Limiter = { limit(o: { key: string }): Promise<{ success: boolean }> };

async function over(keys: string[]): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const limiter = (env as { LOGIN_LIMIT?: Limiter }).LOGIN_LIMIT;
  if (!limiter) return false; // local development
  const results = await Promise.all(keys.map((key) => limiter.limit({ key })));
  return results.some((r) => !r.success);
}

/** Counts a try of a form, and says whether there have been too many in the last minute (LOGIN_LIMIT in wrangler.jsonc). */
export async function tooManyTries(form: string, account?: string): Promise<boolean> {
  const visitor = visitorOf((await headers()).get("cf-connecting-ip"));
  return over([`${form}:visitor:${visitor}`, ...(account ? [`${form}:account:${account}`] : [])]);
}

/** Counts a try against everyone together, so a guesser can't get more tries by using many connections. */
export const tooManyInAll = (form: string): Promise<boolean> => over([`${form}:all`]);
