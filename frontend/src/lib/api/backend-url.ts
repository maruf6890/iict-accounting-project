// Server-only: where the Express backend is reachable from the Next.js server.
// Read at runtime, so changing BACKEND_URL needs a restart but no rebuild.
export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4100").replace(/\/+$/, "");
