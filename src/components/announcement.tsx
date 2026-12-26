import Link from "next/link";
import { isShowing, readAnnouncement, type Announcement as Saved } from "@/lib/announcement";
import { getPrisma } from "@/lib/prisma";
import { AnnouncementLine } from "./announcement-line";

/** The shop's announcement, above the menu. Nothing when there is none, or when it cannot be read. */
export async function Announcement({ bts = false }: { bts?: boolean }) {
  let saved: Saved | null = null;
  try {
    const db = await getPrisma();
    saved = readAnnouncement((await db.siteSetting.findUnique({ where: { key: "announcement" } }))?.value);
  } catch (error) {
    console.error("Announcement:", error);
  }
  if (!saved || !isShowing(saved, new Date())) return null;
  return <AnnouncementLine text={saved.text} bts={bts} link={saved.link && <Link prefetch={false} href={saved.link}>Have a look</Link>} />;
}
