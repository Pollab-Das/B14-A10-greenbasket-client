"use client";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout, ShoppingBasket, Search, Menu, X, ChevronDown, MapPin, Clock, Star, Heart, Plus, Minus,
  ArrowRight, ArrowUpRight, Leaf, Truck, ShieldCheck, BadgePercent, Store, LayoutDashboard, LogOut,
  User, Check, Send, Sparkles, Bot, SlidersHorizontal, Flame, PackageCheck, CreditCard,
  Banknote, Timer, Quote, Eye, EyeOff, ClipboardList, TriangleAlert, SearchX, RotateCcw, Wheat as Grain, Sun, Moon, Carrot, Apple, Milk, Croissant, Fish, Coffee, SprayCan, Phone, Mail, ChefHat,
} from "lucide-react";
import { Avatar, Countdown, Counter, EASE, Empty, Logo, Pill, ProductCard, ProductSkeletons, Reveal, SectionHead, Spinner, Stars, WordReveal, btnGhost, btnLime, btnPrimary, dateOf, input, label, money, pctOff, priceOf } from "./ui";
import Dashboard, { CATEGORIES } from "./Dashboard";
import { apiFetch, clearToken, setToken } from "../lib/api";

const PX = (id: number, w = 1400) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const SLIDES = [
  { kicker: "Harvest Lane · Dhanmondi", a: "The market,", b: "without", c: "the morning crowd.",
    copy: "Vegetables sorted at dawn in Bogura and Jessore, weighed to your order in Dhanmondi, and at your door before the tea goes cold.",
    img: PX(9705821), chip: ["Deshi Tomatoes", "৳95 / kg", "21% off today"], stat: "38 min", statLabel: "average delivery" },
  { kicker: "Roots & Grains · Banani", a: "Sourdough still", b: "warm", c: "at your door.",
    copy: "A thirty-hour ferment that leaves the oven at six in the morning. Order the early slot and it genuinely arrives warm — we've checked.",
    img: PX(264636), chip: ["Country Sourdough", "৳279 / 650 g", "Baked 6:00 am"], stat: "6:00 am", statLabel: "first bake, daily" },
  { kicker: "FreshPort Pantry · Mirpur", a: "Honey from the", b: "Sundarbans,", c: "rice from the field.",
    copy: "Dry goods bought straight from the people who produce them, which is why the honey crystallises in the jar exactly as it should.",
    img: PX(5473228), chip: ["Sundarban Honey", "৳649 / 500 g", "Raw & unheated"], stat: "4.9 ★", statLabel: "from 12,400 baskets" },
];
const CAT_ICONS: any = { Vegetables: Carrot, Fruits: Apple, "Dairy & Eggs": Milk, Bakery: Croissant, Pantry: Grain, "Meat & Fish": Fish, Beverages: Coffee, Household: SprayCan };
const TESTIMONIALS = [
  { quote: "I used to lose Saturday morning to Kawran Bazar. Now Rahat at Harvest Lane sends tomatoes better than the ones I picked myself, and I get the morning back.", name: "Ayesha Rahman", where: "Dhanmondi · orders weekly", img: "https://randomuser.me/api/portraits/women/65.jpg" },
  { quote: "The AI assistant planned a biryani for four and got the quantities exactly right. No leftover rice mountain, no second trip for lemons.", name: "Imran Hossain", where: "Banani", img: "https://randomuser.me/api/portraits/men/12.jpg" },
  { quote: "As a store manager I finally know my stock before my customers do. Low-stock warnings alone have saved us a dozen apologetic phone calls a week.", name: "Farhana Islam", where: "Roots & Grains, Banani", img: "https://randomuser.me/api/portraits/women/44.jpg" },
  { quote: "Cash on delivery, eggs checked at the door, rider in forty minutes through Uttara traffic. That is simply how grocery shopping should work.", name: "Sabina Yeasmin", where: "Uttara", img: "https://randomuser.me/api/portraits/women/26.jpg" },
];
const uniqueStores = (arr: any[]) => Array.from(new Map((arr || []).map((s: any) => [s.id, s])).values());
const XIcon = ({ className = "w-4 h-4" }: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);
const Instagram = ({ className = "w-4 h-4" }: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></svg>
);
const Facebook = ({ className = "w-4 h-4" }: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M14 8.5V6.8c0-.8.5-1 1-1h3V2h-4.2C10.5 2 9.5 4.4 9.5 6.6v1.9H7V13h2.5v9H14v-9h3.2l.5-4.5z" /></svg>
);
const Youtube = ({ className = "w-4 h-4" }: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M22.5 7.2a3 3 0 0 0-2.1-2.1C18.6 4.6 12 4.6 12 4.6s-6.6 0-8.4.5A3 3 0 0 0 1.5 7.2 31 31 0 0 0 1 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.8.5 8.4.5 8.4.5s6.6 0 8.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23 12a31 31 0 0 0-.5-4.8zM9.8 15.5v-7l6 3.5z" /></svg>
);

