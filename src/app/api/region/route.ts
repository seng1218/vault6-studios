import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Cloudflare sets cf-ipcountry on every request
export function GET(req: NextRequest) {
  return NextResponse.json({ country: req.headers.get("cf-ipcountry") ?? "MY" });
}
