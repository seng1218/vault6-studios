"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { readSetting, saveSetting } from "@/lib/settings";
import { checkHours, readHours, type Hours } from "@/lib/store";

export async function fetchHoursForAdmin(): Promise<Hours | null> {
  return (await checkAdminAuth()) ? readHours(await readSetting("hours")) : null;
}

export async function saveHours(form: Hours): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const hours = checkHours(form);
  if (typeof hours === "string") return { success: false, error: hours };
  try {
    await saveSetting("hours", hours);
    return { success: true };
  } catch (error) {
    console.error("Opening hours:", error);
    return { success: false, error: "The hours could not be saved. Please try again." };
  }
}