export default function GreenBasket({ page = "home", id, section, result }: any) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [splash, setSplash] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [catCounts, setCatCounts] = useState<any>({});
  const [cart, setCart] = useState<any[]>([]);
  const [wish, setWish] = useState<number[]>([]);
  const [dash, setDash] = useState<any>(null);
  const [dashLoading, setDashLoading] = useState(true);
  const [toast, setToast] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tab, setTab] = useState(section || "overview");
  // home
  const [slide, setSlide] = useState(0);
  const [homeCat, setHomeCat] = useState("All");
  const [testi, setTesti] = useState(0);
  const [heroSearch, setHeroSearch] = useState("");
  const [newsletter, setNewsletter] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [nextParam, setNextParam] = useState<string | null>(null);
  // shop
  const [filters, setFilters] = useState<any>({ q: "", category: "All", store: "All", maxPrice: 2000, offers: false, inStock: false, minRating: 0, sort: "newest" });
  const [shop, setShop] = useState<any>({ products: [], total: 0, pages: 1 });
  const [shopPage, setShopPage] = useState(1);
  const [shopLoading, setShopLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // details
  const [detail, setDetail] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const [thumb, setThumb] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: "" });
  // auth
  const [form, setForm] = useState<any>({ name: "", email: "", password: "", photoUrl: "", role: "customer", storeName: "", area: "" });
  const [busy, setBusy] = useState("");
  const [forgot, setForgot] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [showPw, setShowPw] = useState(false);
  // payment + AI
  const [payment, setPayment] = useState<any>(null);
  const [paymentError, setPaymentError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Hello, I'm Basket — your grocery assistant. Ask me to plan a weekly shop, size up a biryani for four, find a swap for something sold out, or hunt down today's best offers." }]);
  const chatEnd = useRef<HTMLDivElement>(null);

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const heroY = useTransform(scrollY, [0, 700], [0, 70]);
  const heroRotate = useTransform(scrollY, [0, 700], [0, 3]);

  const notify = useCallback((msg: string, type = "success") => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => setToast((t: any) => (t && Date.now() - t.id >= 3400 ? null : t)), 3500);
  }, []);
  const call = useCallback(
    (path: string, method = "GET", body?: any) => apiFetch(path, method, body),
    []
  );
  const loadDash = useCallback(async () => {
    try { setDash(await call("/api/dashboard")); } catch { /* handled by guard */ } finally { setDashLoading(false); }
  }, [call]);
  const refreshAll = useCallback(async () => {
    const [p] = await Promise.all([call("/api/products"), loadDash()]);
    setProducts(p.products); setStores(uniqueStores(p.stores)); setCatCounts(p.categoryCounts);
  }, [call, loadDash]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextParam(params.get("next"));
    if (page === "shop") setFilters((f: any) => ({ ...f, q: params.get("q") || "", category: params.get("category") || "All",
      store: params.get("store") || "All", offers: params.get("offers") === "1" }));
    const flash = sessionStorage.getItem("gb_flash");
    if (flash) { sessionStorage.removeItem("gb_flash"); setTimeout(() => notify(flash), 350); }
    if (!sessionStorage.getItem("gb_splash") && page === "home") {
      sessionStorage.setItem("gb_splash", "1"); setSplash(true); setTimeout(() => setSplash(false), 1500);
    }
    (async () => {
      try {
        const [p, a] = await Promise.all([call("/api/products"), call("/api/auth")]);
        setProducts(p.products); setStores(uniqueStores(p.stores)); setCatCounts(p.categoryCounts);
        setUser(a.user);
        if (a.user) { const c = await call("/api/cart"); setCart(c.cart); setWish(c.wishlist); }
      } catch (e) { notify((e as Error).message, "error"); }
      finally { setLoading(false); setAuthReady(true); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { // hero slider (home only)
    if (page !== "home") return;
    const t = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [page]);

  useEffect(() => { // advanced shop query — search, filters, sort and pagination run on the server
    if (page !== "shop") return;
    setShopLoading(true);
    const t = setTimeout(async () => {
      const q = new URLSearchParams({ page: String(shopPage), pageSize: "8", sort: filters.sort });
      if (filters.q) q.set("q", filters.q);
      if (filters.category !== "All") q.set("category", filters.category);
      if (filters.store !== "All") q.set("store", filters.store);
      if (filters.maxPrice < 2000) q.set("maxPrice", String(filters.maxPrice));
      if (filters.offers) q.set("offers", "1");
      if (filters.inStock) q.set("inStock", "1");
      if (filters.minRating) q.set("minRating", String(filters.minRating));
      try { setShop(await call(`/api/products?${q}`)); } catch (e) { notify((e as Error).message, "error"); }
      finally { setShopLoading(false); }
    }, 220);
    return () => clearTimeout(t);
  }, [page, filters, shopPage, call, notify]);

  useEffect(() => { // private routes: wait for the session, then redirect with a return path
    if (!authReady) return;
    if (page === "details") {
      if (!user) router.replace(`/login?next=${encodeURIComponent(`/products/${id}`)}`);
      else call(`/api/products?id=${id}`).then(setDetail).catch((e: any) => notify(e.message, "error"));
    }
    if (page === "dashboard") {
      if (!user) router.replace(`/login?next=${encodeURIComponent(`/dashboard/${section || "overview"}`)}`);
      else {
        if ((["managers", "transactions", "platform"].includes(tab) && user.role !== "admin") ||
            (["store", "add-product"].includes(tab) && user.role !== "manager")) setTab("overview");
        loadDash();
      }
    }
    if ((page === "login" || page === "register") && user) router.replace("/dashboard/overview");
    const oauthErr = new URLSearchParams(window.location.search).get("error");
    if (oauthErr && (page === "login" || page === "register")) { setTimeout(() => notify(oauthErr, "error"), 350); window.history.replaceState(null, "", window.location.pathname + (nextParam ? `?next=${encodeURIComponent(nextParam)}` : "")); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, page, id]);

  useEffect(() => { // payment callback pages
    if (page !== "payment") return;
    const params = new URLSearchParams(window.location.search);
    const group = params.get("group") || "";
    const sessionId = params.get("session_id") || params.get("sessionId") || "";
    if (!group && !sessionId) { setPaymentError("This callback didn't include a payment session, so there's nothing to confirm."); return; }
    let cancelled = false;
    const paid = (r: any) => Array.isArray(r?.orders) && r.orders.length > 0 && r.orders.every((o: any) => String(o.paymentStatus || o.status || "").toLowerCase() === "paid");
    const pending = (r: any) => Array.isArray(r?.orders) && r.orders.some((o: any) => ["unpaid", "pending", ""].includes(String(o.paymentStatus || o.status || "").toLowerCase()));
    (async () => {
      try {
        let r: any = null;
        if (group && sessionId) {
          for (let i = 0; i < 3 && !cancelled; i++) {
            r = await call('/api/orders/stripe-status?group=' + encodeURIComponent(group) + '&session_id=' + encodeURIComponent(sessionId));
            if (cancelled) return;
            setPayment(r);
            if (paid(r) || !pending(r)) break;
            if (i < 2) await new Promise(res => setTimeout(res, 2000));
          }
        } else {
          r = await call('/api/orders', 'POST', { action: 'payment-callback', group, sessionId, result });
          if (cancelled) return;
          setPayment(r);
        }
        if (cancelled) return;
        if (result === 'success' || paid(r)) {
          setCart([]);
          try { const c = await call('/api/cart'); setCart(c.cart || []); setWish(c.wishlist || []); } catch {}
        }
        try { await loadDash(); } catch {}
        try { const fresh = await call('/api/products'); setProducts(fresh.products || []); setStores(uniqueStores(fresh.stores || [])); } catch {}
      } catch (e: any) { if (!cancelled) setPaymentError(e.message); }
    })();
    return () => { cancelled = true; };
  }, [page, result, call, loadDash]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, aiBusy, aiOpen]);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    try { const t = localStorage.getItem("gb_theme"); const d = t === "dark"; setTheme(d ? "dark" : "light"); document.documentElement.classList.toggle("dark", d); document.documentElement.style.colorScheme = d ? "dark" : "light"; } catch {}
  }, []);

  const cartCount = cart.reduce((a, i) => a + i.qty, 0);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("gb_theme", next); } catch {}
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next === "dark" ? "dark" : "light";
  }
  function requireLogin(next?: string) {
    sessionStorage.setItem("gb_flash", "Log in first and we'll bring you straight back.");
    router.push(`/login?next=${encodeURIComponent(next || window.location.pathname + window.location.search)}`);
  }
  async function addToCart(p: any, n = 1, quiet = false) {
    if (!user) return requireLogin();
    try {
      const r = await call("/api/cart", "POST", { productId: p.id, qty: n });
      setCart(r.cart); setWish(r.wishlist);
      if (!quiet) notify(r.capped ? `That's all the ${p.name} in stock — it's in your basket.` : `${p.name} added to your basket.`);
      return true;
    } catch (e) { notify((e as Error).message, "error"); return false; }
  }
  async function toggleWish(p: any) {
    if (!user) return requireLogin();
    try { const r = await call("/api/cart", "POST", { action: "wishlist", productId: p.id }); setWish(r.wishlist);
      notify(r.wishlist.includes(p.id) ? `${p.name} saved to your wishlist.` : `${p.name} removed from your wishlist.`); }
    catch (e) { notify((e as Error).message, "error"); }
  }
  function logout() {
    clearToken(); setUser(null); setCart([]); setWish([]); setProfileOpen(false);
    sessionStorage.setItem("gb_flash", "You're logged out. The shelves will keep.");
    router.push("/");
  }
  function goTab(k: string) { setTab(k); window.history.pushState(null, "", `/dashboard/${k}`); window.scrollTo({ top: 0, behavior: "smooth" }); if (["overview", "orders", "store", "transactions", "managers", "platform"].includes(k)) loadDash(); }

  async function sendAI(text?: string) {
    const message = (text ?? aiInput).trim();
    if (!message || aiBusy) return;
    setAiInput(""); setAiOpen(true);
    const history = messages.slice(-6);
    setMessages(m => [...m, { role: "user", text: message }]); setAiBusy(true);
    try {
      const r = await call("/api/ai", "POST", { message, history });
      const answer = String(r?.answer || "").trim();
      if (!answer) throw new Error("Basket AI returned an empty answer.");
      setMessages(m => [...m, { role: "ai", text: answer, productIds: r.productIds, source: r.source }]);
    } catch (e: any) {
      const msg = String(e?.message || "");
      const reply = /429|rate|quota|limit/i.test(msg)
        ? "Basket AI is rate-limited/quota-limited right now. Please wait a moment and try again."
        : /busy|unavailable|unconfigured|not configured|service/i.test(msg)
        ? "Basket AI is taking a short break. Please try again in a moment."
        : /network|fetch|failed to fetch/i.test(msg)
        ? "Basket AI couldn't connect right now. Check your connection and retry."
        : "Basket AI is unavailable right now. Please try again shortly.";
      setMessages(m => [...m, { role: "ai", text: reply }]);
    } finally { setAiBusy(false); }
  }
  const openAI = (q?: string) => { setAiOpen(true); if (q) setTimeout(() => sendAI(q), 250); };

  async function finishAuth(r: any, message: string) {
    setToken(r.token); setUser(r.user);
    const next = new URLSearchParams(window.location.search).get("next");
    sessionStorage.setItem("gb_flash", message);
    router.push(next && next.startsWith("/") ? next : "/dashboard/overview");
  }
  async function doLogin(email: string, password: string) {
    setBusy("auth");
      try { const r = await call("/api/auth", "POST", { action: "login", email, password });
        const roleNote = r.user?.role === "manager" ? "" : " You're signed in as a customer account.";
        await finishAuth(r, `Welcome back, ${r.user.name.split(" ")[0]}.${roleNote}`); }
    catch (e) { notify((e as Error).message, "error"); } finally { setBusy(""); }
  }

  /* ---------------- Navbar ---------------- */
  const nav = () => {
    const links = [["/", "Home", page === "home"], ["/shop", "Shop", page === "shop" || page === "details"],
      ...(user ? [["/dashboard/overview", "Dashboard", false]] : [])] as any[];
    return (
      <header className="sticky top-0 z-40">
        <div className="bg-forest text-cream text-[11px] font-bold overflow-hidden">
          <motion.div className="flex w-max py-2" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 34, repeat: Infinity, ease: "linear" }}>
            {[0, 1].map(k => <div key={k} className="flex shrink-0">
              {["Free delivery over ৳1,500 per store", "FRESH10 — 10% off orders over ৳500", "Sourdough out of the oven at 6:00 am", "Cash on delivery or SSLCommerz", "Vegetables sorted this morning, never cold-stored"].map(t => (
                <span key={t} className="flex items-center gap-2 px-7 whitespace-nowrap"><Sprout className="w-3.5 h-3.5 text-lime" />{t}</span>))}
            </div>)}
          </motion.div>
        </div>
        <div className="bg-cream/90 backdrop-blur-xl border-b border-forest/8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center gap-3">
            <Logo />
            <nav className="hidden md:flex items-center gap-1 ml-8 bg-white/70 border border-forest/8 rounded-full p-1">
              {links.map(([href, l, active]) => (
                <Link key={href} href={href} className={`relative px-5 py-2 rounded-full text-sm font-extrabold transition-colors ${active ? "text-lime" : "text-forest/65 hover:text-forest"}`}>
                  {active && <motion.span layoutId="nav-pill" transition={{ type: "spring", stiffness: 360, damping: 30 }} className="absolute inset-0 bg-forest rounded-full" />}
                  <span className="relative">{l}</span></Link>))}
            </nav>
            <div className="flex items-center gap-2 ml-auto">
              <Link href="/shop" aria-label="Search" className="w-10 h-10 hidden sm:grid place-items-center rounded-full hover:bg-white text-forest transition"><Search className="w-5 h-5" /></Link>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => openAI()}
                className="hidden sm:inline-flex items-center gap-1.5 bg-lime text-forest text-xs font-extrabold px-4 py-2.5 rounded-full shadow-sm">
                <Sparkles className="w-4 h-4" /> Basket AI</motion.button>
              <button onClick={toggleTheme} aria-label="Toggle theme" title={theme === "dark" ? "Light mode" : "Dark mode"}
                className="w-10 h-10 grid place-items-center rounded-full border border-forest/12 bg-white/80 text-forest hover:bg-white transition-colors">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <Link href={user ? "/dashboard/cart" : "/login?next=/dashboard/cart"} aria-label="My cart"
                className="relative w-11 h-11 grid place-items-center rounded-full bg-forest text-lime shadow-lg shadow-forest/25 hover:bg-moss transition-colors">
                <ShoppingBasket className="w-5 h-5" />
                <AnimatePresence>{cartCount > 0 && (
                  <motion.span key={cartCount} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 450, damping: 13 }}
                    className="absolute -top-1.5 -right-1.5 bg-tomato text-white text-[10px] font-extrabold min-w-5 h-5 px-1 grid place-items-center rounded-full border-2 border-cream">{cartCount}</motion.span>)}
                </AnimatePresence>
              </Link>
              {!authReady ? <div className="w-24 h-10 rounded-full bg-parchment animate-pulse hidden md:block" />
              : user ? (
                <div className="relative">
                  <button onClick={() => setProfileOpen(o => !o)} className="flex items-center gap-1.5 rounded-full hover:bg-white p-1 pr-2 transition">
                    <Avatar user={user} size="w-10 h-10" />
                    <span className="hidden lg:block text-left leading-none"><span className="block text-[13px] font-extrabold text-forest">{user.name.split(" ")[0]}</span>
                      <span className="block text-[9px] font-extrabold tracking-widest uppercase text-leaf mt-0.5">{user.role === "manager" ? "Store manager" : user.role}</span></span>
                    <motion.span animate={{ rotate: profileOpen ? 180 : 0 }}><ChevronDown className="w-4 h-4 text-forest/50" /></motion.span>
                  </button>
                  <AnimatePresence>{profileOpen && (
                    <motion.div initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className="absolute right-0 top-[calc(100%+10px)] w-72 bg-white rounded-[24px] shadow-2xl shadow-forest/20 border border-forest/8 p-2.5 z-50 origin-top-right">
                      <div className="flex items-center gap-3 bg-cream rounded-[18px] p-3.5">
                        <Avatar user={user} size="w-12 h-12" />
                        <div className="min-w-0"><p className="font-extrabold text-forest text-sm truncate">{user.name}</p>
                          <p className="text-[11px] font-semibold text-forest/50 truncate">{user.email}</p>
                          <Pill value="Active" /></div>
                      </div>
                      <div className="mt-2 text-sm font-bold text-forest/75">
                        {[[LayoutDashboard, "My dashboard", "/dashboard/overview"],
                          ...(user.role === "customer" ? [[ClipboardList, "My orders", "/dashboard/orders"], [Heart, "Wishlist", "/dashboard/wishlist"]] : []),
                          ...(user.role === "manager" ? [[Store, "My store", "/dashboard/store"], [ClipboardList, "Manage orders", "/dashboard/orders"]] : []),
                          ...(user.role === "admin" ? [[User, "Store managers", "/dashboard/managers"]] : []),
                          [User, "Profile & address", "/dashboard/profile"]].map(([Icon, l, href]: any) => (
                          <Link key={l} href={href} onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl hover:bg-limelight/70 hover:text-forest transition">
                            <Icon className="w-4 h-4 text-leaf" />{l}</Link>))}
                        <button onClick={logout} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-tomato hover:bg-tomato/10 transition text-left">
                          <LogOut className="w-4 h-4" /> Log out</button>
                      </div>
                    </motion.div>)}</AnimatePresence>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link href="/login" className="text-sm font-extrabold text-forest px-4 py-2.5 rounded-full hover:bg-white transition">Login</Link>
                  <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                    <Link href="/register" className="inline-block bg-tomato text-white text-sm font-extrabold px-5 py-2.5 rounded-full shadow-lg shadow-tomato/30">Register</Link></motion.span>
                </div>
              )}
              <button onClick={() => setMenuOpen(o => !o)} aria-label="Menu" className="md:hidden w-10 h-10 grid place-items-center rounded-full text-forest">
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
            </div>
          </div>
          <AnimatePresence>{menuOpen && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }} className="md:hidden overflow-hidden border-t border-forest/8 bg-cream">
              <div className="px-5 py-4 space-y-1">
                {[["/", "Home"], ["/shop", "Shop"], ...(user ? [["/dashboard/overview", "Dashboard"], ["/dashboard/cart", `My cart (${cartCount})`]] : [["/login", "Login"], ["/register", "Register"]])].map(([href, l]: any, i) => (
                  <motion.div key={href + l} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                    <Link href={href} onClick={() => setMenuOpen(false)} className="block font-display font-semibold text-2xl text-forest py-2">{l}</Link></motion.div>))}
                <button onClick={() => { setMenuOpen(false); openAI(); }} className="flex items-center gap-2 font-display font-semibold text-2xl text-moss py-2"><Sparkles className="w-5 h-5" /> Basket AI</button>
              </div>
            </motion.nav>)}</AnimatePresence>
        </div>
      </header>
    );
  };

  const footer = () => (
    <footer className="bg-forest paper-dark text-cream mt-24 relative overflow-hidden">
      <motion.p aria-hidden initial={{ y: 60, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }}
        className="font-display font-bold text-[17vw] leading-[0.75] text-white/[0.045] text-center select-none pointer-events-none -mb-[4vw] pt-8">GreenBasket</motion.p>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-10 py-14 border-t border-white/10">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="text-sm text-cream/65 leading-relaxed mt-5 max-w-xs">Four independent neighbourhood stores, one basket. We buy from the people who grow it, and we list it the morning it arrives.</p>
            <div className="flex gap-2.5 mt-6">
              {[[XIcon, "X"], [Instagram, "Instagram"], [Facebook, "Facebook"], [Youtube, "YouTube"]].map(([Icon, l]: any) => (
                <motion.a key={l} href="#" aria-label={l} whileHover={{ y: -4, rotate: -6 }} className="w-10 h-10 grid place-items-center rounded-full bg-white/8 border border-white/12 hover:bg-lime hover:text-forest transition-colors">
                  <Icon className="w-4 h-4" /></motion.a>))}
            </div>
            <p className="flex items-center gap-2 text-sm font-semibold text-cream/70 mt-6"><Phone className="w-4 h-4 text-lime" /> 09612-345678 · 7 am – 11 pm</p>
            <p className="flex items-center gap-2 text-sm font-semibold text-cream/70 mt-2"><Mail className="w-4 h-4 text-lime" /> hello@greenbasket.com.bd</p>
          </div>
          {([["Shop", [["All products", "/shop"], ["Today's offers", "/shop?offers=1"], ["Vegetables", "/shop?category=Vegetables"], ["Bakery", "/shop?category=Bakery"], ["Pantry", "/shop?category=Pantry"]]],
             ["Our stores", stores.slice(0, 4).map((s: any) => [`${s.name} · ${s.area}`, `/shop?store=${s.id}`])],
             ["Your account", [["Dashboard", "/dashboard/overview"], ["My cart", "/dashboard/cart"], ["My orders", "/dashboard/orders"], ["Sell on GreenBasket", "/register"], ["Log in", "/login"]]]] as any[]).map(([h, ls]: any) => (
            <div key={h} className="lg:col-span-2">
              <h4 className="text-[10px] font-extrabold tracking-[0.24em] uppercase text-lime">{h}</h4>
              <ul className="mt-4 space-y-2.5">{ls.map(([l, href]: any) => (
                <li key={l}><Link href={href} className="group text-sm font-semibold text-cream/70 hover:text-cream inline-flex items-center gap-1">
                  <span className="w-0 group-hover:w-3 h-px bg-lime transition-all duration-300" />{l}</Link></li>))}</ul>
            </div>))}
          <div className="lg:col-span-2">
            <h4 className="text-[10px] font-extrabold tracking-[0.24em] uppercase text-lime">We accept</h4>
            <div className="flex flex-wrap gap-2 mt-4">
              {["SSLCommerz", "bKash", "Nagad", "Visa", "Mastercard", "Cash"].map(p => (
                <span key={p} className="text-[11px] font-extrabold bg-white/8 border border-white/12 px-3 py-1.5 rounded-full">{p}</span>))}
            </div>
            <p className="flex items-start gap-2 text-xs font-semibold text-cream/55 mt-5 leading-relaxed"><ShieldCheck className="w-4 h-4 text-lime shrink-0" /> Payments never touch our servers — the gateway handles the cards.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 text-[11px] font-semibold text-cream/45">
          <p>© {new Date().getFullYear()} GreenBasket Ltd · Gulshan, Dhaka. Grown locally, delivered quickly.</p>
          <p className="flex items-center gap-1.5"><Leaf className="w-3.5 h-3.5 text-lime" /> Paper bags, no single-use plastic since day one</p>
        </div>
      </div>
    </footer>
  );

  /* ---------------- Home ---------------- */
  const home = () => {
    const s = SLIDES[slide];
    const featured = products.filter(p => (homeCat === "All" ? p.featured : p.category === homeCat)).slice(0, 8);
    const offers = [...products].filter(p => p.discountPrice && p.stock > 0).sort((a, b) => pctOff(b) - pctOff(a)).slice(0, 6);
    return (
      <main className="paper overflow-x-clip">
        {/* Hero — parallax arch image, staggered headline, floating produce cards */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 lg:pt-16 pb-16">
          <motion.div aria-hidden animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="absolute -top-24 right-[38%] w-64 h-64 rounded-full border-2 border-dashed border-leaf/25 hidden lg:block" />
          <div className="grid lg:grid-cols-12 gap-12 items-center relative">
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait"><motion.div key={slide}>
                <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }}
                  className="inline-flex items-center gap-2 bg-white border border-forest/10 rounded-full pl-1.5 pr-4 py-1.5 text-xs font-extrabold text-forest shadow-sm">
                  <span className="bg-lime rounded-full px-2.5 py-1 text-[10px] tracking-widest uppercase">Today</span>{s.kicker}</motion.p>
                <h1 className="font-display font-medium text-[44px] sm:text-6xl xl:text-[76px] leading-[1.0] tracking-tight text-forest mt-6">
                  <WordReveal text={s.a} /> <span className="italic text-tomato"><WordReveal text={s.b} delay={0.22} /></span><br />
                  <WordReveal text={s.c} delay={0.34} />
                </h1>
                <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
                  className="text-base sm:text-lg text-forest/68 leading-relaxed mt-6 max-w-lg">{s.copy}</motion.p>
              </motion.div></AnimatePresence>

              <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
                onSubmit={e => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(heroSearch)}`); }}
                className="flex items-center gap-2 bg-white rounded-full p-1.5 pl-5 shadow-xl shadow-forest/10 border border-forest/8 mt-8 max-w-lg focus-within:border-leaf transition-colors">
                <Search className="w-5 h-5 text-forest/35 shrink-0" />
                <input value={heroSearch} onChange={e => setHeroSearch(e.target.value)} placeholder="Tomatoes, sourdough, Sundarban honey…"
                  className="flex-1 min-w-0 bg-transparent outline-none text-sm font-semibold placeholder:text-forest/35" />
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="bg-forest text-cream text-sm font-extrabold px-5 sm:px-6 py-3 rounded-full shrink-0">Shop Now</motion.button>
              </motion.form>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }} className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-[11px] font-extrabold tracking-widest uppercase text-forest/40">Popular</span>
                {["Eggs", "Rice", "Coffee", "Avocado"].map(q => (
                  <Link key={q} href={`/shop?q=${q}`} className="text-xs font-extrabold bg-white/80 border border-forest/10 px-3 py-1.5 rounded-full hover:bg-lime hover:border-lime transition">{q}</Link>))}
                <button onClick={() => openAI("What are today's best offers?")} className="text-xs font-extrabold text-moss inline-flex items-center gap-1 px-2 py-1.5 hover:underline"><Sparkles className="w-3.5 h-3.5" /> Or ask Basket AI</button>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7, ease: EASE }}
                className="flex flex-wrap items-center gap-x-7 gap-y-4 mt-10">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">{[65, 12, 44, 26].map((n, i) => (
                    <motion.img key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.05 + i * 0.09, type: "spring", stiffness: 300, damping: 14 }}
                      src={`https://randomuser.me/api/portraits/${i % 2 ? "men" : "women"}/${n}.jpg`} alt="" className="w-10 h-10 rounded-full border-[3px] border-cream object-cover" />))}</div>
                  <div><Stars value={5} /><p className="text-[11px] font-extrabold text-forest/60">4.9 from 3,180 households</p></div>
                </div>
                <div className="h-9 w-px bg-forest/12 hidden sm:block" />
                <p className="text-sm"><b className="font-display text-xl text-forest"><Counter value={stores.length || 4} /></b> <span className="font-semibold text-forest/60">neighbourhood stores</span></p>
                <p className="text-sm"><b className="font-display text-xl text-forest"><Counter value={products.length || 32} /></b> <span className="font-semibold text-forest/60">products in stock today</span></p>
              </motion.div>

              <div className="flex items-center gap-3 mt-12">
                {SLIDES.map((x, i) => (
                  <button key={x.kicker} onClick={() => setSlide(i)} aria-label={x.kicker} className="group text-left">
                    <span className="block h-1.5 w-14 sm:w-20 rounded-full bg-forest/12 overflow-hidden">
                      {i === slide && <motion.span key={slide} className="block h-full bg-tomato rounded-full origin-left"
                        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 6, ease: "linear" }} />}
                      {i < slide && <span className="block h-full w-full bg-forest/35" />}
                    </span>
                    <span className={`hidden sm:block text-[10px] font-extrabold tracking-wider uppercase mt-2 transition ${i === slide ? "text-forest" : "text-forest/35 group-hover:text-forest/60"}`}>{x.kicker.split(" ·")[0]}</span>
                  </button>))}
              </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: EASE }}
              className="lg:col-span-6 relative">
              <motion.div style={{ y: heroY }} className="relative mx-auto max-w-[540px]">
                <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[36px] aspect-[4/5] sm:aspect-[5/5.2] shadow-2xl shadow-forest/30 border-[6px] border-white bg-parchment">
                  <AnimatePresence mode="popLayout">
                    <motion.img key={s.img} src={s.img} alt={s.kicker}
                      initial={{ opacity: 0, scale: 1.14, rotate: 1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.05 }}
                      transition={{ duration: 1.1, ease: EASE }} className="absolute inset-0 w-full h-full object-cover" />
                  </AnimatePresence>
                  
                </div>
                <motion.div style={{ rotate: heroRotate }} className="absolute -right-3 sm:-right-8 top-16 bg-lime text-forest rounded-full w-24 h-24 sm:w-28 sm:h-28 grid place-items-center text-center shadow-xl rotate-12 border-2 border-dashed border-forest/30">
                  <div><p className="font-display font-bold text-2xl leading-none">21%</p><p className="text-[8px] font-extrabold tracking-[0.18em] uppercase mt-1">off produce<br />today</p></div>
                </motion.div>
                <AnimatePresence mode="wait">
                  <motion.div key={slide + "chip"} initial={{ opacity: 0, x: -36, rotate: -4 }} animate={{ opacity: 1, x: 0, rotate: -2 }} exit={{ opacity: 0, x: 20 }}
                    transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.25 }}
                    className="absolute -left-2 sm:-left-10 bottom-24 bg-white rounded-[20px] shadow-2xl shadow-forest/25 p-3.5 flex items-center gap-3">
                    <motion.span animate={{ y: [0, -5, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                      className="w-11 h-11 rounded-2xl bg-limelight grid place-items-center text-moss"><Leaf className="w-5 h-5" /></motion.span>
                    <div><p className="text-sm font-extrabold text-forest leading-tight">{s.chip[0]}</p>
                      <p className="text-xs font-bold text-forest/55">{s.chip[1]} · <span className="text-tomato">{s.chip[2]}</span></p></div>
                  </motion.div>
                </AnimatePresence>
                <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute right-2 sm:-right-6 -bottom-5 bg-forest text-cream rounded-[22px] shadow-2xl p-4 flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-lime text-forest grid place-items-center"><Truck className="w-5 h-5" /></span>
                  <AnimatePresence mode="wait"><motion.div key={slide} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <p className="font-display font-bold text-xl leading-none">{s.stat}</p>
                    <p className="text-[10px] font-extrabold tracking-widest uppercase text-cream/55 mt-1">{s.statLabel}</p>
                  </motion.div></AnimatePresence>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Marquee */}
        <section className="bg-lime border-y-2 border-forest/10 -rotate-1 scale-[1.02] overflow-hidden py-3.5 my-4">
          <motion.div className="flex w-max" animate={{ x: ["-50%", "0%"] }} transition={{ duration: 26, repeat: Infinity, ease: "linear" }}>
            {[0, 1].map(k => <div key={k} className="flex shrink-0 items-center">
              {["Weighed to order", "Paper bags only", "Baked at dawn", "Free-range eggs", "Raw Sundarban honey", "Chinigura rice", "Riders who know your gate"].map(t => (
                <span key={t} className="flex items-center gap-6 px-6 font-display font-semibold text-xl text-forest whitespace-nowrap">{t}<Sprout className="w-5 h-5 text-moss" /></span>))}
            </div>)}
          </motion.div>
        </section>

        {/* Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
          <SectionHead eyebrow="Walk the aisles" title="Start with" accent="a craving"
            copy="Every shelf below is a live count from the stores, not a number we typed into the design." />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map((c, i) => {
              const Icon = CAT_ICONS[c]; const img = products.find(p => p.category === c)?.image;
              return (
                <motion.div key={c} initial={{ opacity: 0, y: 34, rotate: i % 2 ? 1.5 : -1.5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: i * 0.07, ease: EASE }} whileHover={{ y: -8, rotate: i % 2 ? -1 : 1 }}>
                  <Link href={`/shop?category=${encodeURIComponent(c)}`} className="group relative block overflow-hidden rounded-[26px] h-44 sm:h-52 bg-forest shadow-lg shadow-forest/15">
                    {img && <img src={img} alt={c} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-80 transition duration-700 group-hover:scale-110 group-hover:opacity-95" />}
                    <span className="absolute inset-0 bg-forest/35 group-hover:bg-forest/20 transition-colors duration-500" />
                    <span className="absolute top-4 left-4 w-10 h-10 rounded-2xl bg-cream text-moss grid place-items-center shadow"><Icon className="w-5 h-5" /></span>
                    <span className="absolute top-4 right-4 w-8 h-8 rounded-full bg-lime text-forest grid place-items-center opacity-0 -translate-x-2 translate-y-2 group-hover:opacity-100 group-hover:translate-0 transition-all duration-300"><ArrowUpRight className="w-4 h-4" /></span>
                    <span className="absolute bottom-0 inset-x-0 p-4 text-cream">
                      <span className="font-display font-semibold text-xl block leading-tight">{c}</span>
                      <span className="text-[11px] font-extrabold tracking-widest uppercase text-lime">{catCounts[c] || 0} products</span>
                    </span>
                  </Link>
                </motion.div>);
            })}
          </div>
        </section>

        {/* Featured products */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <SectionHead eyebrow="Featured · live from the database" title="What the stores are" accent="proudest of"
            copy="Chosen by the managers each morning. Stock, prices and discounts below are exactly what's in the database right now."
            right={<Link href="/shop" className={btnGhost}>All {products.length} products <ArrowRight className="w-4 h-4" /></Link>} />
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-7 -mx-1 px-1">
            {["All", ...CATEGORIES].map(c => (
              <button key={c} onClick={() => setHomeCat(c)}
                className={`relative py-2.5 px-5 rounded-full text-[13px] font-extrabold whitespace-nowrap transition-colors ${homeCat === c ? "text-lime" : "bg-white text-forest/65 border border-forest/10 hover:border-forest/30"}`}>
                {homeCat === c && <motion.span layoutId="home-cat" transition={{ type: "spring", stiffness: 380, damping: 30 }} className="absolute inset-0 bg-forest rounded-full" />}
                <span className="relative">{c === "All" ? "Manager's picks" : c}</span>
              </button>))}
          </div>
          {loading ? <ProductSkeletons />
          : featured.length === 0 ? <Empty icon={SearchX} title="That shelf is empty today" copy="The store hasn't listed anything in this category yet — try another aisle." />
          : <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              <AnimatePresence mode="popLayout">{featured.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} onAdd={addToCart} onWish={toggleWish} wished={wish.includes(p.id)} />))}</AnimatePresence>
            </motion.div>}
        </section>

        {/* Special offers */}
        <section className="mt-24 bg-forest paper-dark relative overflow-hidden">
          <motion.div aria-hidden animate={{ y: [0, 24, 0], rotate: [0, 8, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-10 right-[6%] text-lime/15"><Leaf className="w-44 h-44" /></motion.div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
            <div className="flex flex-wrap items-end justify-between gap-8 mb-12">
              <div className="max-w-xl">
                <Reveal><p className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.24em] uppercase text-lime"><Flame className="w-4 h-4" /> Special offers</p></Reveal>
                <h2 className="font-display font-medium text-4xl sm:text-5xl text-cream leading-[1.05] mt-4">
                  <WordReveal text="Priced to move" /> <span className="italic text-lime"><WordReveal text="before dinner" delay={0.2} /></span></h2>
                <Reveal delay={0.15}><p className="text-cream/65 text-[15px] mt-4 leading-relaxed">Real discounts set by the managers on real stock. When the stock runs out, the card disappears — no bait, no switches.</p></Reveal>
              </div>
              <Reveal delay={0.1}>
                <div className="bg-white/7 border border-white/12 rounded-[24px] p-5 text-center">
                  <p className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-cream/55 flex items-center gap-1.5 justify-center"><Timer className="w-3.5 h-3.5 text-lime" /> Today&apos;s prices end in</p>
                  <Countdown />
                </div>
              </Reveal>
            </div>
            {loading ? <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 rounded-[24px] bg-white/8 animate-pulse" />)}</div>
            : offers.length === 0 ? <p className="text-cream/70 font-semibold">No discounts are running right now — check back after the morning sort.</p>
            : <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {offers.map((p, i) => (
                <motion.article key={p.id} initial={{ opacity: 0, y: 36, rotate: i % 2 ? 1 : -1 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: i * 0.08, ease: EASE }} whileHover={{ y: -7, rotate: 0 }}
                  className="group flex gap-4 bg-cream ticket-edge rounded-[24px] p-3.5 pr-5 shadow-xl">
                  <Link href={`/products/${p.id}`} className="relative w-28 sm:w-32 shrink-0 overflow-hidden rounded-[18px]">
                    <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full min-h-32 object-cover transition duration-700 group-hover:scale-110" />
                    <span className="absolute top-2 left-2 bg-tomato text-white text-[10px] font-extrabold px-2 py-1 rounded-full -rotate-6">−{pctOff(p)}%</span>
                  </Link>
                  <div className="min-w-0 flex flex-col py-1">
                    <p className="text-[10px] font-extrabold tracking-widest uppercase text-leaf truncate">{p.storeName} · {p.unit}</p>
                    <h3 className="font-display font-semibold text-lg text-forest leading-snug mt-1">{p.name}</h3>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="font-display font-bold text-2xl text-tomato">{money(p.discountPrice)}</span>
                      <span className="text-sm font-bold text-forest/35 line-through">{money(p.price)}</span>
                      <span className="text-[11px] font-extrabold text-moss bg-limelight px-2 py-0.5 rounded-full">save {money(p.price - p.discountPrice)}</span>
                    </div>
                    <div className="mt-auto pt-3 flex items-center gap-3">
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => addToCart(p)}
                        className="inline-flex items-center gap-1.5 bg-forest text-cream text-xs font-extrabold px-4 py-2.5 rounded-full hover:bg-moss transition">Shop Now <ArrowRight className="w-3.5 h-3.5" /></motion.button>
                      <span className="text-[11px] font-bold text-forest/45">{p.stock} left</span>
                    </div>
                  </div>
                </motion.article>))}
            </div>}
            <Reveal className="text-center mt-10"><Link href="/shop?offers=1" className={btnLime}>See every discount <BadgePercent className="w-4 h-4" /></Link></Reveal>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <SectionHead eyebrow="How GreenBasket works" title="From their shelf to" accent="your kitchen"
            copy="No warehouse in the middle. Your order goes to the person who stocked the shelf that morning." />
          <div className="relative grid md:grid-cols-3 gap-10 md:gap-6">
            <motion.div aria-hidden initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }}
              className="hidden md:block absolute top-9 left-[14%] right-[14%] border-t-[3px] border-dashed border-leaf/35 origin-left" />
            {[[Search, "01", "Browse the neighbourhood", "Four independent stores, one search box. Filter by category, price or the shop you already trust — or ask Basket AI to plan the whole week."],
              [ChefHat, "02", "The manager packs it by hand", "Your order lands in that store's dashboard instantly. They confirm it, weigh the vegetables to order and mark each step as it happens."],
              [Truck, "03", "Track it to the door", "Pending, preparing, out for delivery — you watch the same statuses the store sets. Pay by SSLCommerz, or in cash once you've checked the eggs."]].map(([Icon, n, t, c]: any, i: number) => (
              <motion.div key={n} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.18, ease: EASE }} className="relative text-center md:text-left">
                <motion.span whileHover={{ rotate: -10, scale: 1.08 }} transition={{ type: "spring", stiffness: 300, damping: 13 }}
                  className={`relative z-10 inline-grid place-items-center w-[72px] h-[72px] rounded-[24px_24px_24px_6px] shadow-lg ${i === 1 ? "bg-tomato text-white" : "bg-forest text-lime"}`}>
                  <Icon className="w-8 h-8" /></motion.span>
                <p className="font-display italic text-tomato font-semibold mt-5">{n}</p>
                <h3 className="font-display font-semibold text-2xl text-forest mt-1">{t}</h3>
                <p className="text-sm text-forest/65 leading-relaxed mt-2.5 max-w-sm mx-auto md:mx-0">{c}</p>
              </motion.div>))}
          </div>
        </section>

        {/* Stores */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <SectionHead eyebrow="Our stores" title="Real shops, run by" accent="real neighbours"
            copy="Each manager controls their own shelves, stock and orders. GreenBasket just gets the basket to you." />
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {(loading ? Array.from({ length: 4 }) : stores).map((s: any, i: number) => !s
              ? <div key={i} className="h-80 rounded-[28px] bg-white animate-pulse" />
              : <motion.article key={s.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }} whileHover={{ y: -10 }}
                  className="group bg-white rounded-[28px] overflow-hidden border border-forest/6 shadow-[0_2px_14px_rgba(12,43,29,0.06)] hover:shadow-[0_28px_50px_-20px_rgba(12,43,29,0.4)] transition-shadow flex flex-col">
                  <div className="relative h-44 overflow-hidden">
                    <img src={s.image} alt={s.name} loading="lazy" className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                    <span className="absolute top-3.5 left-3.5 bg-cream text-forest text-[10px] font-extrabold tracking-widest uppercase px-3 py-1.5 rounded-full flex items-center gap-1"><MapPin className="w-3 h-3 text-tomato" />{s.area}</span>
                    <span className="absolute bottom-3.5 right-3.5 bg-forest/90 text-lime text-xs font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{s.deliveryTime}</span>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-semibold text-[22px] text-forest leading-tight">{s.name}</h3>
                      <span className="flex items-center gap-1 text-sm font-extrabold text-forest shrink-0"><Star className="w-4 h-4 fill-carrot text-carrot" />{s.rating}</span>
                    </div>
                    <p className="text-[13px] text-forest/62 leading-relaxed mt-2 flex-1">{s.tagline}</p>
                    <p className="text-xs font-bold text-forest/45 mt-3">{s.productCount} products · {s.orderCount} orders delivered</p>
                    <Link href={`/shop?store=${s.id}`} className="group/l mt-4 inline-flex items-center justify-between rounded-full border-2 border-forest/12 px-5 py-3 text-sm font-extrabold text-forest hover:bg-forest hover:text-lime hover:border-forest transition-colors">
                      Shop this store <ArrowRight className="w-4 h-4 transition-transform group-hover/l:translate-x-1" /></Link>
                  </div>
                </motion.article>)}
          </div>
        </section>

        {/* AI planner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, ease: EASE }}
            className="relative overflow-hidden bg-moss rounded-[36px] text-cream">
            <img src={PX(7677886, 1200)} alt="" className="absolute right-0 inset-y-0 w-1/2 h-full object-cover opacity-25 hidden lg:block" />
            <div className="relative grid lg:grid-cols-2 gap-10 p-7 sm:p-12">
              <div>
                <p className="inline-flex items-center gap-2 bg-lime text-forest text-[10px] font-extrabold tracking-[0.2em] uppercase px-3.5 py-1.5 rounded-full"><Bot className="w-4 h-4" /> AI grocery assistant</p>
                <h2 className="font-display font-medium text-4xl sm:text-5xl leading-[1.05] mt-5">Tell Basket what&apos;s for dinner. <span className="italic text-lime">It&apos;ll write the list.</span></h2>
                <p className="text-cream/75 leading-relaxed mt-4 max-w-md">Powered by Google Gemini and grounded in the live catalogue, so it only suggests food that&apos;s actually on a shelf — with the right quantities for your household.</p>
                <div className="flex flex-wrap gap-2 mt-7">
                  {["Biryani for four", "A weekly shop on a budget", "Healthy high-protein dinners", "Mangoes are sold out — what instead?", "How much rice do I actually need?"].map((q, i) => (
                    <motion.button key={q} initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.08, type: "spring", stiffness: 260, damping: 16 }} whileHover={{ scale: 1.05, rotate: -1 }}
                      onClick={() => openAI(q)} className="bg-white/12 border border-white/25 backdrop-blur px-4 py-2.5 rounded-full text-[13px] font-extrabold hover:bg-lime hover:text-forest transition-colors">{q}</motion.button>))}
                </div>
              </div>
              <div className="relative hidden md:block">
                <motion.div animate={{ y: [0, -10, 0], rotate: [1.5, 0.5, 1.5] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="bg-cream text-ink rounded-[28px] p-5 shadow-2xl max-w-sm ml-auto rotate-1">
                  <div className="flex justify-end"><p className="bg-forest text-cream text-sm font-semibold rounded-[18px] rounded-br-md px-4 py-2.5 max-w-[85%]">Biryani for four on Friday?</p></div>
                  <div className="flex gap-2.5 mt-3.5">
                    <span className="w-8 h-8 rounded-full bg-lime grid place-items-center shrink-0"><Sprout className="w-4 h-4 text-forest" /></span>
                    <div className="bg-white rounded-[18px] rounded-bl-md px-4 py-3 text-sm font-semibold text-forest/80 leading-relaxed shadow-sm">
                      500 g of Chinigura feeds four generously, and a kilo of country chicken holds its shape far better than broiler. Don&apos;t forget the kagozi lemons.
                      <span className="flex gap-1.5 mt-3">{products.slice(0, 3).map(p => <img key={p.id} src={p.image} alt="" className="w-11 h-11 rounded-xl object-cover" />)}
                        <span className="ml-1 text-xs font-extrabold text-moss self-center">3 items · ৳1,270</span></span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Why choose + counters */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <SectionHead eyebrow="Why GreenBasket" title="Four promises we" accent="actually keep" />
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[[Leaf, "Fresh and quality products", "Sorted the morning they're listed and pulled the moment they aren't good enough. If something arrives below standard, the store replaces it on the next rider.", "bg-limelight text-moss"],
              [BadgePercent, "Affordable prices", "Store prices, not app prices. Discounts come from the managers themselves, and delivery turns free once a store's basket passes ৳1,500.", "bg-carrot/15 text-[#9a5a08]"],
              [Truck, "Fast home delivery", "Thirty to fifty-five minutes across Dhaka, with live status at every step. Choose the early slot and the sourdough is still warm.", "bg-tomato/12 text-tomato"],
              [ShieldCheck, "Secure payment system", "SSLCommerz handles bKash, Nagad and cards so your details never touch our servers. Prefer cash at the door? That works too.", "bg-forest text-lime"]].map(([Icon, t, c, tone]: any, i: number) => (
              <motion.article key={t} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.65, delay: i * 0.1, ease: EASE }} whileHover={{ y: -8 }}
                className="group bg-white rounded-[28px] p-7 border border-forest/6 shadow-[0_2px_14px_rgba(12,43,29,0.05)] h-full">
                <motion.span whileHover={{ rotate: -12, scale: 1.1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }}
                  className={`inline-grid place-items-center w-14 h-14 rounded-[20px_20px_20px_6px] ${tone}`}><Icon className="w-7 h-7" /></motion.span>
                <h3 className="font-display font-semibold text-[21px] text-forest mt-5 leading-snug">{t}</h3>
                <p className="text-sm text-forest/65 leading-relaxed mt-2.5">{c}</p>
                <span className="block h-1 w-10 bg-lime rounded-full mt-5 transition-all duration-500 group-hover:w-full" />
              </motion.article>))}
          </div>
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-white border border-forest/7 rounded-[32px] px-7 py-9 mt-6 shadow-sm">
            {[[12400, "+", "Baskets delivered"], [38, " min", "Median delivery time"], [96, "%", "Orders arrive in the slot"], [4, "", "Stores and counting"]].map(([v, sfx, l]: any) => (
              <div key={l} className="text-center lg:text-left lg:border-l lg:first:border-0 border-forest/10 lg:pl-7 lg:first:pl-0">
                <p className="font-display font-bold text-4xl sm:text-5xl text-forest"><Counter value={v} suffix={sfx} /></p>
                <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-forest/45 mt-2">{l}</p>
              </div>))}
          </motion.div>
        </section>

        {/* Testimonials */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 text-center">
          <Reveal><span className="inline-grid place-items-center w-14 h-14 rounded-full bg-lime text-forest"><Quote className="w-6 h-6" /></span></Reveal>
          <div className="min-h-[240px] grid items-center mt-6">
            <AnimatePresence mode="wait">
              <motion.blockquote key={testi} initial={{ opacity: 0, y: 30, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.55, ease: EASE }}>
                <p className="font-display font-medium text-2xl sm:text-[34px] leading-snug text-forest">“{TESTIMONIALS[testi].quote}”</p>
                <footer className="flex items-center justify-center gap-3 mt-7">
                  <img src={TESTIMONIALS[testi].img} alt={TESTIMONIALS[testi].name} className="w-12 h-12 rounded-full object-cover border-2 border-lime" />
                  <span className="text-left"><b className="block text-forest">{TESTIMONIALS[testi].name}</b>
                    <span className="text-xs font-bold text-forest/50">{TESTIMONIALS[testi].where}</span></span>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>
          <div className="flex justify-center gap-2 mt-4">
            {TESTIMONIALS.map((t, i) => <button key={t.name} onClick={() => setTesti(i)} aria-label={t.name}
              className="relative h-2.5 rounded-full overflow-hidden bg-forest/12" style={{ width: i === testi ? 40 : 10 }}>
              {i === testi && <motion.span layoutId="testi-dot" className="absolute inset-0 bg-tomato rounded-full" transition={{ type: "spring", stiffness: 340, damping: 28 }} />}
            </button>)}
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
          <div className="relative overflow-hidden rounded-[36px] bg-tomato text-white">
            <img src={PX(9228132, 1200)} alt="" className="absolute inset-y-0 right-0 w-2/5 h-full object-cover hidden md:block" />
            <div className="relative p-7 sm:p-12 max-w-2xl">
              <h2 className="font-display font-medium text-4xl sm:text-5xl leading-[1.05]"><WordReveal text="First basket?" /> <span className="italic"><WordReveal text="Take 10% off it." delay={0.2} /></span></h2>
              <Reveal delay={0.15}><p className="text-white/85 leading-relaxed mt-4 max-w-md">One short email on Thursday: what came in season, which store discounted what, and a recipe that uses both. The coupon arrives immediately.</p></Reveal>
              {subscribed ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 240, damping: 16 }}
                  className="inline-flex items-center gap-3 bg-white text-forest rounded-full pl-2 pr-6 py-2 mt-7 font-extrabold">
                  <span className="w-9 h-9 rounded-full bg-moss text-lime grid place-items-center"><Check className="w-4 h-4" strokeWidth={3.5} /></span>
                  You&apos;re in — use FRESH10 at checkout</motion.div>
              ) : (
                <form className="flex flex-col sm:flex-row gap-2.5 mt-7 max-w-md" onSubmit={e => { e.preventDefault(); if (newsletter.includes("@")) { setSubscribed(true); notify("Subscribed — FRESH10 is yours."); } else notify("That email doesn't look quite right.", "error"); }}>
                  <input value={newsletter} onChange={e => setNewsletter(e.target.value)} placeholder="you@example.com"
                    className="flex-1 rounded-full bg-white text-ink px-5 py-3.5 text-sm font-semibold outline-none placeholder:text-forest/35" />
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="bg-forest text-lime font-extrabold text-sm px-7 py-3.5 rounded-full shadow-xl">Get the coupon</motion.button>
                </form>)}
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-7 text-[12px] font-extrabold text-white/85">
                <span className="flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> SSLCommerz & bKash</span>
                <span className="flex items-center gap-1.5"><Banknote className="w-4 h-4" /> Cash on delivery</span>
                <span className="flex items-center gap-1.5"><RotateCcw className="w-4 h-4" /> No-questions replacements</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  };

  /* ---------------- Shop ---------------- */
  const setF = (patch: any) => { setFilters((f: any) => ({ ...f, ...patch })); setShopPage(1); };
  const shopView = () => {
    const active = [
      filters.q && [`“${filters.q}”`, { q: "" }], filters.category !== "All" && [filters.category, { category: "All" }],
      filters.store !== "All" && [stores.find((s: any) => String(s.id) === filters.store)?.name || "Store", { store: "All" }],
      filters.maxPrice < 2000 && [`Under ${money(filters.maxPrice)}`, { maxPrice: 2000 }],
      filters.offers && ["On offer", { offers: false }], filters.inStock && ["In stock", { inStock: false }],
      filters.minRating && [`${filters.minRating}★ & up`, { minRating: 0 }],
    ].filter(Boolean) as any[];
    const toggle = (key: string, l: string, copy: string) => (
      <button onClick={() => setF({ [key]: !filters[key] })} className="w-full flex items-center gap-3 py-2.5 text-left">
        <span className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${filters[key] ? "bg-moss" : "bg-parchment"}`}>
          <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={`block w-5 h-5 rounded-full bg-white shadow ${filters[key] ? "ml-auto" : ""}`} /></span>
        <span><b className="block text-sm text-forest">{l}</b><span className="text-[11px] font-semibold text-forest/45">{copy}</span></span>
      </button>
    );
    const filterPanel = (
      <div className="space-y-7">
        <div>
          <h3 className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-forest/45 mb-3">Category</h3>
          <div className="space-y-1">
            {["All", ...CATEGORIES].map(c => {
              const Icon = CAT_ICONS[c] || Sprout;
              return <button key={c} onClick={() => setF({ category: c })}
                className={`relative w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-extrabold text-left transition-colors ${filters.category === c ? "text-lime" : "text-forest/70 hover:bg-cream"}`}>
                {filters.category === c && <motion.span layoutId="shop-cat" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 bg-forest rounded-2xl" />}
                <Icon className="w-4 h-4 relative" /><span className="relative flex-1">{c === "All" ? "Everything" : c}</span>
                <span className={`relative text-[10px] font-extrabold px-2 py-0.5 rounded-full ${filters.category === c ? "bg-white/20" : "bg-parchment text-forest/50"}`}>{c === "All" ? products.length : catCounts[c] || 0}</span>
              </button>;
            })}
          </div>
        </div>
        <div>
          <h3 className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-forest/45 mb-3">Store</h3>
          <div className="flex flex-wrap gap-1.5">
            {[{ id: "All", name: "All stores" }, ...stores].map((s: any) => (
              <button key={s.id} onClick={() => setF({ store: String(s.id) })}
                className={`text-xs font-extrabold px-3.5 py-2 rounded-full border-2 transition ${filters.store === String(s.id) ? "bg-moss border-moss text-cream" : "border-forest/12 text-forest/65 hover:border-forest/35"}`}>
                {s.name}{s.area ? ` · ${s.area}` : ""}</button>))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-forest/45">Maximum price</h3>
            <motion.span key={filters.maxPrice} initial={{ scale: 1.18 }} animate={{ scale: 1 }} className="text-sm font-extrabold text-moss">{filters.maxPrice >= 2000 ? "Any price" : money(filters.maxPrice)}</motion.span>
          </div>
          <input type="range" min="100" max="2000" step="50" value={filters.maxPrice} onChange={e => setF({ maxPrice: Number(e.target.value) })} className="w-full" />
          <div className="flex justify-between text-[10px] font-extrabold text-forest/40 mt-1.5"><span>৳100</span><span>৳2,000+</span></div>
        </div>
        <div>
          <h3 className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-forest/45 mb-2">Only show</h3>
          {toggle("offers", "On offer", "A genuine discounted price")}
          {toggle("inStock", "In stock", "Hide anything sold out today")}
        </div>
        <div>
          <h3 className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-forest/45 mb-3">Rating</h3>
          <div className="flex gap-1.5">{[0, 4.6, 4.8, 4.9].map(r => (
            <button key={r} onClick={() => setF({ minRating: r })}
              className={`flex-1 text-xs font-extrabold py-2.5 rounded-2xl border-2 transition ${filters.minRating === r ? "bg-forest border-forest text-lime" : "border-forest/12 text-forest/65"}`}>
              {r ? `${r}★+` : "Any"}</button>))}</div>
        </div>
        {active.length > 0 && <button onClick={() => { setFilters({ q: "", category: "All", store: "All", maxPrice: 2000, offers: false, inStock: false, minRating: 0, sort: "newest" }); setShopPage(1); }}
          className="w-full text-sm font-extrabold text-tomato border-2 border-tomato/25 rounded-full py-3 hover:bg-tomato hover:text-white transition">Clear all filters</button>}
        <button onClick={() => openAI("I need help choosing — what should I buy this week?")}
          className="w-full text-left bg-forest paper-dark text-cream rounded-[22px] p-5">
          <Sparkles className="w-6 h-6 text-lime" />
          <p className="font-display font-semibold text-lg mt-2.5 leading-snug">Can&apos;t decide?</p>
          <p className="text-xs font-semibold text-cream/65 mt-1 leading-relaxed">Basket AI knows what&apos;s fresh, what&apos;s discounted and how much a family of four actually eats.</p>
        </button>
      </div>
    );
    return (
      <main className="paper min-h-[70vh]">
        <section className="relative bg-forest paper-dark text-cream overflow-hidden">
          <motion.img src={PX(9705830, 1400)} alt="" initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 0.4 }} transition={{ duration: 1.4, ease: EASE }}
            className="absolute inset-0 w-full h-full object-cover" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <p className="text-[11px] font-extrabold tracking-[0.24em] uppercase text-lime flex items-center gap-2"><span className="h-px w-9 bg-lime" /> The shop · {products.length} products, {stores.length} stores</p>
            <h1 className="font-display font-medium text-4xl sm:text-6xl leading-[1.03] mt-4 max-w-2xl">
              <WordReveal text="Everything on the shelves" /> <span className="italic text-lime"><WordReveal text="this morning" delay={0.3} /></span></h1>
            <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7, ease: EASE }}
              className="flex items-center gap-2 bg-cream text-ink rounded-full p-1.5 pl-5 shadow-2xl mt-9 max-w-xl">
              <Search className="w-5 h-5 text-forest/35 shrink-0" />
              <input value={filters.q} onChange={e => setF({ q: e.target.value })} placeholder="Search products, categories, stores…"
                className="flex-1 min-w-0 bg-transparent outline-none text-sm font-semibold placeholder:text-forest/35" />
              {filters.q && <button onClick={() => setF({ q: "" })} aria-label="Clear search" className="w-9 h-9 grid place-items-center rounded-full bg-parchment text-forest"><X className="w-4 h-4" /></button>}
              <span className="hidden sm:block bg-forest text-lime text-xs font-extrabold px-4 py-2.5 rounded-full shrink-0">{shop.total} found</span>
            </motion.div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[292px_1fr] gap-8 items-start">
          <aside className="hidden lg:block bg-white rounded-[28px] border border-forest/7 p-6 sticky top-36 shadow-sm">{filterPanel}</aside>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <button onClick={() => setFiltersOpen(o => !o)} className="lg:hidden inline-flex items-center gap-2 bg-forest text-lime text-sm font-extrabold px-5 py-3 rounded-full">
                <SlidersHorizontal className="w-4 h-4" /> Filters {active.length > 0 && `(${active.length})`}</button>
              <p className="text-sm font-bold text-forest/60">
                {shopLoading ? "Checking the shelves…" : <><b className="text-forest">{shop.total}</b> product{shop.total === 1 ? "" : "s"}{filters.category !== "All" ? ` in ${filters.category}` : ""} · page {shopPage} of {shop.pages}</>}
              </p>
              <label className="ml-auto flex items-center gap-2 text-xs font-extrabold text-forest/50">Sort
                <select value={filters.sort} onChange={e => setF({ sort: e.target.value })}
                  className="rounded-full border-2 border-forest/12 bg-white pl-4 pr-8 py-2.5 text-sm font-extrabold text-forest outline-none focus:border-leaf cursor-pointer">
                  {[["newest", "Newest first"], ["featured", "Manager's picks"], ["popular", "Most sold"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"],
                    ["discount", "Biggest discount"], ["rating", "Highest rated"], ["name", "Name A-Z"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></label>
            </div>
            <AnimatePresence>{filtersOpen && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }} className="lg:hidden overflow-hidden mb-5">
                <div className="bg-white rounded-[28px] border border-forest/7 p-6">{filterPanel}</div>
              </motion.div>)}</AnimatePresence>
            <AnimatePresence>{active.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap gap-2 mb-5">
                {active.map(([l, patch]: any) => (
                  <motion.button key={l} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
                    onClick={() => setF(patch)} className="inline-flex items-center gap-1.5 bg-lime text-forest text-xs font-extrabold pl-3.5 pr-2 py-1.5 rounded-full">
                    {l}<X className="w-3.5 h-3.5" /></motion.button>))}
              </motion.div>)}</AnimatePresence>

            {shopLoading && shop.products.length === 0 ? <ProductSkeletons />
            : shop.products.length === 0 ? (
              <Empty icon={SearchX} title="Nothing matches that search"
                copy="No store is listing it under those filters today. Loosen one, or ask Basket AI for the closest swap that's actually in stock."
                action={<div className="flex flex-wrap justify-center gap-2.5">
                  <button className={btnPrimary} onClick={() => { setFilters({ q: "", category: "All", store: "All", maxPrice: 2000, offers: false, inStock: false, minRating: 0, sort: "newest" }); setShopPage(1); }}>Clear all filters</button>
                  <button className={btnGhost} onClick={() => openAI(filters.q ? `${filters.q} isn't available — what should I buy instead?` : "What's good this week?")}><Sparkles className="w-4 h-4" /> Ask Basket AI</button></div>} />
            ) : (
              <motion.div layout className={`grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 transition-opacity ${shopLoading ? "opacity-45 pointer-events-none" : ""}`}>
                <AnimatePresence mode="popLayout">{shop.products.map((p: any, i: number) => (
                  <ProductCard key={p.id} p={p} index={i} onAdd={addToCart} onWish={toggleWish} wished={wish.includes(p.id)} />))}</AnimatePresence>
              </motion.div>
            )}

            {shop.pages > 1 && (
              <nav className="flex items-center justify-center gap-2 mt-12" aria-label="Pagination">
                <button disabled={shopPage === 1} onClick={() => { setShopPage(shopPage - 1); window.scrollTo({ top: 320, behavior: "smooth" }); }}
                  className="px-5 py-3 rounded-full bg-white border-2 border-forest/12 text-sm font-extrabold text-forest disabled:opacity-35">← Previous</button>
                {Array.from({ length: shop.pages }).map((_, i) => (
                  <button key={i} onClick={() => { setShopPage(i + 1); window.scrollTo({ top: 320, behavior: "smooth" }); }}
                    className={`relative w-11 h-11 rounded-full text-sm font-extrabold ${shopPage === i + 1 ? "text-lime" : "bg-white border-2 border-forest/12 text-forest/65 hover:border-forest/35"}`}>
                    {shopPage === i + 1 && <motion.span layoutId="page-dot" transition={{ type: "spring", stiffness: 380, damping: 30 }} className="absolute inset-0 bg-forest rounded-full" />}
                    <span className="relative">{i + 1}</span></button>))}
                <button disabled={shopPage === shop.pages} onClick={() => { setShopPage(shopPage + 1); window.scrollTo({ top: 320, behavior: "smooth" }); }}
                  className="px-5 py-3 rounded-full bg-white border-2 border-forest/12 text-sm font-extrabold text-forest disabled:opacity-35">Next →</button>
              </nav>)}
          </div>
        </section>
      </main>
    );
  };

  /* ---------------- Product details (private) ---------------- */
  const detailsView = () => {
    if (!detail) return <main className="paper max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full"><div className="grid lg:grid-cols-2 gap-12">
      <div className="aspect-square rounded-[36px] bg-white animate-pulse" />
      <div className="space-y-4 pt-4">{[24, 70, 45, 90, 60].map((w, i) => <div key={i} className="h-6 rounded-full bg-white animate-pulse" style={{ width: `${w}%` }} />)}</div></div></main>;
    const p = detail.product;
    const gallery = [p.image, p.storeImage, detail.related[0]?.image].filter(Boolean);
    return (
      <main className="paper">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <Reveal y={12}><p className="text-xs font-extrabold text-forest/45 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-moss">Home</Link> / <Link href="/shop" className="hover:text-moss">Shop</Link> /
            <Link href={`/shop?category=${encodeURIComponent(p.category)}`} className="hover:text-moss">{p.category}</Link> /
            <span className="text-forest">{p.name}</span></p></Reveal>
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 mt-7 items-start">
            <div className="lg:sticky lg:top-36">
              <motion.div initial={{ opacity: 0, scale: 0.96, rotate: -1 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.8, ease: EASE }}
                className="relative overflow-hidden rounded-t-[180px] rounded-b-[36px] aspect-[4/4.4] bg-parchment border-[6px] border-white shadow-2xl shadow-forest/20">
                <AnimatePresence mode="popLayout">
                  <motion.img key={gallery[thumb]} src={gallery[thumb]} alt={p.name}
                    initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: EASE }} className="absolute inset-0 w-full h-full object-cover" />
                </AnimatePresence>
                {pctOff(p) > 0 && <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: -8 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 12 }}
                  className="absolute top-8 left-8 bg-tomato text-white font-extrabold text-sm px-4 py-2 rounded-full shadow-xl">{pctOff(p)}% OFF TODAY</motion.span>}
                <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute bottom-6 right-6 bg-cream/95 backdrop-blur rounded-full pl-2 pr-4 py-2 flex items-center gap-2 shadow-lg">
                  <span className="w-7 h-7 rounded-full bg-lime grid place-items-center"><Truck className="w-4 h-4 text-forest" /></span>
                  <span className="text-xs font-extrabold text-forest">{p.deliveryTime} from {p.storeArea}</span>
                </motion.div>
              </motion.div>
              <div className="flex gap-3 mt-4">
                {gallery.map((g, i) => (
                  <button key={i} onClick={() => setThumb(i)} className={`relative w-24 h-20 rounded-[18px] overflow-hidden border-[3px] transition ${thumb === i ? "border-moss" : "border-white opacity-70 hover:opacity-100"}`}>
                    <img src={g} alt="" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 text-[8px] font-extrabold tracking-wider uppercase bg-forest/85 text-lime px-2 py-0.5 rounded-full">{["Product", "The store", "On the shelf"][i]}</span>
                  </button>))}
              </div>
            </div>

            <div>
              <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}>
                {[
                  <div key="a" className="flex flex-wrap items-center gap-2">
                    <span className="bg-limelight text-moss text-[10px] font-extrabold tracking-[0.16em] uppercase px-3 py-1.5 rounded-full">{p.category}</span>
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-forest/60"><Store className="w-3.5 h-3.5 text-leaf" />{p.storeName} · {p.storeArea}</span>
                    {p.featured && <span className="bg-lime text-forest text-[10px] font-extrabold tracking-widest uppercase px-3 py-1.5 rounded-full">Manager&apos;s pick</span>}
                  </div>,
                  <h1 key="b" className="font-display font-medium text-4xl sm:text-[54px] leading-[1.03] text-forest mt-4">{p.name}</h1>,
                  <div key="c" className="flex flex-wrap items-center gap-3 mt-4">
                    <Stars value={p.rating} className="w-[18px] h-[18px]" />
                    <span className="text-sm font-extrabold text-forest">{p.rating}</span>
                    <span className="text-sm font-semibold text-forest/50">{detail.reviews.length} review{detail.reviews.length === 1 ? "" : "s"} · {p.sold} sold</span>
                  </div>,
                  <p key="d" className="text-[16px] text-forest/72 leading-relaxed mt-5 max-w-xl">{p.description}</p>,
                ].map((el, i) => <motion.div key={i} variants={{ hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } } }}>{el}</motion.div>)}
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
                className="bg-white rounded-[28px] border border-forest/7 p-6 mt-7 shadow-sm">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="font-display font-bold text-5xl text-forest leading-none">{money(priceOf(p))}</span>
                      {p.discountPrice && <span className="text-xl font-bold text-forest/35 line-through">{money(p.price)}</span>}
                    </div>
                    <p className="text-xs font-extrabold text-forest/50 mt-2">Per {p.unit}{p.discountPrice ? ` · you save ${money(p.price - p.discountPrice)}` : ""}</p>
                  </div>
                  <span className={`inline-flex items-center gap-2 text-xs font-extrabold px-3.5 py-2 rounded-full ${p.stock > 10 ? "bg-limelight text-moss" : p.stock > 0 ? "bg-carrot/15 text-[#9a5a08]" : "bg-tomato/12 text-tomato"}`}>
                    <span className="relative flex w-2 h-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-60" /><span className="relative inline-flex rounded-full w-2 h-2 bg-current" /></span>
                    {p.stock > 0 ? `${p.stock} in stock` : "Sold out today"}</span>
                </div>
                <div className="h-2 bg-parchment rounded-full overflow-hidden mt-4">
                  <motion.div className={`h-full rounded-full ${p.stock > 10 ? "bg-leaf" : "bg-carrot"}`} initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, p.stock)}%` }} transition={{ duration: 1, delay: 0.7, ease: EASE }} />
                </div>
                {p.stock > 0 && p.stock <= 10 && <p className="text-xs font-extrabold text-tomato mt-2 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5" /> Selling quickly — the manager won&apos;t restock this until tomorrow morning.</p>}

                <div className="flex flex-wrap items-center gap-3 mt-6">
                  <div className="flex items-center gap-1 bg-cream rounded-full p-1.5 border border-forest/10">
                    <motion.button whileTap={{ scale: 0.8 }} onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 rounded-full bg-white grid place-items-center text-forest shadow-sm"><Minus className="w-4 h-4" /></motion.button>
                    <motion.span key={qty} initial={{ scale: 1.6, color: "#e4572e" }} animate={{ scale: 1, color: "#0c2b1d" }} className="w-10 text-center font-extrabold text-lg">{qty}</motion.span>
                    <motion.button whileTap={{ scale: 0.8 }} onClick={() => setQty(Math.min(p.stock || 1, qty + 1))} className="w-10 h-10 rounded-full bg-forest grid place-items-center text-lime shadow-sm"><Plus className="w-4 h-4" /></motion.button>
                  </div>
                  <motion.button whileHover={p.stock ? { scale: 1.03 } : {}} whileTap={{ scale: 0.97 }} disabled={!p.stock || busy === "add"}
                    onClick={async () => { setBusy("add"); await addToCart(p, qty); setBusy(""); }}
                    className={btnPrimary + " flex-1 !py-4 min-w-48"}>
                    {busy === "add" ? <Spinner /> : <ShoppingBasket className="w-5 h-5" />} {p.stock ? `Add to Cart · ${money(priceOf(p) * qty)}` : "Out of stock"}</motion.button>
                  <motion.button whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.08 }} onClick={() => toggleWish(p)} aria-label="Wishlist"
                    className="w-[54px] h-[54px] grid place-items-center rounded-full border-2 border-forest/12 bg-white">
                    <Heart className={`w-5 h-5 ${wish.includes(p.id) ? "fill-tomato text-tomato" : "text-forest/50"}`} /></motion.button>
                </div>
                {p.stock > 0
                  ? <button onClick={async () => { if (await addToCart(p, qty, true)) router.push("/dashboard/checkout"); }}
                      className="w-full text-sm font-extrabold text-moss py-3 mt-1 hover:underline">Buy it now and go straight to checkout →</button>
                  : <button onClick={() => openAI(`${p.name} is out of stock — what should I buy instead?`)}
                      className="w-full inline-flex items-center justify-center gap-2 text-sm font-extrabold text-moss py-3 mt-1 hover:underline"><Sparkles className="w-4 h-4" /> Ask Basket AI for the closest swap</button>}
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  {[[Truck, p.deliveryTime, "Delivery"], [ShieldCheck, "SSLCommerz", "or cash at door"], [RotateCcw, "Replaced", "if it isn't right"]].map(([Icon, a, b]: any) => (
                    <div key={b} className="bg-cream rounded-2xl py-3.5 px-2"><Icon className="w-5 h-5 text-moss mx-auto" />
                      <p className="text-xs font-extrabold text-forest mt-1.5 leading-tight">{a}</p><p className="text-[10px] font-bold text-forest/45">{b}</p></div>))}
                </div>
              </motion.div>

              <div className="flex items-center gap-4 bg-forest paper-dark text-cream rounded-[24px] p-4 mt-4">
                <img src={p.storeImage} alt="" className="w-16 h-16 rounded-2xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-lg leading-tight">{p.storeName} <span className="text-lime text-sm">★ {p.storeRating}</span></p>
                  <p className="text-xs font-semibold text-cream/65 truncate">{p.storeTagline}</p>
                  <p className="text-[11px] font-bold text-cream/50 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3 text-lime" />{p.storeAddress}</p>
                </div>
                <Link href={`/shop?store=${p.storeId}`} className="text-xs font-extrabold bg-lime text-forest px-4 py-2.5 rounded-full shrink-0 hover:bg-limelight transition">All its shelves</Link>
              </div>

              <div className="mt-6 divide-y divide-forest/10 border-y border-forest/10">
                {[["About this product", p.description],
                  ["Units & quantities", `Sold as ${p.unit}. For a household of four, most customers order ${p.category === "Pantry" ? "one every two weeks" : "two to three a week"} — and Basket AI can size the whole basket if you tell it who's eating.`],
                  ["Delivery & replacements", `Packed by ${p.storeName} and delivered in ${p.deliveryTime}. Delivery is ৳60 per store and free past ৳1,500. If anything arrives below standard, the store replaces it on the next rider.`]].map(([t, c], i) => (
                  <div key={t}>
                    <button onClick={() => setOpenAcc(openAcc === i ? -1 : i)} className="w-full flex items-center justify-between py-5 text-left">
                      <span className="font-display font-semibold text-lg text-forest">{t}</span>
                      <motion.span animate={{ rotate: openAcc === i ? 45 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="w-8 h-8 grid place-items-center rounded-full bg-white border border-forest/10 text-moss shrink-0"><Plus className="w-4 h-4" /></motion.span>
                    </button>
                    <AnimatePresence initial={false}>{openAcc === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                        <p className="text-sm text-forest/68 leading-relaxed pb-5 max-w-xl">{c}</p></motion.div>)}</AnimatePresence>
                  </div>))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4 grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3">
            <SectionHead eyebrow="Reviews" title="From people who" accent="actually bought it" />
            {detail.reviews.length === 0
              ? <Empty icon={Star} title="No reviews yet" copy="Only customers whose order was delivered can review a product here — which keeps these honest, if occasionally sparse." />
              : <div className="space-y-4">{detail.reviews.map((r: any, i: number) => (
                <motion.article key={r.id} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }} className="bg-white rounded-[24px] border border-forest/7 p-6 flex gap-4">
                  <Avatar user={r} size="w-12 h-12" />
                  <div><div className="flex flex-wrap items-center gap-2.5"><b className="text-forest">{r.name}</b>
                    <span className="text-[10px] font-extrabold tracking-widest uppercase bg-limelight text-moss px-2.5 py-1 rounded-full flex items-center gap-1"><Check className="w-3 h-3" /> Verified buyer</span>
                    <Stars value={r.rating} /></div>
                    <p className="text-sm text-forest/72 leading-relaxed mt-2">{r.comment}</p>
                    <p className="text-[11px] font-bold text-forest/40 mt-2">{dateOf(r.createdAt)}</p></div>
                </motion.article>))}</div>}
          </div>
          <div className="lg:col-span-2 bg-white rounded-[28px] border border-forest/7 p-6 lg:sticky lg:top-36">
            <h3 className="font-display font-semibold text-xl text-forest">Write a review</h3>
            {detail.purchased ? (
              <form className="mt-4" onSubmit={async e => { e.preventDefault(); setBusy("review");
                try { await call("/api/products", "POST", { action: "review", productId: p.id, ...review });
                  setDetail(await call(`/api/products?id=${p.id}`)); setReview({ rating: 5, comment: "" }); notify("Thank you — your review is live."); }
                catch (err) { notify((err as Error).message, "error"); } finally { setBusy(""); } }}>
                <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map(n => (
                  <motion.button type="button" key={n} whileTap={{ scale: 0.75, rotate: -14 }} whileHover={{ scale: 1.15 }} onClick={() => setReview({ ...review, rating: n })}>
                    <Star className={`w-8 h-8 transition-colors ${n <= review.rating ? "fill-carrot text-carrot" : "text-forest/20"}`} /></motion.button>))}</div>
                <textarea required rows={4} className={input + " mt-4"} placeholder="How was it, honestly?" value={review.comment} onChange={e => setReview({ ...review, comment: e.target.value })} />
                <button disabled={busy === "review"} className={btnPrimary + " w-full mt-4"}>{busy === "review" ? <Spinner /> : "Publish review"}</button>
              </form>
            ) : <p className="text-sm font-semibold text-forest/60 leading-relaxed mt-3">
              You can review {p.name} once an order containing it has been delivered. The check runs on the server, so these stars can&apos;t be bought.</p>}
          </div>
        </section>

        {detail.related.length > 0 && <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
          <SectionHead eyebrow="Same aisle" title="Goes well" accent="with it" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {detail.related.map((r: any, i: number) => <ProductCard key={r.id} p={r} index={i} onAdd={addToCart} onWish={toggleWish} wished={wish.includes(r.id)} />)}
          </div>
        </section>}
      </main>
    );
  };

  /* ---------------- Auth ---------------- */
  const authView = () => {
    const isLogin = page === "login";
    const pw = form.password;
    const rules = [[pw.length >= 6, "At least 6 characters"], [/[A-Z]/.test(pw), "One uppercase letter"], [/[a-z]/.test(pw), "One lowercase letter"]] as any[];
    const next = nextParam;
    return (
      <main className="paper">
        <section className={`max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-2 gap-8 lg:gap-12 ${isLogin ? "items-stretch" : "items-center"}`}>
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: EASE }} className={`relative hidden ${isLogin ? "lg:flex lg:items-center" : "lg:block"}`}>
            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[36px] aspect-[4/4.6] border-[6px] border-white shadow-2xl shadow-forest/25">
              <motion.img src={PX(33366963, 1200)} alt="A green bag of fresh groceries" initial={{ scale: 1.15 }} animate={{ scale: 1 }}
                transition={{ duration: 1.6, ease: EASE }} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 p-8 bg-forest/75 backdrop-blur-sm m-5 rounded-[24px] text-cream">
                <p className="font-display font-medium text-3xl leading-tight">“The sourdough was still warm. I didn&apos;t know delivery could do that.”</p>
                <p className="text-xs font-extrabold tracking-widest uppercase text-lime mt-3">Mitu · Mohammadpur</p>
              </div>
            </div>
            <motion.div animate={{ y: [0, -10, 0], rotate: [-3, -1, -3] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-4 top-24 bg-lime text-forest rounded-[22px] shadow-2xl p-4 w-44">
              <Truck className="w-6 h-6" /><p className="font-display font-bold text-2xl mt-1.5 leading-none">38 min</p>
              <p className="text-[11px] font-extrabold text-forest/65 mt-1">median delivery across Dhaka</p>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: EASE }} className={`w-full max-w-[520px] mx-auto lg:mx-0 ${isLogin ? "lg:flex lg:flex-col lg:justify-center" : ""}`}>
            <p className="text-[11px] font-extrabold tracking-[0.24em] uppercase text-leaf">{isLogin ? "Welcome back" : "Join GreenBasket"}</p>
            <h1 className="font-display font-medium text-4xl sm:text-5xl text-forest leading-[1.05] mt-3">
              {isLogin ? <>The shelves have <span className="italic text-tomato">missed you</span></> : <>Fresh groceries, <span className="italic text-tomato">minus the bazaar</span></>}
            </h1>
            {next && isLogin && <motion.p initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
              className="flex items-center gap-2 bg-limelight text-moss text-[13px] font-extrabold rounded-2xl px-4 py-3 mt-5">
              <Leaf className="w-4 h-4 shrink-0" /> Log in and we&apos;ll take you straight back to what you were looking at.</motion.p>}

            <div className="bg-white rounded-[30px] border border-forest/7 shadow-xl shadow-forest/8 p-6 sm:p-8 mt-7">
              {forgot ? (
                <form onSubmit={async e => { e.preventDefault(); setBusy("auth");
                  try { const r = await call("/api/auth", "POST", { action: "forgot", email: form.email }); notify(r.message); setForgot(false); }
                  catch (err) { notify((err as Error).message, "error"); } finally { setBusy(""); } }}>
                  <h2 className="font-display font-semibold text-2xl text-forest">Forgot your password?</h2>
                  <p className="text-sm font-semibold text-forest/60 mt-2 leading-relaxed">Tell us the email you registered with and we&apos;ll send a reset link.</p>
                  <div className="mt-5"><label className={label}>Email</label>
                    <input required type="email" className={input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
                  <button disabled={busy === "auth"} className={btnPrimary + " w-full !py-4 mt-5"}>{busy === "auth" ? <Spinner /> : "Send the reset link"}</button>
                  <button type="button" onClick={() => setForgot(false)} className="w-full text-sm font-extrabold text-moss py-3">← Back to login</button>
                </form>
              ) : (
                <form onSubmit={async e => {
                  e.preventDefault();
                  if (isLogin) return doLogin(form.email, form.password);
                  if (rules.some(([ok]) => !ok)) return notify("Your password doesn't meet the rules below yet.", "error");
                  setBusy("auth");
                  try {
                    await call("/api/auth", "POST", { action: "register", ...form });
                    sessionStorage.setItem("gb_flash", form.role === "manager" ? "Your store is created. Log in and stock your first shelf." : "Account created. Log in and start your first basket.");
                    router.push("/login");
                  } catch (err) { notify((err as Error).message, "error"); } finally { setBusy(""); }
                }}>
                  {!isLogin && <>
                    <label className={label}>I am joining as</label>
                    <div className="grid grid-cols-2 gap-3 mb-5">
                      {[[ShoppingBasket, "customer", "Normal User", "Order from local stores"], [Store, "manager", "Store Manager", "Sell your own groceries"]].map(([Icon, v, t, c]: any) => (
                        <button type="button" key={v} onClick={() => setForm({ ...form, role: v })}
                          className={`relative rounded-[20px] border-2 p-4 text-left transition ${form.role === v ? "border-moss bg-limelight/70" : "border-forest/10 hover:border-forest/30"}`}>
                          <Icon className="w-6 h-6 text-moss" />
                          <span className="block font-extrabold text-forest text-sm mt-2">{t}</span>
                          <span className="block text-[11px] font-semibold text-forest/55 mt-0.5 leading-snug">{c}</span>
                          {form.role === v && <motion.span layoutId="role-check" transition={{ type: "spring", stiffness: 380, damping: 26 }}
                            className="absolute top-3 right-3 w-5 h-5 rounded-full bg-moss text-lime grid place-items-center"><Check className="w-3 h-3" strokeWidth={4} /></motion.span>}
                        </button>))}
                    </div>
                    <div className="space-y-4">
                      <div><label className={label}>Full name *</label><input required className={input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ayesha Rahman" /></div>
                      <div>
                        <label className={label}>Photo (device or URL)</label>
                        <div className="flex gap-3 items-center">
                          <div className="w-14 h-14 rounded-2xl bg-parchment overflow-hidden shrink-0 grid place-items-center text-forest/35 border border-forest/10">
                            {form.photoUrl ? <img src={form.photoUrl} alt="" className="w-full h-full object-cover" /> : <User className="w-5 h-5" />}
                          </div>
                          <div className="flex-1 space-y-2">
                            <label className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-forest/20 py-2 text-xs font-bold text-forest cursor-pointer hover:border-leaf hover:bg-limelight/50 transition">
                              Upload from device
                              <input type="file" accept="image/*" className="hidden" onChange={e => { const f=e.target.files?.[0]; if(!f) return; if(f.size>2000000) return notify('Please pick an image under 2 MB.','error'); const r=new FileReader(); r.onload=async()=>{ const dataUrl=String(r.result); try{ const up=await call('/api/upload','POST',{image:dataUrl}); setForm((s:any)=>({...s,photoUrl:up.url||dataUrl})); notify('Photo uploaded.'); } catch { setForm((s:any)=>({...s,photoUrl:dataUrl})); } }; r.readAsDataURL(f); }} />
                            </label>
                            <input className={input} value={form.photoUrl?.startsWith('data:') ? '' : form.photoUrl} onChange={e => setForm({ ...form, photoUrl: e.target.value })} placeholder="or paste an image URL (optional)" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <AnimatePresence initial={false}>{form.role === "manager" && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                        <div className="grid grid-cols-2 gap-3 pt-4">
                          <div><label className={label}>Store name</label><input className={input} value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} placeholder="Harbour Fresh" /></div>
                          <div><label className={label}>Area in Dhaka</label><input className={input} value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} placeholder="Badda" /></div>
                        </div>
                        <p className="text-[11px] font-semibold text-forest/50 mt-2">We&apos;ll create your store immediately — you can stock it the moment you log in.</p>
                      </motion.div>)}</AnimatePresence>
                  </>}
                  <div className="space-y-4 mt-4">
                    <div><label className={label}>Email *</label>
                      <input required type="email" className={input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
                    <div>
                      <div className="flex items-center justify-between"><label className={label}>Password *</label>
                        {isLogin && <button type="button" onClick={() => setForgot(true)} className="text-xs font-extrabold text-moss mb-1.5 hover:underline">Forgot password?</button>}</div>
                      <div className="relative">
                        <input required type={showPw ? "text" : "password"} className={input + " !pr-12"} value={pw} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                        <button type="button" onClick={() => setShowPw(o => !o)} aria-label="Show password" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-forest/40 hover:text-forest">
                          {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                      </div>
                      {!isLogin && <ul className="flex flex-wrap gap-2 mt-3">
                        {rules.map(([ok, t]: any) => (
                          <motion.li key={t} animate={{ scale: ok ? [1, 1.12, 1] : 1 }} transition={{ duration: 0.35 }}
                            className={`flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1.5 rounded-full transition-colors ${ok ? "bg-moss text-lime" : "bg-parchment text-forest/50"}`}>
                            {ok ? <Check className="w-3 h-3" strokeWidth={4} /> : <X className="w-3 h-3" />}{t}</motion.li>))}
                      </ul>}
                    </div>
                  </div>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy === "auth"} className={btnPrimary + " w-full !py-4 !text-base mt-6"}>
                    {busy === "auth" ? <><Spinner /> {isLogin ? "Checking your details…" : "Creating your account…"}</> : isLogin ? <>Login <ArrowRight className="w-4 h-4" /></> : <>Register <Sprout className="w-4 h-4" /></>}
                  </motion.button>
                  <div className="flex items-center gap-3 my-5"><span className="flex-1 h-px bg-forest/12" /><span className="text-[10px] font-extrabold tracking-widest uppercase text-forest/40">or</span><span className="flex-1 h-px bg-forest/12" /></div>
                  <button type="button" disabled={busy === "google"} onClick={async () => {
                      setBusy("google");
                      try {
                        const next = new URLSearchParams(window.location.search).get("next") || "/dashboard/overview";
                        const r = await call(`/api/auth/google/start?next=${encodeURIComponent(next)}`);
                        if (r?.url) window.location.href = r.url;
                        else throw new Error("Google sign-in is not available.");
                      } catch (e) { notify((e as Error).message, "error"); setBusy(""); }
                    }}
                    className="w-full flex items-center justify-center gap-3 rounded-full border-2 border-forest/14 bg-white py-3.5 font-extrabold text-sm text-forest hover:border-forest/40 hover:shadow-lg transition disabled:opacity-60">
                    {busy === "google" ? <Spinner className="text-moss" /> : <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.3a12 12 0 0 0 0 11z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l2.8-2.7A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.3 6.5l4 3.1C6.3 6.8 8.9 4.7 12 4.7z"/></svg>}
                    {busy === "google" ? "Connecting to Google?" : "Continue with Google"}</button>
                  <p className="text-[11px] font-semibold text-forest/55 leading-relaxed mt-3 text-center">Google sign-in creates a customer account by default. Store managers should register/log in with the store manager email & password.</p>
                  <p className="text-sm font-semibold text-forest/60 text-center mt-6">
                    {isLogin ? <>New here? <Link href="/register" className="font-extrabold text-moss hover:underline">Create an account</Link></>
                      : <>Already have a basket? <Link href="/login" className="font-extrabold text-moss hover:underline">Log in</Link></>}
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </section>
      </main>
    );
  };

  /* ---------------- Payment callbacks ---------------- */
  const paymentView = () => {
    const orders = Array.isArray(payment?.orders) ? payment.orders : [];
    const txs = Array.isArray(payment?.transactions) ? payment.transactions : [];
    const txFor = (o: any) => txs.find((t: any) => String(t.orderId ?? t.order ?? "") === String(o.id ?? "") || String(t.orderNumber ?? "") === String(o.orderNumber ?? "")) || txs[0];
    const statuses = orders.map((o: any) => String(o.paymentStatus || o.status || "").toLowerCase());
    const paid = result === "success" || statuses.includes("paid");
    const failed = statuses.includes("failed") || result === "fail";
    const cancelled = !paid && (statuses.includes("cancelled") || result === "cancel");
    const cfg: any = paid
      ? { title: "Payment confirmed", italic: "The stores are packing.", color: "bg-moss text-lime",
          copy: "The payment gateway confirmed this order, so its status is updated from the server record and your basket is cleared." }
      : failed
      ? { title: "That payment", italic: "didn't go through.", color: "bg-tomato text-white",
          copy: "The gateway declined it, so the order is cancelled and the transaction is recorded as Failed - but your basket is exactly as you left it. Try again, or pay in cash at the door." }
      : cancelled
      ? { title: "Payment cancelled", italic: "No harm done.", color: "bg-carrot text-forest",
          copy: "You backed out at the gateway, so nothing was charged. The order is cancelled, the transaction logged, and your basket is still full whenever you're ready." }
      : { title: "Checking payment", italic: "One moment.", color: "bg-carrot text-forest", copy: "We're confirming the latest status from the server." };
    return (
      <main className="paper min-h-[70vh] grid place-items-center px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 50, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: EASE }}
          className="bg-white rounded-[36px] border border-forest/7 shadow-2xl shadow-forest/12 p-7 sm:p-12 max-w-lg w-full text-center relative overflow-hidden">
          {paid && Array.from({ length: 18 }).map((_, i) => (
            <motion.span key={i} aria-hidden
              initial={{ y: -20, x: 0, opacity: 0, rotate: 0 }}
              animate={{ y: 460, x: (i % 2 ? 1 : -1) * (20 + (i * 13) % 70), opacity: [0, 1, 1, 0], rotate: 320 }}
              transition={{ duration: 2.4 + (i % 5) * 0.3, delay: 0.5 + i * 0.07, ease: "easeIn" }}
              className="absolute top-0 w-2.5 h-4 rounded-sm pointer-events-none"
              style={{ left: `${6 + (i * 53) % 88}%`, background: ["#c6e265", "#e4572e", "#f08a24", "#2f7d4f"][i % 4] }} />))}
          <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 13 }}
            className={`inline-grid place-items-center w-24 h-24 rounded-full ${cfg.color} shadow-xl`}>
            {paid
              ? <svg viewBox="0 0 52 52" className="w-14 h-14"><motion.path d="M14 27l8 8 16-18" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} /></svg>
              : failed ? <TriangleAlert className="w-11 h-11" /> : <X className="w-11 h-11" />}
          </motion.span>
          <h1 className="font-display font-medium text-4xl text-forest mt-7 leading-tight">{cfg.title}<br /><span className="italic text-moss">{cfg.italic}</span></h1>
          <p className="text-sm text-forest/68 leading-relaxed mt-4 max-w-sm mx-auto">{paymentError || cfg.copy}</p>
          {!payment && !paymentError && <div className="flex justify-center mt-8"><span className="flex items-center gap-2.5 text-sm font-extrabold text-moss"><Spinner /> Confirming with the gateway…</span></div>}
          {payment && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-cream rounded-[24px] p-5 mt-8 text-left space-y-3">
              {Array.from(new Map(orders.map((o: any, i: number) => [String(o?.id ?? o?.orderNumber ?? `ord-${i}`), o])).values()).map((o: any, i: number) => {
                const tx = txFor(o);
                const pStatus = String(o.paymentStatus || tx?.status || (paid ? "Paid" : failed ? "Failed" : cancelled ? "Cancelled" : "Unpaid"));
                return (
                <div key={`${String(o.id ?? o.orderNumber ?? "ord")}-${i}`} className="flex items-center gap-3">
                  <div className="flex -space-x-2">{(o.items || []).slice(0, 3).map((it: any, idx: number) => <img key={`${String(o.id ?? i)}-${String(it.productId ?? idx)}-${idx}`} src={it.image} alt="" className="w-10 h-10 rounded-xl object-cover border-2 border-cream" />)}</div>
                  <div className="flex-1 min-w-0"><p className="font-extrabold text-forest text-sm">{o.orderNumber}</p>
                    <p className="text-[11px] font-mono font-bold text-forest/45 truncate">{tx?.transactionId || "No transaction ID"} - {pStatus}</p></div>
                  <Pill value={o.status || (paid ? "Confirmed" : "Pending")} /><span className="font-display font-bold text-lg text-forest">{money(o.total)}</span>
                </div>);
              })}
              <div className="border-t border-dashed border-forest/20 pt-3 flex justify-between items-center">
                <span className="text-[10px] font-extrabold tracking-widest uppercase text-forest/45">{paid ? "Paid" : "Total"}</span>
                <span className="font-display font-bold text-2xl text-forest">{money(payment.total)}</span></div>
            </motion.div>)}
          <div className="flex flex-wrap justify-center gap-2.5 mt-8">
            {paid
              ? <><Link href="/dashboard/orders" className={btnPrimary}><PackageCheck className="w-4 h-4" /> Track my order</Link>
                  <Link href="/shop" className={btnGhost}>Keep shopping</Link></>
              : <><Link href="/dashboard/checkout" className={btnPrimary}><RotateCcw className="w-4 h-4" /> Back to checkout</Link>
                  <Link href="/dashboard/cart" className={btnGhost}>Review my basket</Link></>}
          </div>
        </motion.div>
      </main>
    );
  };

  /* ---------------- AI drawer, toast, splash, Google ---------------- */
  const aiDrawer = () => (
    <>
      <AnimatePresence>{!aiOpen && (
        <motion.button initial={{ scale: 0, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, y: 30 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.6 }} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
          onClick={() => setAiOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-forest text-lime font-extrabold text-sm pl-2 pr-5 py-2 rounded-full shadow-2xl shadow-forest/40">
          <span className="relative w-10 h-10 rounded-full bg-lime text-forest grid place-items-center">
            <Sparkles className="w-5 h-5" />
            <motion.span animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }} transition={{ duration: 2.2, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-2 border-lime" /></span>
          Ask Basket AI
        </motion.button>)}</AnimatePresence>
      <AnimatePresence>{aiOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAiOpen(false)}
            className="fixed inset-0 z-50 bg-forest/45 backdrop-blur-[2px]" />
          <motion.aside initial={{ x: "105%" }} animate={{ x: 0 }} exit={{ x: "105%" }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[440px] bg-cream shadow-2xl flex flex-col sm:rounded-l-[32px] overflow-hidden">
            <div className="bg-forest paper-dark text-cream p-5 flex items-center gap-3.5">
              <motion.span animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-12 h-12 rounded-[16px_16px_16px_4px] bg-lime text-forest grid place-items-center shrink-0"><Sprout className="w-6 h-6" /></motion.span>
              <div className="flex-1"><h3 className="font-display font-semibold text-xl leading-none">Basket AI</h3>
                <p className="text-[11px] font-bold text-cream/60 mt-1.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-lime animate-pulse" /> Gemini · grounded in today&apos;s live stock</p></div>
              <button onClick={() => setAiOpen(false)} className="w-9 h-9 grid place-items-center rounded-full bg-white/10 hover:bg-white/20 transition"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={m.role === "user" ? "flex justify-end" : "flex gap-2.5"}>
                  {m.role === "ai" && <span className="w-8 h-8 rounded-full bg-lime grid place-items-center shrink-0 mt-1"><Sprout className="w-4 h-4 text-forest" /></span>}
                  <div className={`max-w-[86%] rounded-[20px] px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line font-medium ${
                    m.role === "user" ? "bg-forest text-cream rounded-br-md" : "bg-white text-forest/85 rounded-bl-md shadow-sm border border-forest/6"}`}>
                    {m.text}
                    {m.productIds?.length > 0 && <div className="space-y-2 mt-3.5 pt-3.5 border-t border-forest/10">
                      {m.productIds.map((pid: number) => products.find(p => p.id === pid)).filter(Boolean).map((p: any, k: number) => (
                        <motion.div key={p.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + k * 0.08 }}
                          className="flex items-center gap-2.5 bg-cream rounded-2xl p-2 pr-2.5">
                          <img src={p.image} alt="" className="w-11 h-11 rounded-xl object-cover" />
                          <div className="flex-1 min-w-0"><p className="text-[13px] font-extrabold text-forest leading-tight truncate">{p.name}</p>
                            <p className="text-[11px] font-bold text-forest/50">{p.unit} · {p.storeName}</p></div>
                          <span className="font-display font-bold text-forest">{money(priceOf(p))}</span>
                          <motion.button whileTap={{ scale: 0.8 }} disabled={!p.stock} onClick={() => addToCart(p)} aria-label={`Add ${p.name}`}
                            className="w-9 h-9 rounded-full bg-forest text-lime grid place-items-center shrink-0 disabled:opacity-30"><Plus className="w-4 h-4" strokeWidth={3} /></motion.button>
                        </motion.div>))}
                    </div>}
                  </div>
                </motion.div>))}
              {aiBusy && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2.5 items-center">
                <span className="w-8 h-8 rounded-full bg-lime grid place-items-center"><Sprout className="w-4 h-4 text-forest" /></span>
                <span className="bg-white rounded-[20px] rounded-bl-md px-4 py-3.5 flex items-center gap-2 shadow-sm">
                  {[0, 1, 2].map(i => <motion.span key={i} animate={{ y: [0, -7, 0] }} transition={{ duration: 0.75, repeat: Infinity, delay: i * 0.13 }}
                    className="w-2 h-2 rounded-full bg-moss" />)}
                  <span className="text-[11px] font-extrabold text-forest/45 ml-1">Checking the shelves…</span></span>
              </motion.div>}
              {messages.length <= 2 && !aiBusy && <div className="flex flex-wrap gap-2 pt-1">
                {["Weekly shop for four", "Biryani for four", "Today's best offers", "Healthy dinners", "Mangoes are out — what instead?", "How much rice do I need?"].map((q, i) => (
                  <motion.button key={q} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06, type: "spring", stiffness: 300, damping: 17 }}
                    whileHover={{ scale: 1.05 }} onClick={() => sendAI(q)}
                    className="bg-white border-2 border-forest/12 text-xs font-extrabold text-forest px-3.5 py-2 rounded-full hover:border-moss hover:bg-limelight transition">{q}</motion.button>))}
              </div>}
              <div ref={chatEnd} />
            </div>
            <form onSubmit={e => { e.preventDefault(); sendAI(); }} className="p-4 bg-white border-t border-forest/8">
              <div className="flex items-center gap-2 bg-cream border-2 border-forest/10 rounded-full p-1.5 pl-5 focus-within:border-leaf transition-colors">
                <input value={aiInput} onChange={e => setAiInput(e.target.value)} placeholder="Ask about meals, quantities, offers…"
                  className="flex-1 min-w-0 bg-transparent outline-none text-sm font-semibold placeholder:text-forest/35" />
                <motion.button whileHover={{ scale: 1.08, rotate: -8 }} whileTap={{ scale: 0.9 }} disabled={aiBusy || !aiInput.trim()}
                  className="w-11 h-11 rounded-full bg-forest text-lime grid place-items-center shrink-0 disabled:opacity-40"><Send className="w-[18px] h-[18px]" /></motion.button>
              </div>
              <p className="text-[10px] font-semibold text-forest/40 text-center mt-2.5">Recommendations come from live stock. Prices are always confirmed at checkout.</p>
            </form>
          </motion.aside>
        </>)}</AnimatePresence>
    </>
  );

  if (page === "dashboard") {
    if (!authReady || !user) return (
      <div className="min-h-screen bg-forest paper-dark grid place-items-center">
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-center">
          <span className="inline-grid place-items-center w-16 h-16 rounded-[20px_20px_20px_5px] bg-lime text-forest"><Sprout className="w-8 h-8" /></span>
          <p className="text-cream/70 text-sm font-extrabold mt-4 tracking-wide">Opening your dashboard…</p>
        </motion.div>
      </div>);
    return <>
      <Dashboard ctx={{ user, setUser, tab, goTab, dash, dashLoading, cart, setCart, wish, products, stores, call, notify, loadDash, refreshAll, addToCart, toggleWish, router, openAI, logout }} />
      {aiDrawer()}{toastView()}
    </>;
  }

  function toastView() {
    return (
      <AnimatePresence>{toast && (
        <motion.div key={toast.id} initial={{ opacity: 0, y: 60, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] w-[calc(100%-2rem)] max-w-md">
          <div className={`flex items-center gap-3 rounded-full pl-2 pr-5 py-2 shadow-2xl ${toast.type === "error" ? "bg-tomato text-white" : "bg-forest text-cream"}`}>
            <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.12, type: "spring", stiffness: 350, damping: 13 }}
              className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${toast.type === "error" ? "bg-white text-tomato" : "bg-lime text-forest"}`}>
              {toast.type === "error" ? <TriangleAlert className="w-4 h-4" /> : <Check className="w-[18px] h-[18px]" strokeWidth={3.5} />}</motion.span>
            <p className="text-sm font-extrabold leading-snug py-1">{toast.msg}</p>
            <button onClick={() => setToast(null)} className="ml-auto opacity-70 hover:opacity-100 shrink-0"><X className="w-4 h-4" /></button>
          </div>
          <motion.span initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 3.4, ease: "linear" }}
            className="block h-1 bg-lime rounded-full mx-8 -mt-1 origin-left" />
        </motion.div>)}</AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream" suppressHydrationWarning>
      <motion.div style={{ scaleX: mounted ? progress : 0 }} className="fixed top-0 inset-x-0 h-[3px] bg-tomato z-[60] origin-left" />
      <AnimatePresence>{splash && (
        <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.7, ease: EASE }}
          className="fixed inset-0 z-[80] bg-forest paper-dark grid place-items-center">
          <div className="text-center">
            <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 13 }}
              className="inline-grid place-items-center w-20 h-20 rounded-[26px_26px_26px_6px] bg-lime text-forest shadow-2xl"><Sprout className="w-10 h-10" /></motion.span>
            <h1 className="font-display font-semibold text-4xl text-cream mt-6">
              {"GreenBasket".split("").map((c, i) => (
                <motion.span key={i} initial={{ opacity: 0, y: 26, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ delay: 0.2 + i * 0.045, duration: 0.55, ease: EASE }} className={`inline-block ${i >= 5 ? "italic text-lime" : ""}`}>{c}</motion.span>))}
            </h1>
            <div className="w-44 h-1.5 bg-white/15 rounded-full mx-auto mt-7 overflow-hidden">
              <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ duration: 1.2, ease: EASE }} className="h-full bg-lime rounded-full" /></div>
            <p className="text-[10px] font-extrabold tracking-[0.3em] uppercase text-cream/50 mt-4">Sorting this morning&apos;s vegetables</p>
          </div>
        </motion.div>)}</AnimatePresence>

      {nav()}
      <div className="flex-1 flex flex-col">
        {page === "home" && home()}
        {page === "shop" && shopView()}
        {page === "details" && detailsView()}
        {(page === "login" || page === "register") && authView()}
        {page === "payment" && paymentView()}
      </div>
      {footer()}
      {aiDrawer()}
      {toastView()}
    </div>
  );
}
