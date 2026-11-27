"use server";

import { headers } from "next/headers";
import { BACKEND_URL } from "./backend-url";

const API_ROOT = `${BACKEND_URL}/api/v1`;
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

export interface BackendRequest {
  method: string;
  /** Path below /api/v1, e.g. /budgets?page=1 */
  path: string;
  token?: string | null;
  /** A JSON string, or FormData with a "file" field for uploads. */
  body?: string | FormData;
}

export interface BackendResponse {
  status: number;
  contentType: string;
  body: Uint8Array<ArrayBuffer>;
}

// Failures are returned rather than thrown: Next.js hides thrown error messages in production.
function failure(status: number, message: string): BackendResponse {
  const json = JSON.stringify({ success: false, error: { code: "PROXY_ERROR", message } });
  return { status, contentType: "application/json", body: new TextEncoder().encode(json) };
}

/** Calls the Express backend from the Next.js server. */
export async function backendRequest({ method, path, token, body }: BackendRequest): Promise<BackendResponse> {
  // Anyone can invoke a server action with any arguments, so never let `path` leave the API.
  const url = path.startsWith("/") ? new URL(`${API_ROOT}${path}`) : null;
  if (!url || !url.href.startsWith(`${new URL(API_ROOT).href}/`) || !METHODS.includes(method)) {
    return failure(400, "Invalid API request");
  }

  const incoming = await headers();
  const outgoing = new Headers();
  if (token) outgoing.set("Authorization", `Bearer ${token}`);
  // The backend rate-limits and logs sign-ins by client address and browser.
  for (const name of ["x-forwarded-for", "user-agent"]) {
    const value = incoming.get(name);
    if (value) outgoing.set(name, value);
  }

  let payload: string | ArrayBuffer | undefined;
  if (typeof body === "string") {
    outgoing.set("Content-Type", "application/json");
    payload = body;
  } else if (body) {
    const file = body.get("file");
    if (!(file instanceof Blob)) return failure(400, "No file to upload");
    outgoing.set("Content-Type", file.type || "application/octet-stream");
    payload = await file.arrayBuffer();
  }

  try {
    const res = await fetch(url, { method, headers: outgoing, body: payload, cache: "no-store", redirect: "manual" });
    return {
      status: res.status,
      contentType: res.headers.get("content-type") ?? "",
      body: new Uint8Array(await res.arrayBuffer()),
    };
  } catch (err) {
    console.error(`Backend request failed: ${method} ${url.pathname}`, err);
    return failure(502, "Can't reach the backend server");
  }
}
