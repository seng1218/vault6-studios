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
  headers: async () => [{ source: "/:path*", headers }],
  // Lets OpenNext bundle the Cloudflare Workers build of Prisma. Without this the
  // site deploys, but every database call fails.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
};

export default nextConfig;
