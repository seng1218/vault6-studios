"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { isChoice, readChoice, type ThemeChoice } from "@/lib/festivals";
import { readSetting, saveSetting } from "@/lib/settings";

export async function fetchThemeForAdmin(): Promise<ThemeChoice | null> {
  return (await checkAdminAuth()) ? readChoice(await readSetting("theme")) : null;
}

export async function saveTheme(choice: ThemeChoice): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  if (!isChoice(choice)) return { success: false, error: "Please choose one of the themes." };
  try {
    await saveSetting("theme", { choice });
    return { success: true };
  } catch (error) {
    console.error("Theme:", error);
    return { success: false, error: "The theme could not be changed. Please try again." };
  }
}
