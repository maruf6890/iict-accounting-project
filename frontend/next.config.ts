import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4100";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image.
  output: "standalone",
  // The Docker build sets this until the existing type errors are cleaned up;
  // local `npm run build` still type-checks.
  typescript: { ignoreBuildErrors: process.env.SKIP_TYPECHECK === "1" },
  // Forward /api/v1/* to the Express backend. Other /api/* paths still hit
  // the local mock route handlers for modules the backend doesn't cover yet.
  // Rewrites are resolved at build time, so BACKEND_URL must be set then.
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${BACKEND_URL}/api/v1/:path*` },
      // Uploaded photos and signatures are stored and served by the backend.
      { source: "/uploads/:path*", destination: `${BACKEND_URL}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
