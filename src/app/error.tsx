"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { RotateCcw, Sprout } from "lucide-react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-cream paper grid place-items-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="bg-white rounded-[36px] border border-forest/8 shadow-2xl shadow-forest/10 p-8 sm:p-12 max-w-lg text-center">
        <span className="inline-grid place-items-center w-16 h-16 rounded-full bg-tomato/12 text-tomato"><Sprout className="w-8 h-8" /></span>
        <h1 className="font-display font-medium text-4xl text-forest mt-6 leading-tight">Something fell <span className="italic text-tomato">off the shelf</span></h1>
        <p className="text-sm text-forest/68 leading-relaxed mt-4">
          An unexpected error stopped this page loading — usually a brief connection problem rather than anything you did.
          Your basket and orders are safe in the database.
        </p>
        {error?.message && <p className="text-[11px] font-mono text-forest/45 bg-cream rounded-2xl px-4 py-3 mt-5 break-words">{error.message}</p>}
        <div className="flex flex-wrap justify-center gap-2.5 mt-8">
          <button onClick={reset} className="inline-flex items-center gap-2 bg-forest text-cream font-extrabold text-sm px-6 py-3.5 rounded-full shadow-lg hover:bg-moss transition">
            <RotateCcw className="w-4 h-4" /> Try that again</button>
          <Link href="/" className="inline-flex items-center gap-2 border-2 border-forest/15 font-extrabold text-sm px-6 py-3.5 rounded-full text-forest">Homepage</Link>
          <Link href="/dashboard/overview" className="inline-flex items-center gap-2 border-2 border-forest/15 font-extrabold text-sm px-6 py-3.5 rounded-full text-forest">Dashboard</Link>
        </div>
      </motion.div>
    </main>
  );
}
