"use server";

import { getPrisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";

export async function getSettings() {
  try {
    const db = await getPrisma();
    // Settings are sent to every visitor's browser, so never include the admin 2FA secret
    const settings = await db.siteSetting.findMany({ where: { key: { not: "totp_secret" } } });
    const settingsObj = settings.reduce((acc: Record<string, string>, curr: { key: string; value: string }) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    return { success: true, data: settingsObj };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to fetch settings." };
  }
}

export async function updateSetting(key: string, value: string): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    await db.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
    try { revalidatePath("/", "layout"); revalidatePath("/admin"); } catch {}
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: (error as Error)?.message || "Failed to update setting." };
  }
}

export async function seedDefaultSettings(): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const defaults = [
    { key: "hero_title", value: "Vault 6" },
    { key: "hero_subtitle", value: "Studios" },
    { key: "hero_subheading", value: "By Crafted Legacies" },
    { key: "hero_description", value: "Authenticated Japanese collectible figures — curated for serious collectors." },
  ];

  try {
    const db = await getPrisma();
    for (const item of defaults) {
      await db.siteSetting.upsert({
        where: { key: item.key },
        update: {},
        create: item,
      });
    }
    return { success: true };
  } catch (error) {
    console.error("Seeding Error:", error);
    return { success: false, error: "Failed to seed data." };
  }
}
