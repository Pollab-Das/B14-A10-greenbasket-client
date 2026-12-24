"use client";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, ShoppingBasket, CreditCard, ClipboardList, Heart, User, Store, PlusCircle,
  Users, Receipt, Globe, LogOut, Package, Boxes, TrendingUp, Truck, CircleDollarSign, TriangleAlert,
  PackageCheck, Search, Pencil, Trash2, X, Check, Minus, Plus, MapPin, Phone, Clock, Sparkles,
  Banknote, ShieldCheck, ArrowRight, RotateCcw, ImagePlus, BadgePercent, ChevronDown, Home, Sprout, Sun, Moon,
} from "lucide-react";
import { Avatar, BarChart, Counter, Donut, EASE, Empty, Logo, Pill, ProductCard, Spinner, btnGhost, btnPrimary, dateOf, input, label, money, priceOf } from "./ui";

export const CATEGORIES = ["Vegetables", "Fruits", "Dairy & Eggs", "Bakery", "Pantry", "Meat & Fish", "Beverages", "Household"];
export const ORDER_STATUSES = ["Pending", "Confirmed", "Processing", "Ready for Delivery", "Out for Delivery", "Delivered", "Cancelled"];

const dedupeBy = (rows: any[], ...pickers: Array<(row: any) => any>) => {
  let out = Array.isArray(rows) ? rows.slice() : [];
  pickers.forEach(pick => {
    const seen = new Set<string>();
    out = out.filter(row => {
      const value = pick(row);
      if (value === undefined || value === null || value === "") return true;
      const key = String(value).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  });
  return out;
};
const uniqKey = (row: any, i: number, seed = "row") =>
  `${seed}-${String(row?.id ?? row?.slug ?? row?.code ?? row?.email ?? row?.storeId ?? row?.name ?? row?.category ?? i)}-${i}`;

const Panel = ({ title, sub, children, className = "", right }: any) => (
  <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }}
    className={`bg-white rounded-[26px] border border-forest/6 shadow-[0_2px_14px_rgba(12,43,29,0.05)] p-5 sm:p-6 ${className}`}>
    {(title || right) && <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div>{title && <h3 className="font-display font-semibold text-xl text-forest">{title}</h3>}
        {sub && <p className="text-xs font-semibold text-forest/45 mt-0.5">{sub}</p>}</div>{right}</div>}
    {children}
  </motion.section>
);

function StatCard({ icon: Icon, label: l, value, prefix, tone, i, note }: any) {
  const tones: any = {
    forest: "bg-forest text-lime", lime: "bg-limelight text-moss",
    tomato: "bg-tomato/12 text-tomato", carrot: "bg-carrot/15 text-[#9a5a08]",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 26, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: i * 0.06, ease: EASE }} whileHover={{ y: -5 }}
      className="bg-white rounded-[24px] border border-forest/6 p-5 shadow-[0_2px_14px_rgba(12,43,29,0.05)]">
      <div className={`w-11 h-11 rounded-2xl grid place-items-center ${tones[tone] || tones.lime}`}><Icon className="w-5 h-5" /></div>
      <p className="font-display font-bold text-[30px] leading-none text-forest mt-4">
        <Counter value={value || 0} prefix={prefix || ""} /></p>
      <p className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-forest/45 mt-2">{l}</p>
      {note && <p className="text-xs font-semibold text-forest/50 mt-1">{note}</p>}
    </motion.div>
  );
}

export function cartMath(cart: any[], discount = 0) {
  const subtotal = cart.reduce((a, i) => a + priceOf(i) * i.qty, 0);
  const byStore: Record<string, { name: string; subtotal: number }> = {};
  cart.forEach(i => { byStore[i.storeId] ||= { name: i.storeName, subtotal: 0 }; byStore[i.storeId].subtotal += priceOf(i) * i.qty; });
  const groups = Object.values(byStore).map(g => ({ ...g, delivery: g.subtotal >= 1500 ? 0 : 60 }));
  const delivery = groups.reduce((a, g) => a + g.delivery, 0);
  const savings = cart.reduce((a, i) => a + (i.discountPrice ? (i.price - i.discountPrice) * i.qty : 0), 0);
  return { subtotal, delivery, groups, savings, total: subtotal - discount + delivery, count: cart.reduce((a, i) => a + i.qty, 0) };
}

