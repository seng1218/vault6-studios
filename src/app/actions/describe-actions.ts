"use server";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { describeFigure, usablePhotos } from "@/lib/describe";

const FAILED = "The details could not be written this time. Try again, or type them yourself.";

/** Writes the details and the short shelf line for a figure from small copies of its photos. Saves nothing. */
export async function writeDetails(name: string, series: string, photos: string[], bts = false): Promise<{ details?: string; note?: string; error?: string }> {
  if (!(await checkAdminAuth())) return { error: ADMIN_DENIED.error };
  if (typeof name !== "string" || typeof series !== "string" || !usablePhotos(photos)) return { error: FAILED };
  try {
    const { env } = await getCloudflareContext({ async: true });
    const written = env.AI ? await describeFigure(env.AI, name, series, photos, bts === true) : null;
    return written?.details ? { ...written } : { error: FAILED };
  } catch (error) {
    console.error("Details writer:", error instanceof Error ? error.message : error);
    return { error: FAILED };
  }
}
