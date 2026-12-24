import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { checkAdminAuth } from "@/app/actions/auth-actions";

export async function GET() {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: "Admin session expired. Please sign in again." }, { status: 401 });
  }

  const diagnostics: Record<string, unknown> = {};
  try {
    diagnostics.step = "getCloudflareContext";
    const { env } = await getCloudflareContext({ async: true });
    diagnostics.hasEnv = !!env;
    diagnostics.hasDB = !!env.DB;
    diagnostics.dbType = typeof env.DB;

    diagnostics.step = "PrismaD1";
    const adapter = new PrismaD1(env.DB!);

    diagnostics.step = "PrismaClient";
    const prisma = new PrismaClient({ adapter });

    diagnostics.step = "query";
    const count = await prisma.artifact.count();
    return NextResponse.json({ ok: true, count, diagnostics });
  } catch (e) {
    const err = e as Error & { cause?: Error };
    return NextResponse.json({
      ok: false,
      failedAt: diagnostics.step,
      diagnostics,
      error: err?.message,
      cause: err?.cause?.message,
    }, { status: 500 });
  }
}
