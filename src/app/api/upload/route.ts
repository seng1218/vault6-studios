import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { pictureEnding } from "@/lib/pictures";

export async function POST(request: Request) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: "Admin session expired. Please sign in again." }, { status: 401 });
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const bucket = env.R2_BUCKET;

    if (!bucket) {
      return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (files.some((file) => !(file instanceof File) || !pictureEnding(file.type))) {
      return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF or AVIF photos can be added. Nothing was uploaded." }, { status: 415 });
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      const key = `${Date.now()}-${Math.random().toString(36).slice(2)}.${pictureEnding(file.type)}`;
      const arrayBuffer = await file.arrayBuffer();

      await bucket.put(key, arrayBuffer, {
        httpMetadata: { contentType: file.type },
      });

      uploadedUrls.push(`/api/images/${key}`);
    }

    return NextResponse.json({ urls: uploadedUrls });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload files" }, { status: 500 });
  }
}
