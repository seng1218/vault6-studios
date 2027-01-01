"use server";

import { cookies } from "next/headers";
import { getPrisma } from "@/lib/prisma";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { ADMIN_SESSION_SECONDS, isAdminToken, makeAdminToken, sameSecret } from "@/lib/admin-session";
import { TOO_MANY_TRIES, tooManyInAll, tooManyTries } from "@/lib/try-limit";
import { verifyTOTP, generateTOTPSecret, getOtpAuthUri } from "@/lib/totp";

const ADMIN_KEY = process.env.ADMIN_OMNI_KEY ?? "";

/** Not caught here: when this can't be read, nobody should get in without their code. */
async function readTOTPSecret(): Promise<string | null> {
  const db = await getPrisma();
  const row = await db.siteSetting.findUnique({ where: { key: "totp_secret" } });
  return row?.value ?? null;
}

export async function isTOTPConfigured(): Promise<boolean> {
  if (!(await checkAdminAuth())) return false;
  return (await readTOTPSecret()) !== null;
}

export async function setupTOTP(): Promise<{ secret: string; uri: string } | null> {
  if (!(await checkAdminAuth())) return null;
  const secret = generateTOTPSecret();
  const db = await getPrisma();
  await db.siteSetting.upsert({
    where: { key: "totp_secret" },
    update: { value: secret },
    create: { key: "totp_secret", value: secret },
  });
  return { secret, uri: getOtpAuthUri(secret) };
}

export async function disableTOTP(): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    await db.siteSetting.deleteMany({ where: { key: "totp_secret" } });
    return { success: true };
  } catch (error) {
    console.error("Disable TOTP Error:", error);
    return { success: false, error: "Failed to disable authenticator." };
  }
}

export async function verifyOmniKey(key: string, totpCode?: string) {
  if (!ADMIN_KEY) {
    return { success: false, error: "The admin key is not set up on the server." };
  }
  if (await tooManyTries("admin")) return { success: false, error: TOO_MANY_TRIES };
  if (typeof key !== "string" || !(await sameSecret(key, ADMIN_KEY))) {
    return { success: false, error: "That admin key is not right." };
  }

  let totpSecret: string | null;
  try {
    totpSecret = await readTOTPSecret();
  } catch (error) {
    console.error("Two-step login:", error);
    return { success: false, error: "The login could not be checked. Please try again in a minute." };
  }
  if (totpSecret) {
    if (!totpCode) {
      return { success: false, requireTOTP: true, error: "Authenticator code required." };
    }
    // Only someone who knows the admin key gets this far, so strangers can't use this to lock the shop out
    if (await tooManyInAll("admin-code")) return { success: false, error: TOO_MANY_TRIES };
    const valid = await verifyTOTP(totpSecret, totpCode);
    if (!valid) {
      return { success: false, error: "That code is not right. Please try the newest one." };
    }
  }

  const cookieStore = await cookies();
  cookieStore.set("v6_admin_session", await makeAdminToken(ADMIN_KEY), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: ADMIN_SESSION_SECONDS,
    path: "/",
  });
  return { success: true };
}

export async function checkAdminAuth() {
  return isAdminToken(ADMIN_KEY, (await cookies()).get("v6_admin_session")?.value);
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete("v6_admin_session");
}
