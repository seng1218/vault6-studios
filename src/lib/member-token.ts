// The member login cookie and the "choose a new password" link. Both are signed together with the member's
// stored password, so a new password ends every older login and makes a used link worthless.

export const MEMBER_SESSION_SECONDS = 60 * 60 * 24 * 7;
export const RESET_LINK_SECONDS = 60 * 60 * 24;

type Use = "login" | "reset";
const LASTS: Record<Use, number> = { login: MEMBER_SESSION_SECONDS, reset: RESET_LINK_SECONDS };
export interface Claim { userId: string; expires: number; signature: string }

const message = (use: Use, userId: string, expires: number, passwordHash: string) => new TextEncoder().encode(`v6-member-${use}:${userId}:${expires}:${passwordHash}`);
const key = (secret: string, use: "sign" | "verify") => crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [use]);

/** "<user id>:<expiry>:<signature>" */
export async function makeToken(use: Use, secret: string, userId: string, passwordHash: string, now = Date.now()): Promise<string> {
  const expires = Math.floor(now / 1000) + LASTS[use];
  const signature = await crypto.subtle.sign("HMAC", await key(secret, "sign"), message(use, userId, expires, passwordHash));
  return `${userId}:${expires}:${Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/** What a token says, before anyone has checked that it is true. Null when it is malformed or out of date. */
export function readToken(token: unknown, now = Date.now()): Claim | null {
  const [, userId, expires, signature] = (typeof token === "string" && /^([\w-]{1,64}):(\d{1,12}):([0-9a-f]{64})$/.exec(token)) || [];
  return userId && Number(expires) * 1000 > now ? { userId, expires: Number(expires), signature } : null;
}

export async function isGenuine(use: Use, secret: string, claim: Claim, passwordHash: string): Promise<boolean> {
  const bytes = new Uint8Array(claim.signature.match(/.{2}/g)!.map((b) => parseInt(b, 16)));
  return crypto.subtle.verify("HMAC", await key(secret, "verify"), bytes, message(use, claim.userId, claim.expires, passwordHash));
}
