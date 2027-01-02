"use server";

import { getPrisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { HOLD_MINUTES } from "@/lib/orders";
import { btsKind } from "@/lib/bts";
import { readSetting, saveSetting, shopTags } from "@/lib/settings";
import { checkTag, readTags, withTags, type Tags } from "@/lib/tags";

type ArtifactText = "deploymentId" | "name" | "series" | "category" | "price" | "status" | "scale" | "material" | "highlights" | "imageUrls" | "condition" | "manufacturer" | "figureLine";
export type ArtifactForm = Record<ArtifactText, string> & { inventory: number };

export async function fetchArtifacts() {
  try {
    const db = await getPrisma();
    const [artifacts, tags] = await Promise.all([db.artifact.findMany({ orderBy: { createdAt: "desc" } }), shopTags()]);
    return { success: true, data: withTags(artifacts, tags, new Date()) };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to fetch artifacts." };
  }
}

export async function fetchArtifactById(id: string) {
  try {
    const db = await getPrisma();
    const [artifact, tags] = await Promise.all([db.artifact.findUnique({ where: { id } }), shopTags()]);
    if (!artifact) return { success: false, error: "Artifact not found." };
    return { success: true, data: withTags([artifact], tags, new Date())[0] };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to fetch artifact." };
  }
}

function saveProblem(error: unknown): string {
  return (error as { code?: string })?.code === "P2002" ? "Another figure already has that listing number." : "The figure could not be saved. Please try again.";
}

export async function createArtifact(data: ArtifactForm) {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    const artifact = await db.artifact.create({
      data: {
        deploymentId: data.deploymentId,
        name: data.name,
        series: data.series,
        category: data.category,
        price: data.price,
        status: data.status,
        scale: data.scale,
        material: data.material,
        highlights: data.highlights || "",
        imageUrls: data.imageUrls || "",
        condition: data.condition || "MISB",
        manufacturer: data.manufacturer || "Unknown",
        figureLine: data.figureLine || "",
        inventory: data.inventory ?? 1,
      },
    });
    try { revalidatePath("/collection"); revalidatePath("/admin"); } catch {}
    return { success: true, data: artifact };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: saveProblem(error) };
  }
}

export async function updateArtifact(id: string, data: ArtifactForm) {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    const artifact = await db.artifact.update({
      where: { id },
      data: {
        deploymentId: data.deploymentId,
        name: data.name,
        series: data.series,
        category: data.category,
        price: data.price,
        status: data.status,
        scale: data.scale,
        material: data.material,
        highlights: data.highlights || "",
        imageUrls: data.imageUrls || "",
        condition: data.condition || "MISB",
        manufacturer: data.manufacturer || "Unknown",
        figureLine: data.figureLine || "",
        inventory: data.inventory ?? 1,
      },
    });
    try { revalidatePath("/collection"); revalidatePath("/admin"); } catch {}
    return { success: true, data: artifact };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: saveProblem(error) };
  }
}

/** Takes one figure off the website's stock after she sold on Shopee or in the shop itself. The last one becomes sold out. */
export async function soldOnShopee(id: string): Promise<{ success: boolean; error?: string; note?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  if (typeof id !== "string") return { success: false, error: "That figure could not be found." };
  try {
    const db = await getPrisma();
    // One step in the database, so a website sale at the same moment is still counted
    const { count } = await db.artifact.updateMany({
      where: { id, status: { in: ["AVAILABLE", "LIMITED"] }, inventory: { gt: 0 } },
      data: { inventory: { decrement: 1 } },
    });
    if (count === 0) return { success: false, error: "It’s already sold out on your website, so nothing was changed. If it just sold twice, you may need to refund one buyer." };
    await db.artifact.updateMany({ where: { id, status: { in: ["AVAILABLE", "LIMITED"] }, inventory: { lte: 0 } }, data: { status: "SOLD OUT" } });

    const figure = await db.artifact.findUnique({ where: { id } });
    if (!figure) return { success: true };
    const left = figure.inventory, bts = btsKind(figure.category);
    const paying = await db.orderItem.aggregate({
      _sum: { quantity: true },
      where: { artifactId: figure.deploymentId, order: { status: "PENDING", createdAt: { gte: new Date(Date.now() - HOLD_MINUTES * 60_000) } } },
    });
    const clash = (paying._sum.quantity ?? 0) > left;
    try { revalidatePath("/collection"); revalidatePath("/admin"); } catch {}
    return {
      success: true,
      note: `${figure.name}: one taken off. ${left > 0 ? `${left} left on your website.` : `${bts ? "It" : "She"} now shows as sold out on your website.`}`
        + (clash ? ` Careful: someone started paying for ${bts ? "it" : "her"} on your website in the last ${HOLD_MINUTES} minutes. If that payment goes through, you’ll need to refund one buyer.` : ""),
    };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "The stock may not have changed. Press Refresh and check it before trying again." };
  }
}

export async function deleteArtifact(id: string): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    await db.artifact.delete({
      where: { id },
    });
    await saveTag(id, null);
    try { revalidatePath("/collection"); revalidatePath("/admin"); } catch {}
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "The figure could not be deleted. Please try again." };
  }
}

/** Every tag, also those that have ended, so the shop can use them again */
export async function fetchTagsForAdmin(): Promise<Tags | null> {
  return (await checkAdminAuth()) ? readTags(await readSetting("tags")) : null;
}

/** Hangs a tag on a listing, or takes it off when there is none */
export async function saveTag(id: string, form: { price: string; words: string; until: string } | null): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  if (typeof id !== "string") return { success: false, error: "That listing could not be found." };
  try {
    const { [id]: old, ...others } = readTags(await readSetting("tags"));
    if (form === null) {
      if (old) await saveSetting("tags", others);
      return { success: true };
    }
    const db = await getPrisma();
    const listing = await db.artifact.findUnique({ where: { id }, select: { price: true } });
    if (!listing) return { success: false, error: "That listing could not be found. Press Refresh and try again." };
    const tag = checkTag(form, listing.price, new Date());
    if (typeof tag === "string") return { success: false, error: tag };
    await saveSetting("tags", { ...others, [id]: tag });
    return { success: true };
  } catch (error) {
    console.error("Price tag:", error);
    return { success: false, error: "The tag could not be saved. Please try again." };
  }
}
