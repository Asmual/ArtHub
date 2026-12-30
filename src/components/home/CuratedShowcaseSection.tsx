"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Quote } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";

const SHOWCASE_CARDS = [
  {
    title: "Abstract Painting",
    subtitle: "Textured Canvas",
    image: "/Images/HeroImage-1.PNG",
    href: "/browse?category=Painting",
    tall: "h-64 sm:h-72 lg:h-80",
  },
  {
    title: "Digital Art",
    subtitle: "Limited Editions",
    image: "/Images/Arthub-hero.jpeg",
    href: "/browse?category=Digital%20Art",
    tall: "h-72 sm:h-80 lg:h-96",
  },
  {
    title: "Solar Horizons",
    subtitle: "Curator's Pick",
    image: "/Images/amber-horizon.jpg",
    href: "/browse",
    tall: "h-56 sm:h-64 lg:h-72",
    featured: true,
  },
  {
    title: "Sculpture",
    subtitle: "Modern Forms",
    image: "/Images/HeroImage-2.PNG",
    href: "/browse?category=Sculpture",
    tall: "h-72 sm:h-80 lg:h-96",
  },
  {
    title: "Photography",
    subtitle: "Fine Prints",
    image: "/Images/HeroImage-3.PNG",
    href: "/browse?category=Photography",
    tall: "h-64 sm:h-72 lg:h-80",
  },
];

export default function CuratedShowcaseSection() {
  return (
    <section
      className="relative bg-[var(--bg)] py-20 sm:py-24 px-4 sm:px-6 border-t border-[var(--border)] overflow-hidden"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      {/* Subtle Background Ambient Glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[260px] rounded-full blur-3xl opacity-15"
        style={{
          background:
            "radial-gradient(ellipse, rgba(252,116,24,0.45) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto space-y-12">
        {/* Centered Editorial Headline */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[11px] font-bold uppercase tracking-wider text-[var(--text)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
            <span>Curated Collections</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--text)] tracking-tight leading-[1.12]">
            Elevate Your Space With{" "}
            <span className="text-gradient-brand">Bold Originals</span>
          </h2>

          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed">
            Discover museum-inspired compositions across painting, digital art,
            sculpture, and photography — hand-picked from verified creators.
          </p>
        </div>

        {/* Staggered 5-Column Bento Visual Showcase */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5 items-end">
          {SHOWCASE_CARDS.map((card, idx) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: "easeOut" }}
              className={idx === 2 ? "col-span-2 md:col-span-1 flex flex-col gap-4" : ""}
            >
              <Link
                href={card.href}
                className={`group relative block w-full ${card.tall} rounded-3xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)]/60 shadow-xl transition-all duration-300 hover:-translate-y-1.5`}
              >
                <SafeImage
                  src={card.image}
                  alt={card.title}
                  title={card.title}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                />
                {/* Soft Bottom Readability Gradient */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,17,22,0) 45%, rgba(16,17,22,0.88) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-light)]">
                      {card.subtitle}
                    </p>
                    <h3 className="text-sm font-bold text-[var(--text)] truncate mt-0.5">
                      {card.title}
                    </h3>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[var(--surface-2)]/80 backdrop-blur-md border border-[var(--border)] group-hover:bg-[var(--primary)] group-hover:border-[var(--primary)] text-[var(--text)] group-hover:text-[var(--on-primary)] flex items-center justify-center shrink-0 transition-colors">
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>

              {/* Center CTA tucked cleanly beneath the middle featured card */}
              {card.featured && (
                <Link
                  href="/browse"
                  className="btn-primary-gradient w-full py-3 px-5 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                >
                  <span>Explore Collections</span>
                  <ArrowUpRight size={16} />
                </Link>
              )}
            </motion.div>
          ))}
        </div>

        {/* Minimal Editorial Bottom Row (01 Highlight + Collector Quote) */}
        <div className="pt-8 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 flex items-start gap-4">
            <Quote size={26} className="text-[var(--primary)] shrink-0 mt-0.5 opacity-85" />
            <div className="space-y-2">
              <p className="text-sm sm:text-base text-[var(--text)]/90 font-medium leading-relaxed max-w-xl">
                Every piece we collect carries a living story. ArtHub makes discovering
                authentic independent creators effortless and deeply personal.
              </p>
              <p className="text-xs font-bold text-[var(--accent-light)] tracking-wide">
                — Curated Collector Community
              </p>
            </div>
          </div>

          <div className="md:col-span-5 flex items-center md:justify-end gap-5">
            <span className="text-4xl sm:text-5xl font-black text-[var(--primary)] leading-none tabular-nums">
              01
            </span>
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Curated Style
              </p>
              <Link
                href="/all-artists"
                className="group inline-flex items-center gap-2 text-sm font-bold text-[var(--text)] hover:text-[var(--primary)] transition-colors"
              >
                <span>Meet Featured Creators</span>
                <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
