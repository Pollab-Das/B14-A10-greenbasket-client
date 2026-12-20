"use client";
import { motion, AnimatePresence, useInView, animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, Plus, Sprout, Star, ArrowRight } from "lucide-react";

export const money = (n: number) => `৳${Math.round(n || 0).toLocaleString("en-IN")}`;
export const priceOf = (p: any) => p.discountPrice ?? p.price;
export const pctOff = (p: any) => (p.discountPrice ? Math.round((p.price - p.discountPrice) / p.price * 100) : 0);
export const dateOf = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const EASE = [0.22, 1, 0.36, 1] as const;

/* 1 — Scroll reveal: rises and settles as the section enters the viewport */
export function Reveal({ children, delay = 0, y = 34, className = "" }: any) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.75, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/* 2 — Word-by-word headline reveal with a soft mask */
export function WordReveal({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span className="inline-block"
            initial={{ y: "110%", rotate: 4 }} whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.8, delay: delay + i * 0.055, ease: EASE }}>
            {w}{i < text.split(" ").length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* 3 — Spring counter that counts when it scrolls into view */
export function Counter({ value, suffix = "", prefix = "" }: { value: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: v => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]);
  return <span ref={ref}>{prefix}{n.toLocaleString()}{suffix}</span>;
}

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
      <motion.span whileHover={{ rotate: -8, scale: 1.06 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}
        className="relative grid place-items-center w-11 h-11 rounded-[14px_14px_14px_4px] bg-forest text-lime shadow-lg shadow-forest/25">
        <Sprout className="w-6 h-6" strokeWidth={2.2} />
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-tomato border-2 border-cream" />
      </motion.span>
      {!compact && (
        <span className={`leading-none ${light ? "text-cream" : "text-forest"}`}>
          <span className="font-display font-semibold text-[22px] tracking-tight block">Green<span className="italic text-leaf">Basket</span></span>
          <span className={`text-[9px] font-bold tracking-[0.22em] uppercase ${light ? "text-cream/60" : "text-forest/50"}`}>Dhaka · Fresh daily</span>
        </span>
      )}
    </Link>
  );
}

export function Stars({ value, className = "w-3.5 h-3.5" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`${className} ${i <= Math.round(value) ? "fill-carrot text-carrot" : "text-forest/20"}`} />
      ))}
    </span>
  );
}

export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-full bg-forest text-cream font-bold text-sm px-6 py-3.5 shadow-lg shadow-forest/20 hover:bg-moss transition-colors disabled:opacity-50 disabled:pointer-events-none";
export const btnLime = "inline-flex items-center justify-center gap-2 rounded-full bg-lime text-forest font-extrabold text-sm px-6 py-3.5 shadow-lg shadow-lime/30 hover:bg-limelight transition-colors disabled:opacity-50";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full border-2 border-forest/15 text-forest font-bold text-sm px-5 py-3 hover:border-forest/40 hover:bg-white/60 transition-colors";
export const input = "w-full rounded-2xl border-2 border-forest/10 bg-white px-4 py-3 text-sm font-medium text-ink placeholder:text-forest/35 outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/10 transition";
export const label = "block text-[11px] font-extrabold tracking-[0.14em] uppercase text-forest/55 mb-1.5";

export function SectionHead({ eyebrow, title, accent, copy, light = false, right }: any) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
      <div className="max-w-2xl">
        <Reveal>
          <p className={`flex items-center gap-2 text-[11px] font-extrabold tracking-[0.24em] uppercase ${light ? "text-lime" : "text-leaf"}`}>
            <span className={`h-px w-9 ${light ? "bg-lime" : "bg-leaf"}`} />{eyebrow}
          </p>
        </Reveal>
        <h2 className={`font-display font-medium text-4xl sm:text-5xl leading-[1.04] tracking-tight mt-4 ${light ? "text-cream" : "text-forest"}`}>
          <WordReveal text={title} />{" "}
          {accent && <span className="italic text-tomato"><WordReveal text={accent} delay={0.25} /></span>}
        </h2>
        {copy && <Reveal delay={0.15}><p className={`mt-4 text-[15px] leading-relaxed ${light ? "text-cream/70" : "text-forest/65"}`}>{copy}</p></Reveal>}
      </div>
      {right}
    </div>
  );
}

