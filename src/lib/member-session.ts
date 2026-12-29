import { cookies } from "next/headers";
import { isGenuine, readToken } from "@/lib/member-token";
import { getPrisma } from "@/lib/prisma";

export function memberSecret(): string {
  const secret = process.env.MEMBER_JWT_SECRET;
  // Never fall back to a value written in the code: anyone could sign in as anyone
  if (!secret) throw new Error("MEMBER_JWT_SECRET is not set");
  return secret;
}

/** The signed-in member's id, or null. */
export async function getMemberId(): Promise<string | null> {
  try {
    const claim = readToken((await cookies()).get("v6_member_session")?.value);
    if (!claim) return null;
    const user = await (await getPrisma()).user.findUnique({ where: { id: claim.userId }, select: { passwordHash: true } });
    return user && (await isGenuine("login", memberSecret(), claim, user.passwordHash)) ? claim.userId : null;
  } catch {
    return null;
  }
}
