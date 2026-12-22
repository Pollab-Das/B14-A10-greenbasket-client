"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  useEffect(() => {
    const token = sp.get("token");
    const next = sp.get("next") || "/dashboard/overview";
    const err = sp.get("error");
    if (err) { router.replace(`/login?error=${encodeURIComponent(err)}`); return; }
    if (token) {
      localStorage.setItem("gb_token", token);
      sessionStorage.setItem("gb_flash", "Signed in with Google. Google accounts start as customers; use a manager account for store actions.");
      router.replace(next.startsWith("/") ? next : "/dashboard/overview");
    } else {
      router.replace("/login?error=Google+sign-in+failed.");
    }
  }, [router, sp]);
  return <div style={{minHeight:"60vh",display:"grid",placeItems:"center",fontFamily:"sans-serif"}}>Signing you in…</div>;
}

export default function GoogleAuthLanding() {
  return <Suspense fallback={<div style={{minHeight:"60vh",display:"grid",placeItems:"center",fontFamily:"sans-serif"}}>Signing you in…</div>}><Inner /></Suspense>;
}
