const configuredApiUrl = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://b14-a10-greenbasket-server.onrender.com/api"
).replace(/\/+$/, "");

export const API_BASE = `${configuredApiUrl.replace(/(?:\/api)+$/, "")}/api`;

export function apiPath(path: string): string {
  const suffix = path.replace(/^\/?api(?=\/|$)/, "");
  return `${API_BASE}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("gb_token");
}

const _inflightGet = new Map<string, Promise<any>>();
const _getCache = new Map<string, { at: number; data: any }>();
let _auth429Until = 0;
const AUTH_TTL = 15000;

export function clearAuthCache() {
  _getCache.delete("GET:/api/auth");
  _inflightGet.delete("GET:/api/auth");
}

export function setToken(token: string) {
  if (typeof window !== "undefined") localStorage.setItem("gb_token", token);
  clearAuthCache();
}

export function clearToken() {
  if (typeof window !== "undefined") localStorage.removeItem("gb_token");
  clearAuthCache();
}

export async function apiFetch(path: string, method = "GET", body?: unknown): Promise<any> {
  const m = method.toUpperCase();
  const isAuthGet = m === "GET" && path === "/api/auth";
  const key = `${m}:${path}`;
  if (isAuthGet) {
    const now = Date.now();
    if (now < _auth429Until) return _getCache.get(key)?.data ?? { user: null };
    const cached = _getCache.get(key);
    if (cached && now - cached.at < AUTH_TTL) return cached.data;
    const inflight = _inflightGet.get(key);
    if (inflight) return inflight;
  }

  const run = (async () => {
    const token = getToken();
    let res: Response;
    try {
      res = await fetch(apiPath(path), {
        method: m,
        headers: {
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error("Network error. Please check your connection and try again.");
    }
    const text = await res.text();
    let data: any = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = text ? { error: text.slice(0, 180) } : {}; }
    if (!res.ok) {
      if (res.status === 401) { clearToken(); throw new Error(data.error || "Your session expired. Please log in again."); }
      if (res.status === 403) {
        const msg = String(data.error || "");
        if (/manager|store/i.test(msg)) throw new Error("This action needs a store manager account. Google sign-in creates customer accounts by default, so use a manager email/password account or ask an admin to assign the store manager role.");
        throw new Error(msg || "You don't have permission for this action.");
      }
      if (res.status === 429) {
        if (isAuthGet) {
          _auth429Until = Date.now() + 30000;
          return _getCache.get(key)?.data ?? { user: null };
        }
        throw new Error(data.error || "Too many requests. Please wait a moment and try again.");
      }
      if (res.status >= 500) throw new Error(data.error || "Server is temporarily unavailable. Please try again.");
      throw new Error(data.error || "Something went wrong. Please try again.");
    }
    if (isAuthGet) _getCache.set(key, { at: Date.now(), data });
    return data;
  })();

  if (isAuthGet) {
    _inflightGet.set(key, run);
    try { return await run; } finally { _inflightGet.delete(key); }
  }
  return run;
}
