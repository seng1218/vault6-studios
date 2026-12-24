import { NextRequest, NextResponse } from "next/server";
import { isAdminToken } from "@/lib/admin-session";

// Lightweight member token check — structural + expiry only.
// Full HMAC verification happens in getMemberId() (lib/member-session.ts).
function isMemberTokenStructurallyValid(token: string): boolean {
  try {
    const parts = token.split(":");
    if (parts.length !== 3) return false;
    const [_userId, expStr, sigHex] = parts;
    const exp = parseInt(expStr);
    if (isNaN(exp) || Date.now() / 1000 > exp) return false;
    if (sigHex.length !== 64) return false; // SHA-256 hex = 64 chars
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin protection ──────────────────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    const adminKey = process.env.ADMIN_OMNI_KEY ?? "";
    if (!adminKey) return NextResponse.next();

    const session = request.cookies.get("v6_admin_session");
    if (!session?.value) return NextResponse.next();

    const valid = await isAdminToken(adminKey, session.value);
    if (!valid) {
      const res = NextResponse.redirect(new URL("/admin", request.url));
      res.cookies.delete("v6_admin_session");
      return res;
    }
    return NextResponse.next();
  }

  // ── Member protection ─────────────────────────────────────────────────────
  if (pathname.startsWith("/member")) {
    const session = request.cookies.get("v6_member_session");
    if (!session?.value || !isMemberTokenStructurallyValid(session.value)) {
      const res = NextResponse.redirect(new URL(`/login?next=${pathname}`, request.url));
      res.cookies.delete("v6_member_session");
      res.cookies.delete("v6_member_name");
      return res;
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/member", "/member/:path*"],
};
