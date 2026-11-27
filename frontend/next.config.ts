import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image.
  output: "standalone",
  experimental: {
    // Uploads pass through a server action. Keep this above the backend's MAX_UPLOAD_BYTES (2 MB).
    serverActions: { bodySizeLimit: "5mb" },
  },
  // Server action arguments include passwords and tokens, so don't log the calls.
  logging: { serverFunctions: false },
};

export default nextConfig;
