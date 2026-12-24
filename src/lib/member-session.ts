import { cookies } from "next/headers";

// The member cookie: "<user id>:<expiry>:<signature>"
export const MEMBER_SESSION_SECONDS = 60 * 60 * 24 * 7;

function signingKey(use: "sign" | "verify") {
  const secret = process.env.MEMBER_JWT_SECRET;
  // Never fall back to a value written in the code: anyone could sign in as anyone
  if (!secret) throw new Error("MEMBER_JWT_SECRET is not set");
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [use]);
}

export async function makeMemberToken(userId: string): Promise<string> {
  const payload = `${userId}:${Math.floor(Date.now() / 1000) + MEMBER_SESSION_SECONDS}`;
  const signature = await crypto.subtle.sign("HMAC", await signingKey("sign"), new TextEncoder().encode(payload));
  return `${payload}:${Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/** The signed-in member's id, or null. */
export async function getMemberId(): Promise<string | null> {
  try {
    const token = (await cookies()).get("v6_member_session")?.value;
    const [userId, expires, signature, extra] = token?.split(":") ?? [];
    if (!userId || extra !== undefined || !/^[0-9a-f]{64}$/.test(signature ?? "")) return null;
    if (!(Number(expires) > Date.now() / 1000)) return null;
    const bytes = new Uint8Array(signature.match(/.{2}/g)!.map((b) => parseInt(b, 16)));
    const valid = await crypto.subtle.verify("HMAC", await signingKey("verify"), bytes, new TextEncoder().encode(`${userId}:${expires}`));
    return valid ? userId : null;
  } catch {
    return null;
  }
}
