import { ApiError } from "./client";
import { backendRequest } from "./backend-action";
import { describeValidationError, type ErrorDetail } from "./error-details";

// The browser never calls the backend itself: every request goes through the
// backendRequest server action, which calls the Express API from the Next.js server.
async function send(method: string, path: string, token: string | null, body?: string | Blob): Promise<Response> {
  let payload: string | FormData | undefined;
  if (body instanceof Blob) {
    payload = new FormData();
    payload.append("file", body);
  } else {
    payload = body;
  }

  let result;
  try {
    result = await backendRequest({ method, path, token, body: payload });
  } catch {
    // The action itself failed, e.g. the network dropped or the upload is over the size limit.
    throw new ApiError("The request couldn't be sent. Check your connection and the file size.", 0);
  }

  const empty = result.status === 204 || result.status === 205 || result.status === 304;
  return new Response(empty ? null : result.body, {
    status: result.status,
    headers: result.contentType ? { "Content-Type": result.contentType } : undefined,
  });
}

const ACCESS_KEY = "auth_access_token";
const REFRESH_KEY = "auth_refresh_token";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export const tokenStore = {
  getAccess: () => (typeof window === "undefined" ? null : localStorage.getItem(ACCESS_KEY)),
  getRefresh: () => (typeof window === "undefined" ? null : localStorage.getItem(REFRESH_KEY)),
  set: (tokens: AuthTokens) => {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

interface Envelope<T> {
  success: boolean;
  data: T;
  meta?: { page: number; pageSize: number; total: number; totalPages: number };
  error?: { code: string; message: string; details?: ErrorDetail[] };
}

async function parse<T>(res: Response): Promise<Envelope<T>> {
  if (res.status === 204) return { success: true, data: undefined as T };
  const body = (await res.json().catch(() => ({}))) as Envelope<T>;
  if (!res.ok || !body.success) {
    // Validation errors carry the useful per-field text in details.
    const detail = body.error?.code === "VALIDATION_ERROR" ? body.error.details?.[0] : undefined;
    const message = detail ? describeValidationError(detail) : body.error?.message;
    throw new ApiError(message ?? `Request failed (${res.status})`, res.status);
  }
  return body;
}

// Refresh tokens are single-use, so concurrent 401s must share one refresh call.
let refreshing: Promise<boolean> | null = null;

function refreshTokens(): Promise<boolean> {
  if (refreshing) return refreshing;
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return Promise.resolve(false);

  refreshing = send("POST", "/auth/refresh", null, JSON.stringify({ refreshToken }))
    .then((r) => parse<AuthTokens>(r))
    .then(({ data }) => {
      tokenStore.set(data);
      return true;
    })
    .catch(() => {
      tokenStore.clear();
      return false;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

function redirectToLogin() {
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
}

// A 401 from these means bad credentials, not an expired token, so don't try to refresh.
const NO_REFRESH_PATHS = new Set(["/auth/login", "/auth/refresh", "/auth/logout", "/auth/change-password"]);

async function request<T>(method: string, path: string, body?: unknown, retry = true): Promise<Envelope<T>> {
  // Files (photos, signatures) are sent as they are; everything else as JSON.
  const payload = body instanceof Blob ? body : body === undefined ? undefined : JSON.stringify(body);
  const res = await send(method, path, tokenStore.getAccess(), payload);

  if (res.status === 401 && retry && !NO_REFRESH_PATHS.has(path)) {
    if (await refreshTokens()) return request<T>(method, path, body, false);
    redirectToLogin();
  }
  return parse<T>(res);
}

/** Fetches a file (e.g. a PDF) with the access token, refreshing it once if it expired. */
async function requestBlob(path: string, retry = true): Promise<Blob> {
  const res = await send("GET", path, tokenStore.getAccess());
  if (res.status === 401 && retry && (await refreshTokens())) return requestBlob(path, false);
  if (!res.ok) {
    await parse(res); // throws an ApiError with the backend's message
  }
  return res.blob();
}

export const backendClient = {
  get: <T>(path: string) => request<T>("GET", path).then((r) => r.data),
  getPage: <T>(path: string) => request<T[]>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}).then((r) => r.data),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body).then((r) => r.data),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body).then((r) => r.data),
  /** Uploads a file as the raw request body. */
  putFile: <T>(path: string, file: Blob) => request<T>("PUT", path, file).then((r) => r.data),
  delete: <T>(path: string) => request<T>("DELETE", path).then((r) => r.data),
  getBlob: requestBlob,
};
