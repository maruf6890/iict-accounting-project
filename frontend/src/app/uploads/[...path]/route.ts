import { BACKEND_URL } from "@/lib/api/backend-url";

// Profile photos and signatures are stored by the backend. <img> tags can't call a
// server action, so this route fetches the file from the backend for them.
const FOLDERS = new Set(["profile-photos", "signatures"]);
const FILE_NAME = /^[\w-]+\.(png|jpg|webp)$/;

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const [folder, file] = path;
  if (path.length !== 2 || !FOLDERS.has(folder) || !FILE_NAME.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  const res = await fetch(`${BACKEND_URL}/uploads/${folder}/${file}`, { cache: "no-store" }).catch(() => null);
  if (!res) return new Response("Can't reach the backend server", { status: 502 });
  if (!res.ok) return new Response("Not found", { status: res.status });

  return new Response(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      // File names are random and never reused, so they can be cached for good.
      "Cache-Control": "public, max-age=2592000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
