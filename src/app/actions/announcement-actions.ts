"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkAnnouncement, NOTHING, readAnnouncement, type Announcement } from "@/lib/announcement";
import { readSetting, saveSetting } from "@/lib/settings";

const FAILED = "The announcement could not be saved. Please try again.";

/** The saved one, showing or not */
export async function fetchAnnouncementForAdmin(): Promise<Announcement | null> {
  if (!(await checkAdminAuth())) return null;
  return readAnnouncement(await readSetting("announcement")) ?? NOTHING;
}

export async function publishAnnouncement(form: { text: string; link: string; until: string }): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const checked = checkAnnouncement(form, new Date());
  if (typeof checked === "string") return { success: false, error: checked };
  try {
    await saveSetting("announcement", checked);
    return { success: true };
  } catch (error) {
    console.error("Announcement:", error);
    return { success: false, error: FAILED };
  }
}

export async function takeDownAnnouncement(): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const now = await fetchAnnouncementForAdmin();
    if (now) await saveSetting("announcement", { ...now, off: true });
    return { success: true };
  } catch (error) {
    console.error("Announcement:", error);
    return { success: false, error: "The announcement could not be taken down. Please try again." };
  }
}
