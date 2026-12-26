"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkSign, readSign, type BtsSign } from "@/lib/bts-sign";
import { readSetting, saveSetting } from "@/lib/settings";

/** The BTS line on the home page, with its words and picture */
export async function fetchSignForAdmin(): Promise<BtsSign | null> {
  return (await checkAdminAuth()) ? readSign(await readSetting("bts-sign")) : null;
}

export async function saveSign(form: BtsSign): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const checked = checkSign(form);
  if (typeof checked === "string") return { success: false, error: checked };
  try {
    await saveSetting("bts-sign", checked);
    return { success: true };
  } catch (error) {
    console.error("BTS sign:", error);
    return { success: false, error: "The line could not be saved. Please try again." };
  }
}
