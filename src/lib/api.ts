const configuredApiUrl = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://b14-a10-greenbasket-server.onrender.com/api"
).replace(/\/+$/, "");

export const API_BASE = configuredApiUrl.endsWith("/api")
  ? configuredApiUrl.slice(0, -4)
  : configuredApiUrl;

export function apiPath(path: string): string {
  const suffix = path.startsWith("/api/") ? path.slice(4) : path;
  return `${API_BASE}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("gb_token");
}

export async function apiFetch(
  path: string,
  method = "GET",
  body?: unknown
): Promise<any> {
  const token = getToken();
  const res = await fetch(apiPath(path), {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