/* 4 — Product card: layout animation, lift on hover, image zoom, spring heart */
export function ProductCard({ p, onAdd, onWish, wished, index = 0 }: any) {
  const off = pctOff(p);
  return (
    <motion.article layout
      initial={{ opacity: 0, y: 36, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.6, delay: Math.min(index, 7) * 0.06, ease: EASE }}
      whileHover={{ y: -8 }}
      className="group relative flex flex-col h-full bg-white rounded-[26px] p-3 shadow-[0_2px_10px_rgba(12,43,29,0.06)] hover:shadow-[0_24px_45px_-18px_rgba(12,43,29,0.35)] transition-shadow duration-300 border border-forest/5">
      <Link href={`/products/${p.id}`} className="relative block overflow-hidden rounded-[19px] aspect-[4/3] bg-parchment">
        <img src={p.image} alt={p.name} loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-1" />
        {off > 0 && (
          <motion.span initial={{ rotate: -14, scale: 0 }} whileInView={{ rotate: -6, scale: 1 }} viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.25 + index * 0.05 }}
            className="absolute top-3 left-3 bg-tomato text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-lg">
            {off}% OFF
          </motion.span>
        )}
        {p.stock <= 0
          ? <span className="absolute inset-0 bg-forest/55 backdrop-blur-[1px] grid place-items-center"><span className="bg-cream text-forest font-extrabold text-xs tracking-widest uppercase px-4 py-2 rounded-full -rotate-3">Sold out today</span></span>
          : p.stock <= 10 && <span className="absolute bottom-3 left-3 bg-forest/85 text-lime text-[10px] font-bold px-2.5 py-1 rounded-full">Only {p.stock} left</span>}
      </Link>
      <motion.button onClick={() => onWish(p)} aria-label="Save to wishlist"
        whileTap={{ scale: 0.75 }} whileHover={{ scale: 1.12 }} transition={{ type: "spring", stiffness: 400, damping: 12 }}
        className="absolute top-6 right-6 w-9 h-9 grid place-items-center rounded-full bg-white/95 shadow-md z-10">
        <Heart className={`w-[18px] h-[18px] transition-colors ${wished ? "fill-tomato text-tomato" : "text-forest/50"}`} />
      </motion.button>

      <div className="px-2 pt-4 pb-2 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.14em] uppercase">
          <span className="text-leaf bg-limelight px-2 py-0.5 rounded-full">{p.category}</span>
          <span className="flex items-center gap-1 text-forest/45 normal-case tracking-normal font-bold text-[11px] truncate"><MapPin className="w-3 h-3 shrink-0" />{p.storeName}</span>
        </div>
        <Link href={`/products/${p.id}`}>
          <h3 className="font-display font-semibold text-[19px] leading-snug text-forest mt-2.5 hover:text-moss transition-colors">{p.name}</h3>
        </Link>
        <div className="flex items-center gap-2 mt-1.5">
          <Stars value={p.rating} /><span className="text-[11px] font-bold text-forest/45">{p.rating} · {p.sold} sold</span>
        </div>
        <p className="flex items-center gap-1.5 text-xs font-semibold mt-2">
          <span className={`w-2 h-2 rounded-full ${p.stock > 10 ? "bg-leaf" : p.stock > 0 ? "bg-carrot" : "bg-tomato"}`} />
          <span className="text-forest/55">{p.stock > 0 ? `In stock · ${p.unit}` : `Out of stock · ${p.unit}`}</span>
        </p>
        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-2xl text-forest">{money(priceOf(p))}</span>
            {off > 0 && <span className="text-sm font-bold text-forest/35 line-through">{money(p.price)}</span>}
            <span className="text-[11px] font-bold text-forest/40">/ {p.unit}</span>
          </div>
          <div className="flex gap-2 mt-3">
            <motion.button disabled={p.stock <= 0} onClick={() => onAdd(p)}
              whileTap={{ scale: 0.96 }} whileHover={p.stock > 0 ? { scale: 1.02 } : {}}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-forest text-cream text-[13px] font-extrabold py-3 hover:bg-moss transition-colors disabled:bg-forest/20 disabled:cursor-not-allowed">
              <Plus className="w-4 h-4" strokeWidth={3} /> Add to Cart
            </motion.button>
            <Link href={`/products/${p.id}`} aria-label={`View ${p.name} details`}
              className="w-11 grid place-items-center rounded-full border-2 border-forest/12 text-forest hover:border-forest hover:bg-limelight transition-colors">
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductSkeletons({ n = 8 }: { n?: number }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="bg-white rounded-[26px] p-3 border border-forest/5">
          <div className="aspect-[4/3] rounded-[19px] bg-parchment animate-pulse" />
          <div className="p-2 space-y-2.5 mt-2">
            <div className="h-3 w-20 rounded-full bg-parchment animate-pulse" />
            <div className="h-5 w-4/5 rounded-full bg-parchment animate-pulse" />
            <div className="h-3 w-1/2 rounded-full bg-parchment animate-pulse" />
            <div className="h-11 rounded-full bg-parchment animate-pulse mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Empty({ icon: Icon, title, copy, action }: any) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }}
      className="text-center py-16 px-6 bg-white/70 border-2 border-dashed border-forest/15 rounded-[28px]">
      <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="w-16 h-16 mx-auto grid place-items-center rounded-full bg-limelight text-moss">
        <Icon className="w-7 h-7" />
      </motion.div>
      <h3 className="font-display font-semibold text-2xl text-forest mt-5">{title}</h3>
      <p className="text-sm text-forest/60 mt-2 max-w-sm mx-auto leading-relaxed">{copy}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  Pending: "bg-carrot/15 text-[#9a5a08]", Confirmed: "bg-limelight text-moss", Processing: "bg-limelight text-moss",
  "Ready for Delivery": "bg-lime/50 text-forest", "Out for Delivery": "bg-forest text-lime",
  Delivered: "bg-moss text-cream", Cancelled: "bg-tomato/12 text-tomato",
  Paid: "bg-moss/12 text-moss", Unpaid: "bg-carrot/15 text-[#9a5a08]", Failed: "bg-tomato/12 text-tomato",
  Active: "bg-moss/12 text-moss", Deactivated: "bg-tomato/12 text-tomato",
};
export function Pill({ value }: { value: string }) {
  return <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLE[value] || "bg-parchment text-forest"}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current" />{value}</span>;
}

