import type { NextConfig } from "next";

// Sent with every page. public/_headers does the same for pictures, fonts and scripts.
const headers = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A page loaded ahead (components/page-lights.tsx) is thrown away after 30 seconds, so stock stays fresh
  experimental: { staleTimes: { static: 30 } },
  // One address for search engines. Payment messages to /api must arrive without a detour.
  redirects: async () => [{
    source: "/:path((?!api/).*)",
    has: [{ type: "host", value: "vault6studios.com" }],
    destination: "https://www.vault6studios.com/:path",
    permanent: true,
  }],
  headers: async () => [{ source: "/:path*", headers }],
  // Lets OpenNext bundle the Cloudflare Workers build of Prisma. Without this the
  // site deploys, but every database call fails.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
};

export default nextConfig;
