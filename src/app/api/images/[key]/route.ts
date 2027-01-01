import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { pictureEnding } from "@/lib/pictures";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const bucket = env.R2_BUCKET;

    if (!bucket) {
      return NextResponse.json({ error: "Not configured" }, { status: 503 });
    }

    const { key } = await params;
    const object = await bucket.get(key);

    if (!object) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    // Anything that isn't a plain picture is only ever downloaded, never opened as a page of this site
    if (!pictureEnding(headers.get("Content-Type"))) {
      headers.set("Content-Type", "application/octet-stream");
      headers.set("Content-Disposition", "attachment");
    }
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    return new Response(object.body, { headers });
  } catch (error) {
    console.error("Image fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch image" }, { status: 500 });
  }
}
