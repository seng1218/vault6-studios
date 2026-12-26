"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkLines, readLines, type HomeLines } from "@/lib/home-line";
import { readSetting, saveSetting } from "@/lib/settings";

/** The lines that take turns on the home page */
export async function fetchLinesForAdmin(): Promise<HomeLines | null> {
  return (await checkAdminAuth()) ? readLines(await readSetting("bts-sign")) : null;
}

export async function saveLines(form: HomeLines): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const checked = checkLines(form);
  if (typeof checked === "string") return { success: false, error: checked };
  try {
    await saveSetting("bts-sign", checked);
    return { success: true };
  } catch (error) {
    console.error("Home lines:", error);
    return { success: false, error: "The lines could not be saved. Please try again." };
  }
}