export function Avatar({ user, size = "w-10 h-10" }: any) {
  if (user?.photoUrl) return <img src={user.photoUrl} alt={user.name} className={`${size} rounded-full object-cover border-2 border-lime shrink-0`} />;
  return <span className={`${size} rounded-full bg-moss text-lime grid place-items-center font-extrabold shrink-0`}>
    {(user?.name || "G").split(" ").map((w: string) => w[0]).slice(0, 2).join("")}</span>;
}

/* 5 — Animated bar chart: bars grow from the baseline, staggered */
export function BarChart({ data, valueKey = "revenue", format = money }: any) {
  const max = Math.max(1, ...data.map((d: any) => d[valueKey] || 0));
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3 h-44">
        {data.map((d: any, i: number) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative">
            <span className="absolute -top-1 text-[10px] font-extrabold text-forest bg-lime px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10">
              {format(d[valueKey] || 0)} · {d.orders} orders
            </span>
            <motion.div initial={{ height: 0 }} whileInView={{ height: `${Math.max(3, (d[valueKey] || 0) / max * 100)}%` }}
              viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
              className={`w-full max-w-12 rounded-t-xl rounded-b-md ${i === data.length - 1 ? "bg-tomato" : "bg-moss"} group-hover:bg-leaf transition-colors`} />
          </div>
        ))}
      </div>
      <div className="flex gap-2 sm:gap-3 mt-2.5 pt-2.5 border-t border-forest/10">
        {data.map((d: any, i: number) => <span key={i} className="flex-1 text-center text-[10px] font-extrabold tracking-wider uppercase text-forest/45">{d.label}</span>)}
      </div>
    </div>
  );
}

