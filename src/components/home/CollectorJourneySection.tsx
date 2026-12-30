"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Headphones,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";

const JOURNEY_STEPS = [
  {
    number: "01",
    title: "Discover Originals",
    description:
      "Browse hand-picked paintings, digital editions, sculptures, and photography filtered by style, artist, and budget.",
  },
  {
    number: "02",
    title: "Secure Checkout",
    description:
      "Complete your acquisition with 256-bit encrypted payments via Stripe, cards, or mobile banking with full escrow protection.",
  },
  {
    number: "03",
    title: "Verified Delivery",
    description:
      "Receive insured shipping in protective gallery packaging along with a signed Certificate of Authenticity.",
  },
];

const TRUST_PILLARS = [
  {
    icon: Award,
    title: "100% Authentic",
    subtitle: "Signed COA included",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    subtitle: "Escrow-protected Stripe",
  },
  {
    icon: Truck,
    title: "Insured Transit",
    subtitle: "Protective wooden crating",
  },
  {
    icon: Headphones,
    title: "Curator Support",
    subtitle: "Dedicated 24/7 guidance",
  },
];

export default function CollectorJourneySection() {
  return (
    <section
      className="bg-[var(--bg-deep)] py-20 sm:py-24 px-4 sm:px-6 border-t border-[var(--border)]"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      <div className="w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto space-y-12">
        {/* Main Asymmetric Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: 3-Step Collector Journey (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[11px] font-bold uppercase tracking-wider text-[var(--text)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                <span>How ArtHub Works</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--text)] tracking-tight leading-tight">
                Collecting Made <span className="text-gradient-brand">Effortless</span>
              </h2>
              <p className="text-sm text-[var(--text-muted)] max-w-lg leading-relaxed">
                From discovering your first original canvas to hanging it on your wall,
                every step is transparent, verified, and protected.
              </p>
            </div>

            <div className="space-y-4">
              {JOURNEY_STEPS.map((step, idx) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: "easeOut" }}
                  className="group relative flex items-start gap-5 p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/50 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary)]/25 flex items-center justify-center shrink-0">
                    <span className="text-base font-black text-[var(--primary)] tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-bold text-[var(--text)] group-hover:text-[var(--accent-light)] transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: Two Stacked Editorial Cards (5 cols) */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {/* Top Story Card: For Artists */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative min-h-[230px] rounded-3xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/55 p-6 sm:p-7 flex flex-col justify-end group transition-all"
            >
              <div className="pointer-events-none absolute inset-0 z-0">
                <SafeImage
                  src="/Images/Arthub-hero.jpeg"
                  alt="Join as an artist"
                  title="Join as an Artist"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,17,22,0.28) 0%, rgba(16,17,22,0.92) 95%)",
                  }}
                />
              </div>

              <div className="relative z-10 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[var(--primary-soft)] border border-[var(--primary)]/30 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-light)]">
                  For Creators
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text)] leading-snug">
                  Showcase Your Portfolio to Global Collectors
                </h3>
                <Link
                  href="/register"
                  className="btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 text-xs"
                >
                  <span>Join as Artist</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>

            {/* Bottom Story Card: Memberships */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
              className="relative min-h-[210px] rounded-3xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/55 p-6 sm:p-7 flex flex-col justify-end group transition-all"
            >
              <div className="pointer-events-none absolute inset-0 z-0">
                <SafeImage
                  src="/Images/amber-horizon.jpg"
                  alt="ArtHub membership plans"
                  title="Membership Plans"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,17,22,0.35) 0%, rgba(16,17,22,0.92) 95%)",
                  }}
                />
              </div>

              <div className="relative z-10 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[var(--surface-2)]/80 backdrop-blur-md border border-[var(--border)] text-[10px] font-bold uppercase tracking-wider text-[var(--text)]">
                  Creator Plans
                </span>
                <h3 className="text-xl font-extrabold text-[var(--text)] leading-snug">
                  Start Free with 5 Listings, Scale Anytime
                </h3>
                <Link
                  href="/pricing"
                  className="btn-secondary-pill inline-flex items-center gap-2 px-5 py-2.5 text-xs bg-[rgba(16,17,22,0.45)] backdrop-blur-sm"
                >
                  <span>View Pricing</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom 4-Column Trust Pillars Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_PILLARS.map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[var(--primary-soft)] border border-[var(--primary)]/20 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-[var(--primary)]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[var(--text)] truncate">
                  {title}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