export default function Dashboard({ ctx }: { ctx: any }) {
  const { user, tab, goTab, dash, dashLoading, cart, setCart, wish, products, call, notify, loadDash, refreshAll, addToCart, toggleWish, router, openAI, logout, setUser } = ctx;
  const [roleDraft, setRoleDraft] = useState<Record<string, string>>({});
  const [txFilter, setTxFilter] = useState("All");
  const [orderFilter, setOrderFilter] = useState("All");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const blank = { name: "", category: "Vegetables", description: "", unit: "1 kg", price: "", discountPrice: "", stock: "20", image: "", featured: false };
  const [form, setForm] = useState<any>(blank);
  const [coupon, setCoupon] = useState({ code: "", percent: "10", maxDiscount: "200", minOrder: "500", usageLimit: "100", expires: "2027-12-31" });
  const [profile, setProfile] = useState<any>(() => ({ name: user.name, photoUrl: user.photoUrl || "", phone: user.phone || "", address: user.address || "" }));
  const [checkout, setCheckout] = useState<any>(() => ({ name: user.name, phone: user.phone || "", address: user.address || "", slot: "As soon as possible", method: "Stripe", instructions: "" }));
  const [couponCode, setCouponCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number; len: number } | null>(null);
  const [storeEdits, setStoreForm] = useState<any>(null);
  const activeCoupon = applied && applied.len === cart.length ? applied : null;
  const [gateway, setGateway] = useState<any>(null);
  const [gatewayCard, setGatewayCard] = useState({ number: "4111 1111 1111 1111", expiry: "12/28", cvc: "123", method: "card" });
  const sandboxGateway = process.env.NEXT_PUBLIC_ENABLE_PAYMENT_SANDBOX === "1";
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("gb_theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);
  function toggleTheme() { const next = theme === "dark" ? "light" : "dark"; setTheme(next); try { localStorage.setItem("gb_theme", next); } catch {} document.documentElement.classList.toggle("dark", next === "dark"); document.documentElement.style.colorScheme = next === "dark" ? "dark" : "light"; }

  const stats = dash?.stats || {};
  const orders: any[] = dedupeBy(dash?.orders, (o: any) => o.id, (o: any) => o.orderNumber, (o: any) => `${o.createdAt ?? ""}-${o.customerName ?? ""}-${o.total ?? ""}`);
  const math = useMemo(() => cartMath(cart, activeCoupon?.discount || 0), [cart, activeCoupon]);
  const storeForm = storeEdits || (dash?.store ? { name: dash.store.name || "", tagline: dash.store.tagline || "", area: dash.store.area || "", address: dash.store.address || "", deliveryTime: dash.store.deliveryTime || "30-40 min", image: dash.store.image || "" } : null);

  const menus: Record<string, [string, string, any][]> = {
    admin: [["overview", "Overview", LayoutDashboard], ["managers", "Store Managers", Users], ["transactions", "Transactions", Receipt], ["platform", "Stores & Coupons", Globe], ["profile", "Admin Profile", User]],
    manager: [["overview", "Overview", LayoutDashboard], ["store", "My Store", Store], ["add-product", "Add Product", PlusCircle], ["orders", "Manage Orders", ClipboardList], ["cart", "My Basket", ShoppingBasket], ["profile", "Manager Profile", User]],
    customer: [["overview", "Overview", LayoutDashboard], ["cart", "My Cart", ShoppingBasket], ["checkout", "Checkout", CreditCard], ["orders", "My Orders", ClipboardList], ["wishlist", "Wishlist", Heart], ["profile", "Profile", User]],
  };
  const menu = menus[user.role] || menus.customer;
  const titles: Record<string, [string, string]> = {
    overview: [`Good to see you, ${user.name.split(" ")[0]}`, user.role === "admin" ? "The whole marketplace, computed live from the database." : user.role === "manager" ? `Here's how ${dash?.store?.name || "your store"} is doing today.` : "Your baskets, deliveries and spending at a glance."],
    cart: ["My Cart", "Adjust quantities and watch the totals settle themselves."],
    checkout: ["Checkout", "Tell us where it's going, then pay however suits you."],
    orders: [user.role === "manager" ? "Manage Orders" : "My Orders", user.role === "manager" ? "Confirm, prepare and send orders out for delivery." : "Track every delivery from the shelf to your door."],
    wishlist: ["Wishlist", "The things you keep meaning to buy, kept safe."],
    store: ["My Store", "Every product on your shelves — and only yours."],
    "add-product": ["Add a Product", "It appears in the shop the moment you save it."],
    managers: ["Store Managers", "Activate or deactivate the people running your stores."],
    transactions: ["Transactions", "Every SSLCommerz and cash-on-delivery payment."],
    platform: ["Stores, Customers & Coupons", "The platform behind the marketplace."],
    profile: ["Profile", "Keep your details current for smoother deliveries."],
  };

  async function act(key: string, fn: () => Promise<void>) {
    setBusy(key);
    try { await fn(); } catch (e) { notify((e as Error).message, "error"); } finally { setBusy(""); }
  }
  const cartCall = async (body: any) => { const r = await call("/api/cart", "POST", body); setCart(r.cart); if (r.capped) notify("That's everything the store has in stock.", "error"); };

  async function uploadImage(e: any, set: (v: any) => void, key = "image", current?: any) {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 2_000_000) return notify("Please pick an image under 2 MB.", "error");
    const r = new FileReader();
    r.onload = async () => {
      const dataUrl = String(r.result);
      try {
        const up = await call("/api/upload", "POST", { image: dataUrl });
        const url = up.url || dataUrl;
        if (current && typeof current === 'object') set({ ...current, [key]: url }); else set(url);
        notify("Image uploaded.");
      } catch {
        if (current && typeof current === 'object') set({ ...current, [key]: dataUrl }); else set(dataUrl);
      }
    };
    r.readAsDataURL(f);
  }

  const productFields = (f: any, set: (v: any) => void) => (
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className={label}>Product image</label>
        <div className="flex gap-3 items-stretch">
          <div className="w-24 h-20 rounded-2xl bg-parchment overflow-hidden shrink-0 grid place-items-center text-forest/30">
            {f.image ? <img src={f.image} alt="" className="w-full h-full object-cover" /> : <ImagePlus className="w-6 h-6" />}
          </div>
          <div className="flex-1 space-y-2">
            <label className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-forest/20 py-2.5 text-sm font-bold text-forest cursor-pointer hover:border-leaf hover:bg-limelight/50 transition">
              <ImagePlus className="w-4 h-4" /> Upload an image
              <input type="file" accept="image/*" className="hidden" onChange={e => uploadImage(e, set, "image", f)} />
            </label>
            <input className={input} placeholder="…or paste an image URL" value={f.image?.startsWith("data:") ? "" : f.image} onChange={e => set({ ...f, image: e.target.value })} />
          </div>
        </div>
      </div>
      <div className="sm:col-span-2"><label className={label}>Product name *</label>
        <input className={input} placeholder="e.g. Deshi Vine Tomatoes" value={f.name} onChange={e => set({ ...f, name: e.target.value })} /></div>
      <div><label className={label}>Category</label>
        <select className={input} value={f.category} onChange={e => set({ ...f, category: e.target.value })}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <div><label className={label}>Store name</label>
        <input className={`${input} bg-parchment/60 font-bold text-forest`} value={dash?.store?.name || "Your store"} disabled /></div>
      <div className="sm:col-span-2"><label className={label}>Description</label>
        <textarea rows={3} className={input} placeholder="Where it comes from, how it tastes, how long it keeps…" value={f.description} onChange={e => set({ ...f, description: e.target.value })} /></div>
      <div><label className={label}>Price (৳) *</label>
        <input type="number" min="1" className={input} value={f.price} onChange={e => set({ ...f, price: e.target.value })} /></div>
      <div><label className={label}>Discounted price (৳)</label>
        <input type="number" min="0" className={input} placeholder="Optional" value={f.discountPrice ?? ""} onChange={e => set({ ...f, discountPrice: e.target.value })} /></div>
      <div><label className={label}>Unit</label>
        <input className={input} placeholder="1 kg, 500 g, 12 pcs…" value={f.unit} onChange={e => set({ ...f, unit: e.target.value })} /></div>
      <div><label className={label}>Stock quantity</label>
        <input type="number" min="0" className={input} value={f.stock} onChange={e => set({ ...f, stock: e.target.value })} /></div>
      <label className="sm:col-span-2 flex items-center gap-3 bg-limelight/60 rounded-2xl px-4 py-3 cursor-pointer">
        <input type="checkbox" checked={!!f.featured} onChange={e => set({ ...f, featured: e.target.checked })} className="w-5 h-5 accent-[#1e5a3c]" />
        <span className="text-sm font-bold text-forest">Feature this on the homepage</span>
      </label>
    </div>
  );

  const statCards = user.role === "admin" ? [
    [Users, "Total customers", stats.customers, "", "forest"], [Store, "Store managers", stats.managers, "", "lime"],
    [Home, "Total stores", stats.stores, "", "carrot"], [Package, "Total products", stats.products, "", "lime"],
    [ClipboardList, "Total orders", stats.orders, "", "forest"], [Clock, "Pending orders", stats.pending, "", "carrot"],
    [PackageCheck, "Delivered orders", stats.delivered, "", "lime"], [CircleDollarSign, "Revenue (paid)", stats.revenue, "৳", "tomato"],
  ] : user.role === "manager" ? [
    [Package, "Total products", stats.products, "", "forest"], [Boxes, "Available products", stats.availableProducts, "", "lime"],
    [TriangleAlert, "Low stock", stats.lowStock, "", "carrot"], [X, "Out of stock", stats.outOfStock, "", "tomato"],
    [ClipboardList, "Total orders", stats.orders, "", "forest"], [Clock, "Pending orders", stats.pending, "", "carrot"],
    [PackageCheck, "Completed orders", stats.delivered, "", "lime"], [TrendingUp, "Total sales (paid)", stats.revenue, "৳", "tomato"],
  ] : [
    [ClipboardList, "Total orders", stats.orders, "", "forest"], [Clock, "Pending orders", stats.pending, "", "carrot"],
    [Truck, "On the way / preparing", stats.active, "", "lime"], [PackageCheck, "Completed orders", stats.delivered, "", "lime"],
    [X, "Cancelled orders", stats.cancelled, "", "tomato"], [ShoppingBasket, "Items in basket", math.count, "", "forest"],
    [Heart, "Wishlist items", wish.length, "", "tomato"], [CircleDollarSign, "Average order", stats.avgOrder, "৳", "carrot"],
  ];

  const orderTable = (rows: any[], managerMode = false, keySeed = "all") => {
    const list = dedupeBy(rows, (o: any) => o.id, (o: any) => o.orderNumber, (o: any) => `${o.createdAt ?? ""}-${o.customerName ?? ""}-${o.total ?? ""}`);
    return list.length === 0
    ? <Empty icon={ClipboardList} title="No orders here yet" copy={managerMode ? "When a customer checks out from your store, the order lands here instantly." : "Your first basket is one browse away — the tomatoes are particularly good this week."}
        action={<Link href="/shop" className={btnPrimary}>Browse the shop <ArrowRight className="w-4 h-4" /></Link>} />
    : <div className="overflow-x-auto -mx-5 px-5"><table className="w-full text-sm min-w-[760px]">
        <thead><tr className="text-left text-[10px] font-extrabold tracking-[0.16em] uppercase text-forest/40 border-b-2 border-forest/8">
          {(managerMode ? ["Order", "Customer", "Date", "Items", "Total", "Payment", "Order status", ""] : ["Order", "Store", "Date", "Items", "Total", "Payment", "Status", ""]).map(h => <th key={h} className="py-3 pr-4">{h}</th>)}
        </tr></thead>
        <tbody>{list.map((o, i) => (
          <motion.tr key={`${uniqKey(o, i, keySeed)}-${String(o.orderNumber ?? "order")}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.03, duration: 0.25 }}
            className="border-b border-forest/6 hover:bg-cream/70 transition-colors align-top">
            <td className="py-4 pr-4"><p className="font-extrabold text-forest">{o.orderNumber}</p><p className="text-[11px] font-semibold text-forest/40">{o.slot}</p></td>
            <td className="py-4 pr-4">{managerMode
              ? <><p className="font-bold text-forest">{o.customerName}</p><p className="text-[11px] text-forest/45 font-semibold">{o.phone}</p></>
              : <><p className="font-bold text-forest">{o.storeName}</p><p className="text-[11px] text-forest/45 font-semibold">{o.storeArea}</p></>}</td>
            <td className="py-4 pr-4 font-semibold text-forest/60 whitespace-nowrap">{dateOf(o.createdAt)}</td>
            <td className="py-4 pr-4"><div className="flex -space-x-2.5">{o.items.slice(0, 4).map((it: any, idx: number) => <img key={uniqKey({ id: it.productId ?? it.id, name: it.name }, idx, "item")} src={it.image} alt={it.name} title={`${it.name} × ${it.qty}`} className="w-9 h-9 rounded-xl object-cover border-2 border-white" />)}</div>
              <p className="text-[11px] font-semibold text-forest/45 mt-1">{o.items.reduce((a: number, x: any) => a + x.qty, 0)} items</p></td>
            <td className="py-4 pr-4 font-display font-bold text-lg text-forest whitespace-nowrap">{money(o.total)}</td>
            <td className="py-4 pr-4"><Pill value={o.paymentStatus} /><p className="text-[10px] font-bold text-forest/40 mt-1">{o.paymentMethod}</p></td>
            <td className="py-4 pr-4">{managerMode
              ? <select value={o.status} disabled={busy === `st${o.id}`}
                  onChange={e => act(`st${o.id}`, async () => { await call("/api/orders", "POST", { action: "status", id: o.id, status: e.target.value }); await loadDash(); notify(`${o.orderNumber} is now ${e.target.value}.`); })}
                  className="rounded-full border-2 border-forest/12 bg-white pl-3 pr-7 py-1.5 text-xs font-extrabold text-forest outline-none focus:border-leaf cursor-pointer">
                  {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}</select>
              : <Pill value={o.status} />}</td>
            <td className="py-4 text-right"><button onClick={() => setExpanded(expanded === o.id ? null : o.id)}
              className="text-xs font-extrabold text-moss hover:text-forest whitespace-nowrap">{expanded === o.id ? "Hide" : "Details"}</button></td>
          </motion.tr>
        ))}</tbody></table></div>;
  };

  const orderDetail = (o: any) => (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
      <div className="bg-cream rounded-[22px] p-5 mt-3 grid lg:grid-cols-2 gap-6">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.18em] uppercase text-forest/45 mb-3">In the basket</p>
          <ul className="space-y-2.5">{o.items.map((it: any, idx: number) => (
            <li key={uniqKey({ id: it.productId ?? it.id, name: it.name }, idx, "item")} className="flex items-center gap-3">
              <img src={it.image} alt="" className="w-11 h-11 rounded-xl object-cover" />
              <span className="flex-1 text-sm font-bold text-forest">{it.name}<span className="block text-[11px] text-forest/45 font-semibold">{it.unit} × {it.qty}</span></span>
              <span className="font-extrabold text-forest text-sm">{money(it.price * it.qty)}</span>
            </li>))}</ul>
          <div className="border-t border-dashed border-forest/20 mt-4 pt-3 space-y-1 text-sm font-semibold text-forest/65">
            <p className="flex justify-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></p>
            {o.discount > 0 && <p className="flex justify-between text-moss"><span>Coupon {o.coupon}</span><span>−{money(o.discount)}</span></p>}
            <p className="flex justify-between"><span>Delivery</span><span>{o.delivery ? money(o.delivery) : "Free"}</span></p>
            <p className="flex justify-between font-display font-bold text-lg text-forest pt-1"><span>Total</span><span>{money(o.total)}</span></p>
          </div>
        </div>
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.18em] uppercase text-forest/45 mb-3">Delivery</p>
          <p className="flex gap-2 text-sm font-semibold text-forest/70"><MapPin className="w-4 h-4 text-leaf shrink-0 mt-0.5" />{o.address}</p>
          <p className="flex gap-2 text-sm font-semibold text-forest/70 mt-2"><Phone className="w-4 h-4 text-leaf shrink-0" />{o.customerName} · {o.phone}</p>
          <p className="flex gap-2 text-sm font-semibold text-forest/70 mt-2"><Clock className="w-4 h-4 text-leaf shrink-0" />{o.slot}</p>
          {o.status !== "Cancelled" && <div className="mt-6">
            <div className="flex items-center">
              {ORDER_STATUSES.slice(0, 6).map((s, i) => {
                const reached = ORDER_STATUSES.indexOf(o.status) >= i;
                return <div key={s} className="flex items-center flex-1 last:flex-none">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1, type: "spring", stiffness: 300, damping: 13 }}
                    title={s} className={`w-6 h-6 rounded-full grid place-items-center shrink-0 z-10 ${reached ? "bg-moss text-lime" : "bg-white border-2 border-forest/15 text-transparent"}`}>
                    <Check className="w-3.5 h-3.5" strokeWidth={3.5} /></motion.span>
                  {i < 5 && <span className="flex-1 h-1 bg-forest/10 rounded-full overflow-hidden"><motion.span className="block h-full bg-moss origin-left"
                    initial={{ scaleX: 0 }} animate={{ scaleX: ORDER_STATUSES.indexOf(o.status) > i ? 1 : 0 }} transition={{ duration: 0.5, delay: i * 0.1 }} /></span>}
                </div>;
              })}
            </div>
            <p className="text-xs font-extrabold text-moss mt-2.5">{o.status}</p>
          </div>}
          {user.role === "customer" && <div className="flex flex-wrap gap-2 mt-6">
            <button className={btnGhost + " !py-2.5 !px-4 text-xs"} onClick={() => act(`re${o.id}`, async () => {
              let last: any = null;
              for (const it of o.items) { try { last = await call("/api/cart", "POST", { productId: it.productId, qty: it.qty }); } catch { /* sold out */ } }
              if (last) setCart(last.cart); goTab("cart"); notify("That basket is back in your cart.");
            })}><RotateCcw className="w-3.5 h-3.5" /> Reorder</button>
            {["Pending", "Confirmed"].includes(o.status) && (
              <button disabled={busy === `c${o.id}`} className="inline-flex items-center gap-2 rounded-full border-2 border-tomato/30 text-tomato font-extrabold text-xs px-4 py-2.5 hover:bg-tomato hover:text-white transition-colors"
                onClick={() => act(`c${o.id}`, async () => { await call("/api/orders", "POST", { action: "cancel", id: o.id }); await loadDash(); notify(`${o.orderNumber} cancelled and stock returned.`); })}>
                {busy === `c${o.id}` ? <Spinner /> : <X className="w-3.5 h-3.5" />} Cancel order</button>)}
          </div>}
        </div>
      </div>
    </motion.div>
  );

  const summary = (checkoutMode = false) => (
    <Panel title="Order summary" sub={math.groups.length > 1 ? "Split by store — each kitchen packs its own bag" : undefined}>
      <div className="space-y-3 text-sm font-semibold text-forest/70">
        <p className="flex justify-between"><span>Items ({math.count})</span><span className="text-forest font-extrabold">{money(math.subtotal)}</span></p>
        {math.savings > 0 && <p className="flex justify-between text-moss"><span>Store discounts</span><span>−{money(math.savings)} saved</span></p>}
        {activeCoupon && <p className="flex justify-between text-moss"><span>Coupon {activeCoupon.code}</span><span>−{money(activeCoupon.discount)}</span></p>}
        {math.groups.map(g => (
          <div key={g.name}>
            <p className="flex justify-between"><span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-leaf" />{g.name} delivery</span>
              <span className={g.delivery ? "text-forest font-extrabold" : "text-moss font-extrabold"}>{g.delivery ? money(g.delivery) : "FREE"}</span></p>
            {g.delivery > 0 && <div className="mt-1.5 mb-1">
              <div className="h-2 rounded-full bg-parchment overflow-hidden">
                <motion.div className="h-full bg-leaf rounded-full" initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, g.subtotal / 1500 * 100)}%` }} transition={{ duration: 0.8, ease: EASE }} /></div>
              <p className="text-[11px] text-forest/45 font-bold mt-1">Add {money(1500 - g.subtotal)} more from {g.name} for free delivery</p></div>}
          </div>
        ))}
      </div>
      {!checkoutMode ? null : (
        <div className="flex gap-2 mt-5">
          <div className="relative flex-1"><BadgePercent className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-leaf" />
            <input className={input + " !pl-10 uppercase"} placeholder="FRESH10" value={couponCode} onChange={e => setCouponCode(e.target.value)} /></div>
          <button className={btnGhost + " !px-5"} disabled={busy === "coupon"} onClick={() => act("coupon", async () => {
            const r = await call("/api/orders", "POST", { action: "coupon", code: couponCode, subtotal: math.subtotal });
            setApplied({ code: r.code, discount: r.discount, len: cart.length }); notify(`${r.code} applied — ${money(r.discount)} off.`);
          })}>{busy === "coupon" ? <Spinner /> : "Apply"}</button>
        </div>
      )}
      <div className="border-t-2 border-dashed border-forest/15 mt-5 pt-4 flex items-end justify-between">
        <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-forest/45">Payable</span>
        <motion.span key={math.total} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="font-display font-bold text-4xl text-forest leading-none">{money(math.total)}</motion.span>
      </div>
    </Panel>
  );

  let content: any = null;
  if (dashLoading && !dash) {
    content = <div className="space-y-5"><div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => <div key={i} className="bg-white rounded-[24px] p-5 space-y-3"><div className="w-11 h-11 rounded-2xl bg-parchment animate-pulse" /><div className="h-8 w-20 rounded-full bg-parchment animate-pulse" /><div className="h-3 w-28 rounded-full bg-parchment animate-pulse" /></div>)}
      </div><div className="bg-white rounded-[26px] h-72 animate-pulse" /></div>;
  } else if (tab === "overview") {
    content = <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{statCards.map(([ic, l, v, p, t]: any, i: number) =>
        <StatCard key={l} icon={ic} label={l} value={v} prefix={p} tone={t} i={i} />)}</div>
      <div className="grid xl:grid-cols-5 gap-5">
        <Panel className="xl:col-span-3" title={user.role === "customer" ? "Your spending, last 7 days" : "Sales, last 7 days"}
          sub="Aggregated in SQL from live orders — hover a bar for detail"
          right={<Pill value="Active" />}>
          <BarChart data={dash?.series || []} />
        </Panel>
        <Panel className="xl:col-span-2" title="Orders by status" sub="Every status the kitchen can set">
          {(dash?.byStatus || []).length ? <Donut data={dash.byStatus} /> : <p className="text-sm font-semibold text-forest/50 py-10 text-center">No orders yet — the chart fills itself in as they arrive.</p>}
        </Panel>
      </div>
      <div className="grid xl:grid-cols-5 gap-5">
        <Panel className="xl:col-span-3" title={user.role === "customer" ? "Recent orders" : "Latest orders"}
          sub="Most recent first" right={<button onClick={() => goTab(user.role === "admin" ? "transactions" : "orders")} className="text-xs font-extrabold text-moss flex items-center gap-1">View all <ArrowRight className="w-3.5 h-3.5" /></button>}>
          {orderTable(orders.slice(0, 5), user.role !== "customer")}
          <AnimatePresence>{expanded && orders.find(o => o.id === expanded) && <div key={expanded}>{orderDetail(orders.find(o => o.id === expanded))}</div>}</AnimatePresence>
        </Panel>
        <Panel className="xl:col-span-2" title={user.role === "customer" ? "Basket & wishlist" : "Inventory by category"}
          sub={user.role === "customer" ? "Pick up where you left off" : "Stock on the shelves right now"}>
          {user.role === "customer" ? <div className="space-y-4">
            <div className="bg-cream rounded-[20px] p-4 flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-forest text-lime grid place-items-center"><ShoppingBasket className="w-5 h-5" /></span>
              <div className="flex-1"><p className="font-display font-bold text-xl text-forest">{math.count} items · {money(math.subtotal)}</p>
                <p className="text-xs font-semibold text-forest/50">{cart.length ? `From ${math.groups.length} store${math.groups.length > 1 ? "s" : ""}` : "Your basket is empty"}</p></div>
              <button onClick={() => goTab(cart.length ? "checkout" : "cart")} className="text-xs font-extrabold text-moss">Open →</button>
            </div>
            <button onClick={() => openAI("Build me a weekly shopping list for a family of four")} className="w-full text-left bg-forest text-cream rounded-[20px] p-5 group">
              <Sparkles className="w-6 h-6 text-lime" />
              <p className="font-display font-semibold text-xl mt-3">Let Basket plan the week</p>
              <p className="text-xs text-cream/65 font-semibold mt-1 leading-relaxed">Our AI assistant sizes quantities for your household and only suggests what&apos;s actually in stock.</p>
              <span className="inline-flex items-center gap-1.5 text-lime text-xs font-extrabold mt-3 group-hover:gap-2.5 transition-all">Ask the assistant <ArrowRight className="w-3.5 h-3.5" /></span>
            </button>
            <Link href="/shop?offers=1" className="flex items-center gap-4 bg-lime/70 rounded-[20px] p-4">
              <BadgePercent className="w-7 h-7 text-forest" />
              <span className="text-sm font-extrabold text-forest">FRESH10 takes 10% off orders over ৳500<span className="block text-xs font-semibold text-forest/60">Free delivery once a store&apos;s basket passes ৳1,500</span></span>
            </Link>
          </div> : <ul className="space-y-3.5">
            {dedupeBy(dash?.byCategory, (c: any) => c.category, (c: any) => `${c.category ?? ""}-${c.storeId ?? ""}`).map((c: any, i: number) => {
              const max = Math.max(...dedupeBy(dash?.byCategory, (c: any) => c.category, (c: any) => `${c.category ?? ""}-${c.storeId ?? ""}`).map((x: any) => x.stock), 1);
              return <li key={uniqKey(c, i, "category")}>
                <div className="flex justify-between text-sm font-bold text-forest"><span>{c.category}</span>
                  <span className="text-forest/50 text-xs">{c.products} products · {c.stock} in stock · {c.sold} sold</span></div>
                <div className="h-2.5 bg-parchment rounded-full overflow-hidden mt-1.5">
                  <motion.div className={`h-full rounded-full ${c.stock < 40 ? "bg-carrot" : "bg-moss"}`} initial={{ width: 0 }}
                    whileInView={{ width: `${c.stock / max * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.07, ease: EASE }} /></div>
              </li>;
            })}</ul>}
        </Panel>
      </div>
    </div>;
  } else if (tab === "cart") {
    content = cart.length === 0
      ? <Empty icon={ShoppingBasket} title="Your basket is empty" copy="Nothing fresh in here yet. The sourdough comes out of the oven at six and the counter is full by seven."
          action={<Link href="/shop" className={btnPrimary}>Start shopping <ArrowRight className="w-4 h-4" /></Link>} />
      : <div className="grid xl:grid-cols-3 gap-5 items-start">
        <Panel className="xl:col-span-2" title={`${math.count} item${math.count > 1 ? "s" : ""} from ${math.groups.length} store${math.groups.length > 1 ? "s" : ""}`}
          sub="Quantities are checked against live stock"
          right={<button onClick={() => act("clear", async () => { await cartCall({ action: "clear" }); notify("Basket cleared."); })} className="text-xs font-extrabold text-tomato">Clear basket</button>}>
          <ul className="divide-y divide-forest/7">
            <AnimatePresence>{cart.map((i: any) => (
              <motion.li key={i.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -60, height: 0, marginTop: 0, marginBottom: 0 }} transition={{ duration: 0.35, ease: EASE }}
                className="py-4 flex flex-wrap sm:flex-nowrap items-center gap-4 overflow-hidden">
                <Link href={`/products/${i.productId}`}><img src={i.image} alt={i.name} className="w-20 h-20 rounded-[18px] object-cover" /></Link>
                <div className="flex-1 min-w-40">
                  <p className="text-[10px] font-extrabold tracking-widest uppercase text-leaf">{i.category}</p>
                  <h4 className="font-display font-semibold text-lg text-forest leading-tight">{i.name}</h4>
                  <p className="text-xs font-semibold text-forest/50 flex items-center gap-1 mt-0.5"><Store className="w-3 h-3" />{i.storeName} · {i.unit}</p>
                  <p className="text-sm font-extrabold text-forest mt-1.5">{money(priceOf(i))}
                    {i.discountPrice && <span className="text-forest/35 line-through font-bold ml-2">{money(i.price)}</span>}</p>
                </div>
                <div className="flex items-center gap-1 bg-cream rounded-full p-1 border border-forest/8">
                  <motion.button whileTap={{ scale: 0.8 }} onClick={() => cartCall({ action: "set", productId: i.productId, qty: i.qty - 1 })}
                    className="w-9 h-9 rounded-full bg-white grid place-items-center text-forest shadow-sm"><Minus className="w-4 h-4" /></motion.button>
                  <motion.span key={i.qty} initial={{ scale: 1.5, color: "#e4572e" }} animate={{ scale: 1, color: "#0c2b1d" }} className="w-9 text-center font-extrabold">{i.qty}</motion.span>
                  <motion.button whileTap={{ scale: 0.8 }} onClick={() => cartCall({ action: "set", productId: i.productId, qty: i.qty + 1 })}
                    className="w-9 h-9 rounded-full bg-forest grid place-items-center text-lime shadow-sm"><Plus className="w-4 h-4" /></motion.button>
                </div>
                <motion.p key={priceOf(i) * i.qty} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  className="font-display font-bold text-xl text-forest w-24 text-right">{money(priceOf(i) * i.qty)}</motion.p>
                <motion.button whileTap={{ scale: 0.8 }} aria-label="Remove" onClick={() => cartCall({ action: "remove", productId: i.productId })}
                  className="w-9 h-9 grid place-items-center rounded-full text-forest/35 hover:text-tomato hover:bg-tomato/10 transition"><Trash2 className="w-4 h-4" /></motion.button>
              </motion.li>))}</AnimatePresence>
          </ul>
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-extrabold text-moss mt-3">← Keep shopping</Link>
        </Panel>
        <div className="space-y-4 xl:sticky xl:top-6">{summary()}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => goTab("checkout")} className={btnPrimary + " w-full !py-4"}>
            Proceed to checkout <ArrowRight className="w-4 h-4" /></motion.button>
          <p className="flex items-center justify-center gap-2 text-[11px] font-bold text-forest/45 text-center"><ShieldCheck className="w-3.5 h-3.5 text-leaf" /> SSLCommerz secured · Cash on delivery available</p>
        </div>
      </div>;
  } else if (tab === "checkout") {
    content = cart.length === 0
      ? <Empty icon={ShoppingBasket} title="There's nothing to check out" copy="Add a few things to your basket first — then this page will take your delivery address and payment."
          action={<Link href="/shop" className={btnPrimary}>Browse the shop</Link>} />
      : checkout && <form className="grid xl:grid-cols-3 gap-5 items-start" onSubmit={e => {
        e.preventDefault();
        act("place", async () => {
          if (checkout.method === "SSLCommerz") { notify("SSLCommerz is under construction. Please use Stripe or Cash on Delivery.", "error"); return; }
          const r = await call("/api/orders", "POST", { ...checkout, coupon: activeCoupon?.code || "" });
          if (r.gatewayUrl) { window.location.href = r.gatewayUrl; return; }
          if (r.placed) {
            setCart([]); setApplied(null); await loadDash(); goTab("orders");
            notify(`Order ${r.orders.map((o: any) => o.orderNumber).join(" & ")} placed. Pay ${money(r.total)} at the door.`);
          } else if (sandboxGateway) setGateway(r);
          else notify("Payment session could not be started. Please try Stripe or Cash on Delivery.", "error");
        });
      }}>
        <div className="xl:col-span-2 space-y-5">
          <Panel title="1 · Delivery address" sub="The rider uses exactly what you write here">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={label}>Customer name *</label><input required className={input} value={checkout.name} onChange={e => setCheckout({ ...checkout, name: e.target.value })} /></div>
              <div><label className={label}>Contact number *</label><input required className={input} placeholder="01XXX-XXXXXX" value={checkout.phone} onChange={e => setCheckout({ ...checkout, phone: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label}>Delivery address *</label>
                <textarea required rows={2} className={input} placeholder="Flat, house, road, area — and a landmark helps" value={checkout.address} onChange={e => setCheckout({ ...checkout, address: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label}>Note for the rider</label>
                <input className={input} placeholder="Ring twice, the bell is temperamental…" value={checkout.instructions} onChange={e => setCheckout({ ...checkout, instructions: e.target.value })} /></div>
            </div>
          </Panel>
          <Panel title="2 · When should it arrive?">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {["As soon as possible", "Today · 12–2pm", "Today · 4–6pm", "Tomorrow · 7–9am"].map(s => (
                <button type="button" key={s} onClick={() => setCheckout({ ...checkout, slot: s })}
                  className={`relative rounded-[18px] border-2 p-4 text-left transition ${checkout.slot === s ? "border-moss bg-limelight/60" : "border-forest/10 hover:border-forest/30"}`}>
                  <Clock className={`w-5 h-5 ${checkout.slot === s ? "text-moss" : "text-forest/35"}`} />
                  <span className="block text-[13px] font-extrabold text-forest mt-2 leading-snug">{s}</span>
                  {checkout.slot === s && <motion.span layoutId="slot-check" className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-moss text-lime grid place-items-center"><Check className="w-3 h-3" strokeWidth={3.5} /></motion.span>}
                </button>))}
            </div>
          </Panel>
          <Panel title="3 - Payment" sub="Totals are recalculated on the server from database prices">
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { icon: CreditCard, name: "SSLCommerz", copy: "Bangladesh gateway integration is under construction.", disabled: true, badge: "Under construction" },
                { icon: ShieldCheck, name: "Stripe", copy: "Pay securely with Stripe Checkout (cards/wallets configured on server).", disabled: false },
                { icon: Banknote, name: "Cash on Delivery", copy: "Pay the rider when the bags are in your hands and you've checked the eggs.", disabled: false },
              ].map((opt) => {
                const Icon = opt.icon; const selected = checkout.method === opt.name;
                return (
                <button type="button" key={opt.name} disabled={opt.disabled}
                  onClick={() => { if (!opt.disabled) setCheckout({ ...checkout, method: opt.name }); }}
                  className={'relative rounded-[20px] border-2 p-5 text-left transition ' + (selected ? 'border-moss bg-limelight/60' : 'border-forest/10 hover:border-forest/30') + ' ' + (opt.disabled ? 'opacity-60 cursor-not-allowed bg-parchment/50' : '')}>
                  <Icon className="w-7 h-7 text-moss" />
                  <span className="flex items-center gap-2 font-display font-semibold text-lg text-forest mt-2.5">{opt.name}{opt.badge && <span className="text-[9px] font-extrabold tracking-widest uppercase bg-carrot/15 text-[#9a5a08] px-2 py-1 rounded-full">{opt.badge}</span>}</span>
                  <span className="block text-xs font-semibold text-forest/55 mt-1 leading-relaxed">{opt.copy}</span>
                  {selected && !opt.disabled && <motion.span layoutId="pay-check" className="absolute top-3 right-3 w-6 h-6 rounded-full bg-moss text-lime grid place-items-center"><Check className="w-3.5 h-3.5" strokeWidth={3.5} /></motion.span>}
                </button>);
              })}
            </div>
          </Panel>
        </div>
        <div className="space-y-4 xl:sticky xl:top-6">
          <Panel title="Your basket">
            <ul className="space-y-2.5 max-h-52 overflow-y-auto pr-1">{cart.map((i: any) => (
              <li key={i.id} className="flex items-center gap-2.5 text-sm"><img src={i.image} alt="" className="w-9 h-9 rounded-lg object-cover" />
                <span className="flex-1 font-bold text-forest leading-tight">{i.name}<span className="block text-[10px] text-forest/45">{i.storeName} · × {i.qty}</span></span>
                <span className="font-extrabold text-forest">{money(priceOf(i) * i.qty)}</span></li>))}</ul>
          </Panel>
          {summary(true)}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy === "place"} className={btnPrimary + " w-full !py-4 !text-base"}>
            {busy === "place" ? <><Spinner /> Placing your order…</> : checkout.method === "SSLCommerz" ? <><ShieldCheck className="w-5 h-5" /> Pay {money(math.total)} securely</> : <>Place order · {money(math.total)}</>}
          </motion.button>
          <p className="text-[11px] font-semibold text-forest/45 text-center leading-relaxed">Try <b className="text-moss">FRESH10</b> for 10% off over ৳500. Stock is reserved the moment your order is confirmed.</p>
        </div>
      </form>;
  } else if (tab === "orders") {
    const rows = orders.filter(o => orderFilter === "All" || o.status === orderFilter);
    content = <Panel title={user.role === "manager" ? "Incoming orders" : "All your orders"}
      sub={user.role === "manager" ? "Only orders placed with your store ever appear here" : "Cancel anything that hasn't started preparing, or reorder a favourite"}
      right={<div className="flex flex-wrap gap-1.5">{["All", ...ORDER_STATUSES].map(s => (
        <button key={s} onClick={() => { setOrderFilter(s); setExpanded(null); }}
          className={`text-[11px] font-extrabold px-3 py-1.5 rounded-full transition ${orderFilter === s ? "bg-forest text-lime" : "bg-parchment text-forest/60 hover:bg-limelight"}`}>
          {s}{s !== "All" && <span className="opacity-60"> {orders.filter(o => o.status === s).length}</span>}</button>))}</div>}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={orderFilter} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: EASE }}>
          {rows.length === 0
            ? <Empty icon={ClipboardList} title={`No ${orderFilter.toLowerCase()} orders`} copy="Nothing is sitting in this status right now — that's usually good news." />
            : orderTable(rows, user.role === "manager", orderFilter)}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>{expanded && rows.find(o => o.id === expanded) && <div key={String(expanded)}>{orderDetail(rows.find(o => o.id === expanded))}</div>}</AnimatePresence>
    </Panel>;
  } else if (tab === "wishlist") {
    const items = dedupeBy(products, (p: any) => p.id, (p: any) => p.slug, (p: any) => `${p.name ?? ""}-${p.storeId ?? ""}`).filter((p: any) => wish.includes(p.id));
    content = items.length === 0
      ? <Empty icon={Heart} title="No favourites saved yet" copy="Tap the heart on any product and it'll wait for you here — handy for the weekly staples."
          action={<Link href="/shop" className={btnPrimary}>Find some favourites</Link>} />
      : <motion.div layout className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <AnimatePresence>{items.map((p: any, i: number) => <ProductCard key={uniqKey(p, i, "wish")} p={p} index={i} onAdd={addToCart} onWish={toggleWish} wished />)}</AnimatePresence></motion.div>;
  } else if (tab === "store") {
    const mine: any[] = dedupeBy(dash?.myProducts, (p: any) => p.id, (p: any) => p.slug, (p: any) => `${p.name ?? ""}-${p.storeId ?? ""}`).filter((p: any) => `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
    content = <div className="space-y-5">
      {dash?.store && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[28px] bg-forest text-cream">
        <img src={dash.store.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
        <div className="relative p-6 sm:p-8 flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-[10px] font-extrabold tracking-[0.22em] uppercase text-lime flex items-center gap-1.5"><Store className="w-3.5 h-3.5" /> Your assigned store</p>
            <h3 className="font-display font-semibold text-4xl mt-2">{dash.store.name}</h3>
            <p className="text-sm text-cream/80 font-semibold mt-1.5 max-w-md">{dash.store.tagline}</p>
            <p className="text-xs text-cream/60 font-bold mt-2.5 flex flex-wrap gap-4">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-lime" />{dash.store.address}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-lime" />{dash.store.deliveryTime}</span>
              <span>★ {dash.store.rating}</span></p></div>
          <button onClick={() => goTab("add-product")} className="inline-flex items-center gap-2 rounded-full bg-lime text-forest font-extrabold text-sm px-5 py-3 shadow-xl hover:bg-limelight transition"><Plus className="w-4 h-4" strokeWidth={3} /> Add product</button>
        </div></motion.div>}
      {dash?.store && storeForm && <Panel title="Store profile" sub="Edit your assigned store details (server-scoped).">
        <form className="grid md:grid-cols-2 gap-4" onSubmit={e => { e.preventDefault(); act("save-store", async () => { await call("/api/dashboard", "POST", { action: "save-store", ...storeForm }); await loadDash(); notify("Store profile updated."); }); }}>
          <div><label className={label}>Store name</label><input required className={input} value={storeForm.name} onChange={e => setStoreForm({ ...storeForm, name: e.target.value })} /></div>
          <div><label className={label}>Area</label><input className={input} value={storeForm.area} onChange={e => setStoreForm({ ...storeForm, area: e.target.value })} /></div>
          <div className="md:col-span-2"><label className={label}>Tagline</label><input className={input} value={storeForm.tagline} onChange={e => setStoreForm({ ...storeForm, tagline: e.target.value })} /></div>
          <div className="md:col-span-2"><label className={label}>Address</label><input className={input} value={storeForm.address} onChange={e => setStoreForm({ ...storeForm, address: e.target.value })} /></div>
          <div><label className={label}>Delivery time</label><input className={input} value={storeForm.deliveryTime} onChange={e => setStoreForm({ ...storeForm, deliveryTime: e.target.value })} /></div>
          <div><label className={label}>Image URL</label><input className={input} value={storeForm.image} onChange={e => setStoreForm({ ...storeForm, image: e.target.value })} /></div>
          <div className="md:col-span-2 flex flex-wrap gap-2.5 pt-1">
            <button disabled={busy === "save-store"} className={btnPrimary}>{busy === "save-store" ? <Spinner /> : <><Pencil className="w-4 h-4" /> Save store</>}</button>
            <button type="button" disabled={busy === "del-store"} onClick={() => { if (confirm("Delete your store profile? This cannot be undone.")) act("del-store", async () => { await call("/api/dashboard", "POST", { action: "delete-store" }); await refreshAll(); notify("Store profile deleted."); }); }}
              className="inline-flex items-center gap-2 rounded-full border-2 border-tomato/30 text-tomato font-extrabold text-sm px-5 py-3 hover:bg-tomato hover:text-white transition">{busy === "del-store" ? <Spinner /> : <><Trash2 className="w-4 h-4" /> Delete store</>}</button>
          </div>
        </form>
        <p className="text-[11px] font-semibold text-forest/45 mt-3">Only your assigned store can be updated or deleted; past order history is preserved.</p>
      </Panel>}
      <Panel title={`${mine.length} products on your shelves`} sub="Edits and deletions are restricted to your own store on the server, too"
        right={<div className="relative"><Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/35" />
          <input className={input + " !pl-10 !py-2.5 w-60"} placeholder="Search your shelves…" value={search} onChange={e => setSearch(e.target.value)} /></div>}>
        {mine.length === 0 ? <Empty icon={Package} title="Nothing on this shelf" copy="Add your first product, or clear the search to see everything you stock."
            action={<button onClick={() => goTab("add-product")} className={btnPrimary}>Add a product</button>} />
        : <div className="overflow-x-auto -mx-5 px-5"><table className="w-full text-sm min-w-[820px]">
          <thead><tr className="text-left text-[10px] font-extrabold tracking-[0.16em] uppercase text-forest/40 border-b-2 border-forest/8">
            {["Product", "Category", "Unit", "Price", "Stock", "Sold", "Status", ""].map(h => <th key={h} className="py-3 pr-4">{h}</th>)}</tr></thead>
          <tbody>{mine.map((p, i) => (
            <motion.tr key={uniqKey(p, i, "product")} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}
              className="border-b border-forest/6 hover:bg-cream/70 transition-colors">
              <td className="py-3 pr-4"><div className="flex items-center gap-3"><img src={p.image} alt="" className="w-14 h-14 rounded-2xl object-cover" />
                <div><p className="font-extrabold text-forest">{p.name} {p.featured && <span className="text-[9px] bg-lime text-forest px-2 py-0.5 rounded-full font-extrabold ml-1">FEATURED</span>}</p>
                <p className="text-[11px] text-forest/45 font-semibold line-clamp-1 max-w-64">{p.description}</p></div></div></td>
              <td className="py-3 pr-4 font-bold text-forest/65">{p.category}</td>
              <td className="py-3 pr-4 font-semibold text-forest/65">{p.unit}</td>
              <td className="py-3 pr-4"><span className="font-display font-bold text-lg text-forest">{money(priceOf(p))}</span>
                {p.discountPrice && <span className="block text-[11px] text-forest/40 line-through font-bold">{money(p.price)}</span>}</td>
              <td className="py-3 pr-4 w-32"><span className={`font-extrabold ${p.stock === 0 ? "text-tomato" : p.stock <= 10 ? "text-[#9a5a08]" : "text-forest"}`}>{p.stock}</span>
                <div className="h-1.5 bg-parchment rounded-full mt-1.5 overflow-hidden"><motion.div className={`h-full rounded-full ${p.stock === 0 ? "bg-tomato" : p.stock <= 10 ? "bg-carrot" : "bg-leaf"}`}
                  initial={{ width: 0 }} animate={{ width: `${Math.min(100, p.stock)}%` }} transition={{ duration: 0.8, delay: i * 0.03 }} /></div></td>
              <td className="py-3 pr-4 font-bold text-forest/65">{p.sold}</td>
              <td className="py-3 pr-4"><Pill value={p.stock === 0 ? "Deactivated" : "Active"} /></td>
              <td className="py-3"><div className="flex gap-1.5 justify-end">
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setEditing({ ...p })} className="w-9 h-9 grid place-items-center rounded-full bg-limelight text-moss hover:bg-moss hover:text-lime transition" aria-label="Edit"><Pencil className="w-4 h-4" /></motion.button>
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setDeleting(p)} className="w-9 h-9 grid place-items-center rounded-full bg-tomato/10 text-tomato hover:bg-tomato hover:text-white transition" aria-label="Delete"><Trash2 className="w-4 h-4" /></motion.button>
              </div></td>
            </motion.tr>))}</tbody></table></div>}
      </Panel>
    </div>;
  } else if (tab === "add-product") {
    content = <div className="grid xl:grid-cols-3 gap-5 items-start">
      <Panel className="xl:col-span-2" title="New product" sub={`It will be listed under ${dash?.store?.name || "your store"} immediately`}>
        <form onSubmit={e => { e.preventDefault(); act("add", async () => {
          await call("/api/products", "POST", form); setForm(blank); await refreshAll(); goTab("store");
          notify("Product saved to the database and live in the shop.");
        }); }}>
          {productFields(form, setForm)}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy === "add"} className={btnPrimary + " w-full !py-4 mt-6"}>
            {busy === "add" ? <><Spinner /> Saving to the database…</> : <><Sprout className="w-4 h-4" /> Add Product</>}</motion.button>
        </form>
      </Panel>
      <div className="xl:sticky xl:top-6">
        <p className="text-[10px] font-extrabold tracking-[0.2em] uppercase text-forest/45 mb-3 px-1">Live preview — what customers see</p>
        <ProductCard p={{ id: 0, name: form.name || "Your product name", category: form.category, unit: form.unit || "1 kg",
          price: Number(form.price || 0) || 100, discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
          stock: Number(form.stock || 0), rating: 4.7, sold: 0, storeName: dash?.store?.name || "Your store",
          image: form.image || "https://images.pexels.com/photos/9705821/pexels-photo-9705821.jpeg?auto=compress&cs=tinysrgb&w=900" }}
          onAdd={() => notify("Save it first — then customers can add it for real.")} onWish={() => {}} wished={false} />
        <p className="text-xs font-semibold text-forest/50 mt-4 px-1 leading-relaxed">Good listings say where the food came from and how long it keeps. Baskets with a story sell about twice as fast here.</p>
      </div>
    </div>;
  } else if (tab === "managers") {
    const managerRows = dedupeBy(dash?.managers, (m: any) => m.id, (m: any) => m.email, (m: any) => (m.storeId ? `${m.storeId}-${m.name ?? ""}` : ""));
    content = <Panel title="Store managers" sub="Approve, deny, deactivate, or change roles for manager accounts.">
      <div className="grid md:grid-cols-2 gap-4">
        {managerRows.map((m: any, i: number) => (
          <motion.div key={uniqKey({ ...m, storeId: m.storeId ?? m.email }, i, "mgr")} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.5, ease: EASE }}
            whileHover={{ y: -4 }} className={`rounded-[24px] border-2 p-5 transition-colors ${m.active ? "border-forest/7 bg-cream/60" : "border-tomato/25 bg-tomato/5"}`}>
            <div className="flex items-start gap-4">
              <Avatar user={m} size="w-14 h-14" />
              <div className="flex-1 min-w-0">
                <h4 className="font-display font-semibold text-lg text-forest leading-tight">{m.name}</h4>
                <p className="text-xs font-semibold text-forest/50 truncate">{m.email}</p>
                <p className="text-xs font-bold text-moss flex items-center gap-1 mt-1"><Store className="w-3.5 h-3.5" />{m.storeName || "No store assigned"}{m.area ? ` — ${m.area}` : ""}</p>
              </div>
              <Pill value={m.status || (m.active ? "Active" : "Deactivated")} />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5 text-center">
              {[[m.products, "Products"], [m.orders, "Orders"], [money(m.revenue), "Revenue"]].map(([v, l]: any, si: number) => (
                <div key={uniqKey({ id: m.id ?? m.email, name: l }, si, "mstat")} className="bg-white rounded-2xl py-3"><p className="font-display font-bold text-lg text-forest leading-none">{v}</p>
                  <p className="text-[9px] font-extrabold tracking-widest uppercase text-forest/40 mt-1.5">{l}</p></div>))}
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button disabled={busy === `ap${m.id}`} onClick={() => act(`ap${m.id}`, async () => { await call("/api/dashboard", "POST", { action: "approve-manager", id: m.id }); await loadDash(); notify(`${m.name} approved.`); })}
                className="rounded-full py-2.5 text-sm font-extrabold bg-moss text-lime hover:bg-forest transition">{busy === `ap${m.id}` ? <Spinner /> : "Approve"}</button>
              <button disabled={busy === `dn${m.id}`} onClick={() => act(`dn${m.id}`, async () => { await call("/api/dashboard", "POST", { action: "deny-manager", id: m.id }); await loadDash(); notify(`${m.name} denied.`); })}
                className="rounded-full py-2.5 text-sm font-extrabold border-2 border-tomato/30 text-tomato hover:bg-tomato hover:text-white transition">{busy === `dn${m.id}` ? <Spinner /> : "Deny"}</button>
            </div>
            <div className="flex gap-2 mt-2">
              <select value={roleDraft[m.id] || m.role || "manager"} onChange={e => setRoleDraft(d => ({ ...d, [m.id]: e.target.value }))} className={`${input} !py-2.5`}>
                <option value="manager">Manager</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
              <button disabled={busy === `role${m.id}`} onClick={() => act(`role${m.id}`, async () => { await call("/api/dashboard", "POST", { action: "change-role", id: m.id, role: roleDraft[m.id] || m.role || "manager" }); await loadDash(); notify(`Role updated for ${m.name}.`); })}
                className={btnGhost + " !px-4 !py-2.5 shrink-0"}>{busy === `role${m.id}` ? <Spinner /> : "Change role"}</button>
            </div>
              <button disabled={busy === `m${m.id}`} onClick={() => act(`m${m.id}`, async () => {
              const r = await call("/api/dashboard", "POST", { action: "toggle-manager", id: m.id }); await loadDash();
              notify(`${m.name} is now ${r.active ? "active again" : "deactivated"}.`);
            })} className={`w-full mt-2 rounded-full py-2.5 text-sm font-extrabold transition ${m.active ? "border-2 border-forest/15 text-forest hover:bg-forest hover:text-cream" : "bg-lime text-forest hover:bg-limelight"}`}>
              {busy === `m${m.id}` ? <Spinner /> : m.active ? "Deactivate account" : "Reactivate account"}</button>
          </motion.div>))}
      </div>
    </Panel>;
  } else if (tab === "transactions") {
    const tx: any[] = dedupeBy(dash?.transactions, (t: any) => t.id, (t: any) => t.transactionId, (t: any) => `${t.orderNumber ?? ""}-${t.email ?? ""}-${t.amount ?? ""}`);
    const rows = tx.filter(t => txFilter === "All" || t.status === txFilter);
    content = <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[["Paid", tx.filter(t => t.status === "Paid").reduce((a, t) => a + t.amount, 0), CircleDollarSign, "forest"],
          ["Unpaid", tx.filter(t => t.status === "Unpaid").reduce((a, t) => a + t.amount, 0), Clock, "carrot"],
          ["Failed", tx.filter(t => t.status === "Failed").length, TriangleAlert, "tomato"],
          ["Transactions", tx.length, Receipt, "lime"]].map(([l, v, ic, t]: any, i: number) =>
          <StatCard key={l} icon={ic} label={l} value={v} prefix={l === "Paid" || l === "Unpaid" ? "৳" : ""} tone={t} i={i} />)}
      </div>
      <Panel title="Payment transactions" sub="Transaction ID, order, customer, amount and status — straight from the payments table"
        right={<div className="flex flex-wrap gap-1.5">{["All", "Paid", "Unpaid", "Failed", "Cancelled"].map(s => (
          <button key={s} onClick={() => setTxFilter(s)} className={`relative text-[11px] font-extrabold px-3.5 py-1.5 rounded-full ${txFilter === s ? "text-lime" : "text-forest/60 hover:text-forest"}`}>
            {txFilter === s && <motion.span layoutId="tx-pill" className="absolute inset-0 bg-forest rounded-full" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span className="relative">{s}</span></button>))}</div>}>
        {rows.length === 0 ? <Empty icon={Receipt} title="No transactions with that status" copy="Payments appear here the moment a customer checks out, whether they pay online or at the door." />
        : <div className="overflow-x-auto -mx-5 px-5"><table className="w-full text-sm min-w-[820px]">
          <thead><tr className="text-left text-[10px] font-extrabold tracking-[0.16em] uppercase text-forest/40 border-b-2 border-forest/8">
            {["Transaction ID", "Order", "Customer", "Store", "Method", "Date", "Amount", "Status"].map(h => <th key={h} className="py-3 pr-4">{h}</th>)}</tr></thead>
          <tbody><AnimatePresence>{rows.map((t, i) => (
            <motion.tr key={uniqKey({ ...t, id: t.id ?? t.transactionId, name: t.orderNumber }, i, "tx")} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(i, 8) * 0.03 }}
              className="border-b border-forest/6 hover:bg-cream/70 transition-colors">
              <td className="py-3.5 pr-4 font-mono text-xs font-bold text-moss">{t.transactionId}</td>
              <td className="py-3.5 pr-4 font-extrabold text-forest">{t.orderNumber}</td>
              <td className="py-3.5 pr-4"><p className="font-bold text-forest">{t.customer}</p><p className="text-[11px] text-forest/45 font-semibold">{t.email}</p></td>
              <td className="py-3.5 pr-4 font-semibold text-forest/65">{t.storeName}</td>
              <td className="py-3.5 pr-4"><span className="inline-flex items-center gap-1.5 font-bold text-forest/70">{t.method === "SSLCommerz" ? <CreditCard className="w-3.5 h-3.5 text-leaf" /> : <Banknote className="w-3.5 h-3.5 text-leaf" />}{t.method}</span></td>
              <td className="py-3.5 pr-4 font-semibold text-forest/55 whitespace-nowrap">{dateOf(t.createdAt)}</td>
              <td className="py-3.5 pr-4 font-display font-bold text-lg text-forest">{money(t.amount)}</td>
              <td className="py-3.5"><Pill value={t.status} /></td>
            </motion.tr>))}</AnimatePresence></tbody></table></div>}
      </Panel>
    </div>;
  } else if (tab === "platform") {
    const storeRows = dedupeBy(dash?.stores, (s: any) => s.id, (s: any) => s.slug, (s: any) => `${s.name ?? ""}-${s.area ?? ""}`);
    const customerRows = dedupeBy(dash?.customers, (c: any) => c.id, (c: any) => c.email, (c: any) => `${c.name ?? ""}-${c.phone ?? ""}`);
    const couponRows = dedupeBy(dash?.coupons, (c: any) => c.id, (c: any) => c.code);
    content = <div className="space-y-5">
      <Panel title="Stores by revenue" sub="Every storefront on the marketplace">
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">{storeRows.map((s: any, i: number) => (
          <motion.div key={uniqKey({ ...s, name: s.name ?? s.slug }, i, "store")} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -5 }}
            className="rounded-[22px] overflow-hidden border border-forest/8 bg-cream/50">
            <img src={s.image} alt="" className="h-28 w-full object-cover" />
            <div className="p-4"><h4 className="font-display font-semibold text-lg text-forest">{s.name}</h4>
              <p className="text-xs font-bold text-forest/50">{s.area} · ★ {s.rating} · {s.deliveryTime}</p>
              <div className="flex gap-4 mt-3 text-sm"><span><b className="text-forest">{s.products}</b> <span className="text-forest/50 text-xs font-semibold">products</span></span>
                <span><b className="text-forest">{s.orders}</b> <span className="text-forest/50 text-xs font-semibold">orders</span></span></div>
              <p className="font-display font-bold text-xl text-moss mt-1.5">{money(s.revenue)}</p></div>
          </motion.div>))}</div>
      </Panel>
      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <Panel title="Customers" sub="Ranked by lifetime spend">
          <ul className="divide-y divide-forest/7">{customerRows.map((c: any, i: number) => (
            <li key={uniqKey(c, i, "customer")} className="flex items-center gap-3 py-3"><Avatar user={c} />
              <div className="flex-1 min-w-0"><p className="font-extrabold text-forest text-sm truncate">{c.name}</p>
                <p className="text-[11px] font-semibold text-forest/45 truncate">{c.email}</p></div>
              <span className="text-xs font-bold text-forest/50">{c.orders} orders</span>
              <span className="font-display font-bold text-forest">{money(c.spent)}</span></li>))}</ul>
        </Panel>
        <Panel title="Coupons" sub="Validated on the server at checkout — expiry and usage limits included">
          <ul className="space-y-2.5 mb-5">{couponRows.map((c: any, i: number) => (
            <li key={uniqKey(c, i, "coupon")} className="flex items-center gap-3 bg-lime/45 ticket-edge rounded-2xl px-5 py-3.5">
              <BadgePercent className="w-5 h-5 text-forest shrink-0" />
              <div className="flex-1"><p className="font-extrabold text-forest tracking-wide">{c.code} <span className="text-moss">· {c.percent}% off</span></p>
                <p className="text-[11px] font-bold text-forest/55">Min {money(c.minOrder)} · up to {money(c.maxDiscount)} · used {c.used}/{c.usageLimit} · until {c.expires}</p></div>
              <button aria-label="Delete coupon" onClick={() => act(`dc${c.id}`, async () => { await call("/api/dashboard", "POST", { action: "delete-coupon", id: c.id }); await loadDash(); notify(`${c.code} removed.`); })}
                className="text-forest/40 hover:text-tomato transition"><Trash2 className="w-4 h-4" /></button>
            </li>))}</ul>
          <form className="grid grid-cols-2 gap-3" onSubmit={e => { e.preventDefault(); act("coupon", async () => {
            await call("/api/dashboard", "POST", { action: "coupon", ...coupon }); setCoupon({ ...coupon, code: "" }); await loadDash(); notify("Coupon is live at checkout.");
          }); }}>
            <div><label className={label}>Code</label><input required className={input + " uppercase"} placeholder="MONSOON20" value={coupon.code} onChange={e => setCoupon({ ...coupon, code: e.target.value })} /></div>
            <div><label className={label}>Percent off</label><input type="number" className={input} value={coupon.percent} onChange={e => setCoupon({ ...coupon, percent: e.target.value })} /></div>
            <div><label className={label}>Minimum order</label><input type="number" className={input} value={coupon.minOrder} onChange={e => setCoupon({ ...coupon, minOrder: e.target.value })} /></div>
            <div><label className={label}>Max discount</label><input type="number" className={input} value={coupon.maxDiscount} onChange={e => setCoupon({ ...coupon, maxDiscount: e.target.value })} /></div>
            <div><label className={label}>Usage limit</label><input type="number" className={input} value={coupon.usageLimit} onChange={e => setCoupon({ ...coupon, usageLimit: e.target.value })} /></div>
            <div><label className={label}>Expires</label><input type="date" className={input} value={coupon.expires} onChange={e => setCoupon({ ...coupon, expires: e.target.value })} /></div>
            <button disabled={busy === "coupon"} className={btnPrimary + " col-span-2"}>{busy === "coupon" ? <Spinner /> : <><Plus className="w-4 h-4" /> Create coupon</>}</button>
          </form>
        </Panel>
      </div>
    </div>;
  } else if (tab === "profile" && profile) {
    content = <div className="grid xl:grid-cols-3 gap-5 items-start">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="bg-forest paper-dark text-cream rounded-[28px] p-7 text-center">
        <div className="flex justify-center"><Avatar user={{ ...user, photoUrl: profile.photoUrl }} size="w-24 h-24 text-2xl" /></div>
        <h3 className="font-display font-semibold text-2xl mt-4">{user.name}</h3>
        <p className="text-sm text-cream/65 font-semibold">{user.email}</p>
        <span className="inline-block mt-3 bg-lime text-forest text-[10px] font-extrabold tracking-[0.18em] uppercase px-3.5 py-1.5 rounded-full">
          {user.role === "admin" ? "Administrator" : user.role === "manager" ? "Store Manager" : "Customer"}</span>
        {dash?.store && <p className="text-sm font-bold text-cream/80 mt-4 flex items-center justify-center gap-1.5"><Store className="w-4 h-4 text-lime" />{dash.store.name} · {dash.store.area}</p>}
        <div className="grid grid-cols-3 gap-2 mt-7">
          {[[stats.orders || 0, "Orders"], [stats.delivered || 0, "Delivered"], [stats.pending || 0, "Pending"]].map(([v, l]: any) => (
            <div key={l} className="bg-white/8 rounded-2xl py-3"><p className="font-display font-bold text-xl">{v}</p>
              <p className="text-[9px] font-extrabold tracking-widest uppercase text-cream/50">{l}</p></div>))}
        </div>
        <p className="text-[11px] font-semibold text-cream/45 mt-6">Signed in with {user.provider === "google" ? "Google" : "email and password"} · JWT session</p>
      </motion.div>
      <Panel className="xl:col-span-2" title="Your details" sub="Saved to the database and used to prefill checkout">
        <form className="grid sm:grid-cols-2 gap-4" onSubmit={e => { e.preventDefault(); act("profile", async () => {
          const r = await call("/api/auth", "POST", { action: "profile", ...profile }); setUser(r.user); notify("Profile updated.");
        }); }}>
          <div><label className={label}>Full name</label><input className={input} value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} /></div>
          <div><label className={label}>Phone</label><input className={input} value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} /></div>
          <div className="sm:col-span-2">
            <label className={label}>Photo (device or URL)</label>
            <div className="flex gap-3 items-center">
              <div className="w-16 h-16 rounded-2xl bg-parchment overflow-hidden shrink-0 grid place-items-center text-forest/35 border border-forest/10">
                {profile.photoUrl ? <img src={profile.photoUrl} alt="" className="w-full h-full object-cover" /> : <ImagePlus className="w-5 h-5" />}
              </div>
              <div className="flex-1 space-y-2">
                <label className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-forest/20 py-2 text-xs font-bold text-forest cursor-pointer hover:border-leaf hover:bg-limelight/50 transition">
                  Upload from device
                  <input type="file" accept="image/*" className="hidden" onChange={e => { const f=e.target.files?.[0]; if(!f) return; if(f.size>2000000) return notify("Please pick an image under 2 MB.","error"); const r=new FileReader(); r.onload=async()=>{ const dataUrl=String(r.result); try{ const up=await call("/api/upload","POST",{image:dataUrl}); setProfile((p:any)=>({...p, photoUrl: up.url || dataUrl})); notify("Photo uploaded."); } catch { setProfile((p:any)=>({...p, photoUrl:dataUrl})); } }; r.readAsDataURL(f); }} />
                </label>
                <input className={input} value={profile.photoUrl?.startsWith("data:") ? "" : (profile.photoUrl || "")} onChange={e => setProfile({ ...profile, photoUrl: e.target.value })} placeholder="or paste an image URL" />
              </div>
            </div>
          </div>
          <div className="sm:col-span-2"><label className={label}>Default delivery address</label>
            <textarea rows={2} className={input} value={profile.address} onChange={e => setProfile({ ...profile, address: e.target.value })} /></div>
          <div className="sm:col-span-2 flex flex-wrap gap-3 pt-1">
            <button disabled={busy === "profile"} className={btnPrimary}>{busy === "profile" ? <><Spinner /> Saving…</> : <><Check className="w-4 h-4" /> Save changes</>}</button>
            <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border-2 border-tomato/30 text-tomato font-extrabold text-sm px-5 py-3 hover:bg-tomato hover:text-white transition"><LogOut className="w-4 h-4" /> Log out</button>
          </div>
        </form>
      </Panel>
    </div>;
  }

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[278px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col bg-forest paper-dark text-cream p-6 sticky top-0 h-screen overflow-y-auto">
        <Logo light />
        <div className="flex items-center gap-3 mt-9 bg-white/7 border border-white/10 rounded-[20px] p-3.5">
          <Avatar user={user} size="w-12 h-12" />
          <div className="min-w-0"><p className="font-extrabold text-sm truncate">{user.name}</p>
            <p className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-lime">
              {user.role === "admin" ? "Administrator" : user.role === "manager" ? `Manager · ${dash?.store?.name || "Store"}` : "Customer"}</p></div>
        </div>
        <p className="text-[9px] font-extrabold tracking-[0.24em] uppercase text-cream/35 mt-8 mb-2.5 px-2">Dashboard</p>
        <nav className="space-y-1">
          {menu.map(([key, l, Icon], i) => (
            <motion.button key={key} onClick={() => goTab(key)}
              initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.06, duration: 0.45, ease: EASE }}
              whileHover={{ x: 4 }}
              className={`relative w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold text-left ${tab === key ? "text-forest" : "text-cream/70 hover:text-cream"}`}>
              {tab === key && <motion.span layoutId="dash-nav" transition={{ type: "spring", stiffness: 340, damping: 30 }}
                className="absolute inset-0 bg-lime rounded-2xl shadow-lg shadow-lime/20" />}
              <Icon className="w-[18px] h-[18px] relative" /><span className="relative flex-1">{l}</span>
              {key === "cart" && math.count > 0 && <motion.span key={math.count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 12 }}
                className="relative bg-tomato text-white text-[10px] font-extrabold min-w-5 h-5 px-1 grid place-items-center rounded-full">{math.count}</motion.span>}
              {key === "orders" && user.role === "manager" && stats.pending > 0 && <span className="relative bg-carrot text-forest text-[10px] font-extrabold min-w-5 h-5 px-1 grid place-items-center rounded-full">{stats.pending}</span>}
            </motion.button>))}
        </nav>
        <p className="text-[9px] font-extrabold tracking-[0.24em] uppercase text-cream/35 mt-8 mb-2.5 px-2">Marketplace</p>
        <div className="space-y-1 text-sm font-extrabold">
          <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-cream/70 hover:text-cream hover:bg-white/7 transition"><Home className="w-[18px] h-[18px]" /> Home</Link>
          <Link href="/shop" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-cream/70 hover:text-cream hover:bg-white/7 transition"><Store className="w-[18px] h-[18px]" /> Shop</Link>
          <button onClick={() => openAI()} className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-cream/70 hover:text-cream hover:bg-white/7 transition text-left"><Sparkles className="w-[18px] h-[18px] text-lime" /> AI grocery assistant</button>
        </div>
        <div className="mt-auto pt-8">
          {user.role === "customer" && <div className="bg-lime text-forest rounded-[20px] p-4 mb-3">
            <BadgePercent className="w-6 h-6" /><p className="font-display font-bold text-lg leading-tight mt-2">10% off with FRESH10</p>
            <p className="text-[11px] font-bold text-forest/65 mt-1">On any order over ৳500. Free delivery past ৳1,500 per store.</p></div>}
          <button onClick={toggleTheme} className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold text-cream/70 hover:text-cream hover:bg-white/7 transition">
            {theme === "dark" ? <Sun className="w-[18px] h-[18px] text-lime" /> : <Moon className="w-[18px] h-[18px] text-lime" />} {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button onClick={logout} className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold text-cream/70 hover:text-white hover:bg-tomato transition">
            <LogOut className="w-[18px] h-[18px]" /> Log out</button>
        </div>
      </aside>

      <main className="min-w-0">
        <header className="sticky top-0 z-30 bg-cream/88 backdrop-blur-xl border-b border-forest/8">
          <div className="px-4 sm:px-7 xl:px-10 py-4 flex items-center gap-4">
            <div className="lg:hidden"><Logo compact /></div>
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                  <h1 className="font-display font-semibold text-2xl sm:text-[28px] text-forest leading-none truncate">{(titles[tab] || titles.overview)[0]}</h1>
                  <p className="text-xs sm:text-[13px] font-semibold text-forest/50 mt-1 truncate">{(titles[tab] || titles.overview)[1]}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <button onClick={() => openAI()} className="hidden sm:inline-flex items-center gap-2 bg-forest text-lime text-xs font-extrabold px-4 py-2.5 rounded-full hover:bg-moss transition">
              <Sparkles className="w-4 h-4" /> Ask Basket AI</button>
            <button onClick={toggleTheme} aria-label="Toggle theme" title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="w-10 h-10 grid place-items-center rounded-full border border-forest/12 bg-white/80 text-forest hover:bg-white transition-colors">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link href="/shop" className={btnGhost + " !py-2.5 hidden md:inline-flex"}>Shop</Link>
            <Avatar user={user} />
          </div>
          <nav className="lg:hidden flex gap-1.5 overflow-x-auto no-scrollbar px-4 pb-3">
            {menu.map(([key, l, Icon]) => (
              <button key={key} onClick={() => goTab(key)}
                className={`relative flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-full whitespace-nowrap ${tab === key ? "text-lime" : "bg-white text-forest/65 border border-forest/10"}`}>
                {tab === key && <motion.span layoutId="dash-nav-m" className="absolute inset-0 bg-forest rounded-full" transition={{ type: "spring", stiffness: 340, damping: 30 }} />}
                <Icon className="w-3.5 h-3.5 relative" /><span className="relative">{l}{key === "cart" && math.count ? ` (${math.count})` : ""}</span>
              </button>))}
            <button onClick={logout} className="flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-full bg-white text-tomato border border-tomato/25 whitespace-nowrap"><LogOut className="w-3.5 h-3.5" /> Log out</button>
          </nav>
        </header>
        <div className="px-4 sm:px-7 xl:px-10 py-7 max-w-[1500px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.38, ease: EASE }}>{content}</motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Edit product modal */}
      <AnimatePresence>
        {editing && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-forest/70 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto" onClick={() => setEditing(null)}>
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }} onClick={e => e.stopPropagation()}
            className="bg-cream rounded-[28px] p-6 sm:p-8 w-full max-w-2xl my-8">
            <div className="flex items-start justify-between mb-6">
              <div><h3 className="font-display font-semibold text-2xl text-forest">Edit product</h3>
                <p className="text-xs font-semibold text-forest/50">Customers see the change on their next page load.</p></div>
              <button onClick={() => setEditing(null)} className="w-9 h-9 grid place-items-center rounded-full bg-white text-forest"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); act("edit", async () => {
              await call("/api/products", "PUT", editing); setEditing(null); await refreshAll(); notify("Product updated.");
            }); }}>
              {productFields(editing, setEditing)}
              <button disabled={busy === "edit"} className={btnPrimary + " w-full !py-4 mt-6"}>{busy === "edit" ? <><Spinner /> Saving…</> : "Save changes"}</button>
            </form>
          </motion.div>
        </motion.div>}
        {deleting && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-forest/70 backdrop-blur-sm grid place-items-center p-4" onClick={() => setDeleting(null)}>
          <motion.div initial={{ scale: 0.9, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }} onClick={e => e.stopPropagation()}
            className="bg-white rounded-[28px] p-7 w-full max-w-sm text-center">
            <img src={deleting.image} alt="" className="w-20 h-20 rounded-[20px] object-cover mx-auto" />
            <h3 className="font-display font-semibold text-xl text-forest mt-4">Take {deleting.name} off the shelf?</h3>
            <p className="text-sm font-semibold text-forest/55 mt-2">Past orders keep their own copy, so customer history won&apos;t change.</p>
            <div className="flex gap-2.5 mt-6">
              <button onClick={() => setDeleting(null)} className={btnGhost + " flex-1"}>Keep it</button>
              <button disabled={busy === "del"} onClick={() => act("del", async () => {
                await call(`/api/products?id=${deleting.id}`, "DELETE"); setDeleting(null); await refreshAll(); notify("Product deleted.");
              })} className="flex-1 rounded-full bg-tomato text-white font-extrabold text-sm py-3">{busy === "del" ? <Spinner /> : "Delete"}</button>
            </div>
          </motion.div>
        </motion.div>}

        {/* SSLCommerz sandbox gateway */}
        {gateway && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-forest/80 backdrop-blur-md grid place-items-center p-4 overflow-y-auto">
          <motion.div initial={{ y: 70, opacity: 0, rotate: -1 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            className="bg-white rounded-[30px] w-full max-w-md overflow-hidden shadow-2xl my-8">
            <div className="bg-forest text-cream p-6 relative">
              <span className="absolute top-4 right-4 text-[9px] font-extrabold tracking-[0.2em] bg-carrot text-forest px-2.5 py-1 rounded-full">SANDBOX</span>
              <p className="flex items-center gap-2 font-display font-bold text-xl"><ShieldCheck className="w-6 h-6 text-lime" /> SSLCommerz</p>
              <p className="text-xs text-cream/60 font-semibold mt-1">GreenBasket Ltd · {gateway.orders.map((o: any) => o.orderNumber).join(" + ")}</p>
              <p className="font-display font-bold text-5xl mt-5">{money(gateway.total)}<span className="text-base text-cream/60 font-sans font-bold ml-2">BDT</span></p>
              <p className="text-[11px] font-mono text-cream/50 mt-2">{gateway.orders[0]?.transactionId}</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-4 gap-2">
                {[["card", "Card"], ["bkash", "bKash"], ["nagad", "Nagad"], ["bank", "Bank"]].map(([k, l]) => (
                  <button key={k} onClick={() => setGatewayCard({ ...gatewayCard, method: k })}
                    className={`relative rounded-2xl border-2 py-3 text-xs font-extrabold transition ${gatewayCard.method === k ? "border-moss bg-limelight/70 text-forest" : "border-forest/10 text-forest/55"}`}>{l}
                    {gatewayCard.method === k && <motion.span layoutId="gw" className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-moss text-lime grid place-items-center"><Check className="w-2.5 h-2.5" strokeWidth={4} /></motion.span>}
                  </button>))}
              </div>
              <div className="space-y-3 mt-5">
                <div><label className={label}>{gatewayCard.method === "card" ? "Card number" : "Mobile number"}</label>
                  <input className={input + " font-mono tracking-wider"} value={gatewayCard.method === "card" ? gatewayCard.number : "01819 445566"}
                    onChange={e => setGatewayCard({ ...gatewayCard, number: e.target.value })} /></div>
                {gatewayCard.method === "card" && <div className="grid grid-cols-2 gap-3">
                  <div><label className={label}>Expiry</label><input className={input} value={gatewayCard.expiry} onChange={e => setGatewayCard({ ...gatewayCard, expiry: e.target.value })} /></div>
                  <div><label className={label}>CVC</label><input className={input} value={gatewayCard.cvc} onChange={e => setGatewayCard({ ...gatewayCard, cvc: e.target.value })} /></div>
                </div>}
              </div>
              <p className="text-[11px] font-semibold text-forest/50 leading-relaxed mt-4 bg-cream rounded-2xl p-3.5">
                No merchant credentials are configured in this environment, so this sandbox stands in for the real gateway.
                The callbacks are genuine: <b>/success</b>, <b>/fail</b> and <b>/cancel</b> update the order, transaction and stock in the database.
              </p>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy === "pay"}
                onClick={() => { setBusy("pay"); setTimeout(() => router.push(`/success?group=${gateway.group}`), 900); }}
                className="w-full bg-moss text-cream font-extrabold rounded-full py-4 mt-5 flex items-center justify-center gap-2 shadow-lg shadow-moss/30">
                {busy === "pay" ? <><Spinner /> Talking to your bank…</> : <>Pay {money(gateway.total)}</>}</motion.button>
              <div className="flex gap-2.5 mt-3">
                <button onClick={() => router.push(`/fail?group=${gateway.group}`)} className="flex-1 text-xs font-extrabold text-tomato border-2 border-tomato/25 rounded-full py-2.5 hover:bg-tomato hover:text-white transition">Simulate failure</button>
                <button onClick={() => router.push(`/cancel?group=${gateway.group}`)} className="flex-1 text-xs font-extrabold text-forest/60 border-2 border-forest/12 rounded-full py-2.5 hover:bg-parchment transition">Cancel payment</button>
              </div>
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}
