import { NextRequest, NextResponse } from "next/server";
import { apiPath } from "@/lib/api";


export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state") || "/dashboard/overview";
  const error = req.nextUrl.searchParams.get("error");
  const origin = req.nextUrl.origin;
  if (error || !code) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error || "Google sign-in was cancelled.")}`);
  }
  try {
    const r = await fetch(apiPath("/api/auth/google/exchange"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redirectUri: `${origin}/api/auth/callback/google` }),
      cache: "no-store",
    });
    const data = await r.json();
    if (!r.ok || !data.token) {
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(data.error || "Google sign-in failed.")}`);
    }
    const next = state.startsWith("/") ? state : "/dashboard/overview";
    const url = new URL(`${origin}/auth/google`);
    url.searchParams.set("token", data.token);
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  } catch (e: any) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(e.message || "Google sign-in failed.")}`);
  }
}
