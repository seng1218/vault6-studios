"use server";

import { getPrisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";

type ArtifactText = "deploymentId" | "name" | "series" | "category" | "price" | "status" | "scale" | "material" | "highlights" | "imageUrls" | "condition" | "manufacturer" | "figureLine";
export type ArtifactForm = Record<ArtifactText, string> & { inventory: number };

export async function fetchArtifacts() {
  try {
    const db = await getPrisma();
    const artifacts = await db.artifact.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: artifacts };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "Failed to fetch artifacts." };
  }
}

export async function fetchArtifactById(id: string) {
  try {
    const db = await getPrisma();
    const artifact = await db.artifact.findUnique({
      where: { id },
    });
    if (!artifact) return { success: false, error: "Artifact not found." };
    return { success: true, data: artifact };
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

export async function deleteArtifact(id: string): Promise<{ success: boolean; error?: string }> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    await db.artifact.delete({
      where: { id },
    });
    try { revalidatePath("/collection"); revalidatePath("/admin"); } catch {}
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, error: "The figure could not be deleted. Please try again." };
  }
}
