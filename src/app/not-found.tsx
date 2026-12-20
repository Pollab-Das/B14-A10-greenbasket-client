"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-forest paper-dark text-cream grid place-items-center px-4 py-16 relative overflow-hidden">
      <motion.p aria-hidden initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1 }}
        className="absolute font-display font-bold text-[38vw] leading-none text-white/[0.05] select-none">404</motion.p>
      <div className="relative text-center max-w-lg">
        <motion.span animate={{ y: [0, -12, 0], rotate: [-4, 4, -4] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="inline-grid place-items-center w-20 h-20 rounded-[26px_26px_26px_6px] bg-lime text-forest shadow-2xl"><Sprout className="w-10 h-10" /></motion.span>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}
          className="font-display font-medium text-5xl sm:text-6xl leading-[1.03] mt-8">That aisle <span className="italic text-lime">doesn&apos;t exist</span></motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="text-cream/70 leading-relaxed mt-5">The page you&apos;re after may have sold out, moved to another shelf, or never been stocked in the first place. The rest of the market is very much open.</motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="flex flex-wrap justify-center gap-3 mt-9">
          <Link href="/" className="inline-flex items-center gap-2 bg-lime text-forest font-extrabold text-sm px-7 py-3.5 rounded-full shadow-xl hover:bg-limelight transition">Back to the homepage <ArrowRight className="w-4 h-4" /></Link>
          <Link href="/shop" className="inline-flex items-center gap-2 border-2 border-white/25 font-extrabold text-sm px-7 py-3.5 rounded-full hover:bg-white/10 transition">Browse the shop</Link>
          <Link href="/dashboard/overview" className="inline-flex items-center gap-2 border-2 border-white/25 font-extrabold text-sm px-7 py-3.5 rounded-full hover:bg-white/10 transition">My dashboard</Link>
        </motion.div>
      </div>
    </main>
  );
}
