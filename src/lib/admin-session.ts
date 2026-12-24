// The admin cookie: "<expiry>.<signature>". Shared by the middleware and the admin actions, so Web Crypto only.

export const ADMIN_SESSION_SECONDS = 60 * 60 * 2;
const encoder = new TextEncoder();

async function sign(key: string, message: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", k, encoder.encode(message)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two secrets without revealing how much of them matched. */
export async function sameSecret(a: string, b: string): Promise<boolean> {
  const once = crypto.randomUUID();
  const [x, y] = await Promise.all([sign(once, a), sign(once, b)]);
  return x === y;
}

export async function makeAdminToken(adminKey: string, now = Date.now()): Promise<string> {
  const expires = Math.floor(now / 1000) + ADMIN_SESSION_SECONDS;
  return `${expires}.${await sign(adminKey, `v6-admin-session:${expires}`)}`;
}

export async function isAdminToken(adminKey: string, token: string | undefined, now = Date.now()): Promise<boolean> {
  const [, expires, signature] = /^(\d{1,12})\.([0-9a-f]{64})$/.exec(token ?? "") ?? [];
  if (!adminKey || !expires || Number(expires) * 1000 <= now) return false;
  return sameSecret(signature, await sign(adminKey, `v6-admin-session:${expires}`));
}
