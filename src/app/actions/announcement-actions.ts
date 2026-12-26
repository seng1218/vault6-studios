"use server";

import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkAnnouncement, NOTHING, readAnnouncement, type Announcement } from "@/lib/announcement";
import { getPrisma } from "@/lib/prisma";

const KEY = "announcement";
const FAILED = "The announcement could not be saved. Please try again.";

async function store(a: Announcement) {
  const db = await getPrisma(), value = JSON.stringify(a);
  await db.siteSetting.upsert({ where: { key: KEY }, update: { value }, create: { key: KEY, value } });
}

/** The saved one, showing or not */
export async function fetchAnnouncementForAdmin(): Promise<Announcement | null> {
  if (!(await checkAdminAuth())) return null;
  const db = await getPrisma();
  return readAnnouncement((await db.siteSetting.findUnique({ where: { key: KEY } }))?.value) ?? NOTHING;
}

export async function publishAnnouncement(form: { text: string; link: string; until: string }): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  const checked = checkAnnouncement(form, new Date());
  if (typeof checked === "string") return { success: false, error: checked };
  try {
    await store(checked);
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
    if (now) await store({ ...now, off: true });
    return { success: true };
  } catch (error) {
    console.error("Announcement:", error);
    return { success: false, error: "The announcement could not be taken down. Please try again." };
  }
}