/* 6 — Donut chart drawn with animated SVG strokes */
export function Donut({ data }: { data: { status: string; n: number }[] }) {
  const colors = ["#1e5a3c", "#c6e265", "#f08a24", "#e4572e", "#2f7d4f", "#8ba888", "#143a28"];
  const total = data.reduce((a, d) => a + d.n, 0) || 1;
  const C = 2 * Math.PI * 62;
  const slices = data.map((d, i) => {
    const before = data.slice(0, i).reduce((a, x) => a + x.n, 0);
    return { d, offset: -(before / total) * C, frac: d.n / total };
  });
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle cx="80" cy="80" r="62" fill="none" stroke="#f1ead8" strokeWidth="20" />
          {slices.map(({ d, offset, frac }, i) => (
            <motion.circle key={d.status} cx="80" cy="80" r="62" fill="none" stroke={colors[i % colors.length]}
              strokeWidth="20" strokeDasharray={`${Math.max(0, frac * C - 3)} ${C}`}
              initial={{ strokeDashoffset: offset + C * 0.25, opacity: 0 }}
              whileInView={{ strokeDashoffset: offset, opacity: 1 }} viewport={{ once: true }}
              transition={{ duration: 1, delay: i * 0.12, ease: EASE }} strokeLinecap="round" />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><p className="font-display font-bold text-3xl text-forest leading-none">{total}</p>
          <p className="text-[9px] font-extrabold tracking-widest uppercase text-forest/45 mt-1">orders</p></div>
        </div>
      </div>
      <ul className="space-y-2 text-sm flex-1 min-w-36">
        {data.map((d, i) => (
          <li key={d.status} className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-[4px] shrink-0" style={{ background: colors[i % colors.length] }} />
            <span className="font-semibold text-forest/70 flex-1">{d.status}</span>
            <span className="font-extrabold text-forest">{d.n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Spinner({ className = "w-4 h-4" }: { className?: string }) {
  return <span className={`${className} inline-block rounded-full border-2 border-current border-t-transparent animate-spin`} />;
}

/* 7 — Isolated countdown so the 1s tick doesn't re-render the whole page */
export function Countdown() {
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      const end = new Date(); end.setHours(23, 59, 59, 999);
      const d = Math.max(0, end.getTime() - Date.now());
      const p = (n: number) => String(n).padStart(2, "0");
      setClock(`${p(Math.floor(d / 3600000))}:${p(Math.floor(d / 60000) % 60)}:${p(Math.floor(d / 1000) % 60)}`);
    };
    tick();
    const c = setInterval(tick, 1000);
    return () => clearInterval(c);
  }, []);
  return (
    <div className="flex gap-2 mt-3">{clock.split(":").map((v, i) => (
      <span key={i} className="relative bg-cream text-forest font-display font-bold text-3xl w-16 py-2.5 rounded-2xl overflow-hidden">
        <AnimatePresence mode="popLayout"><motion.span key={v} initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -22, opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }} className="block">{v}</motion.span></AnimatePresence>
        <span className="block text-[8px] font-sans font-extrabold tracking-widest uppercase text-forest/45">{["hours", "mins", "secs"][i]}</span></span>))}
    </div>
  );
}
