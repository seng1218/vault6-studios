"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkChange, readChange } from "@/lib/dhl";
import { checkPrices, readPrices, type DeliveryPrices } from "@/lib/pricing";
import { readSetting, saveSetting } from "@/lib/settings";

export async function fetchPricesForAdmin(): Promise<DeliveryPrices | null> {
  return (await checkAdminAuth()) ? readPrices(await readSetting("delivery")) : null;
}

/** How far our overseas prices are from DHL's card, in percent */
export async function fetchDhlForAdmin(): Promise<{ change: number; paused: boolean } | null> {
  return (await checkAdminAuth()) ? { change: readChange(await readSetting("dhl")), paused: process.env.STRIPE_PAUSED === "true" } : null;
}

export async function saveDhl(typed: number): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const change = checkChange(typed);
  if (typeof change === "string") return { success: false, error: change };
  try {
    await saveSetting("dhl", { change });
    return { success: true };
  } catch (error) {
    console.error("DHL prices:", error);
    return { success: false, error: "The change could not be saved. Please try again." };
  }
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
