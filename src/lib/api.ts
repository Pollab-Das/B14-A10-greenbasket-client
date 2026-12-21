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

export function clearToken() {
  if (typeof window !== "undefined") localStorage.removeItem("gb_token");
}

export async function apiFetch(path: string, method = "GET", body?: unknown): Promise<any> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(apiPath(path), {
      method,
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
    if (res.status === 429) throw new Error(data.error || "Too many requests. Please wait a moment and try again.");
    if (res.status >= 500) throw new Error(data.error || "Server is temporarily unavailable. Please try again.");
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
