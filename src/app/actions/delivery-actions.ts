"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkPrices, readPrices, type DeliveryPrices } from "@/lib/pricing";
import { readSetting, saveSetting } from "@/lib/settings";

export async function fetchPricesForAdmin(): Promise<DeliveryPrices | null> {
  return (await checkAdminAuth()) ? readPrices(await readSetting("delivery")) : null;
}

export async function savePrices(form: DeliveryPrices): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const checked = checkPrices(form);
  if (typeof checked === "string") return { success: false, error: checked };
  try {
    await saveSetting("delivery", checked);
    return { success: true };
  } catch (error) {
    console.error("Delivery prices:", error);
    return { success: false, error: "The prices could not be saved. Please try again." };
  }
}
