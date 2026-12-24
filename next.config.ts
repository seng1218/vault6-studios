import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets OpenNext bundle the Cloudflare Workers build of Prisma. Without this the
  // site deploys, but every database call fails.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
};

export default nextConfig;
