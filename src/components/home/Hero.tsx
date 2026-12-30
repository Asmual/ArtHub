"use client";
import React from "react";
import NextLink from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Layers,
  Palette,
  UserPlus,
  Users,
} from "lucide-react";

const HERO_FEATURES = [
  {
    icon: Palette,
    title: "Create",
    subtitle: "Bring your ideas to life",
  },
  {
    icon: Compass,
    title: "Explore",
    subtitle: "Discover new art styles",
  },
  {
    icon: Layers,
    title: "Collect",
    subtitle: "Build your art collection",
  },
  {
    icon: Users,
    title: "Connect",
    subtitle: "Collaborate with artists",
  },
];

const HERO_STATS = [
  { value: "50K+", label: "Artworks" },
  { value: "12K+", label: "Artists" },
  { value: "100K+", label: "Art Lovers" },
];

const Hero = ({ currentUser }: { currentUser?: any }) => {
  const isArtist = currentUser?.role === "artist";
  const artistTargetLink = isArtist ? "/dashboard/artist" : "/register";

  return (
    <section
      className="relative w-full min-h-screen bg-[var(--bg)] overflow-hidden flex flex-col justify-between pt-20 sm:pt-24"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      {/* Full-bleed Shared Background Image Behind Both Navbar & Hero (never tinted or recolored) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/Images/Arthub-hero.jpeg"
          alt="ArtHub hero background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center lg:object-[75%_30%]"
        />

        {/* Light left scrim ONLY on mobile/small screens or far-left edge so the artwork shines brightly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,17,22,0.72) 0%, rgba(16,17,22,0.38) 38%, rgba(16,17,22,0.06) 65%, rgba(16,17,22,0) 100%)",
          }}
        />
        {/* Soft bottom fade into next section */}
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,17,22,0) 0%, rgba(16,17,22,0.75) 65%, #101116 100%)",
          }}
        />
      </div>

      {/* Main Left-Aligned Hero Content */}
      <div className="relative z-10 w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto px-2 sm:px-4 lg:px-6 my-auto py-8 sm:py-12">
        <div className="max-w-xl lg:max-w-[560px] space-y-6">
          {/* Pill Badge (Clean, no AI sparkles icon) */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(34,30,32,0.72)] backdrop-blur-md border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
            <span>Digital Art Platform</span>
          </motion.div>

          {/* Headline with gradient italic accent & hand-drawn orange swoosh */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
            className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.1] text-[var(--text)]"
          >
            Discover, Create &amp;
            <br />
            Collect{" "}
            <span className="relative inline-block">
              <span className="text-gradient-brand italic pr-1">Modern Art</span>
              {/* Brushstroke swoosh underline */}
              <svg
                viewBox="0 0 260 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-3.5 -mt-1.5 pointer-events-none select-none"
                aria-hidden="true"
              >
                <path
                  d="M3 13.5C58 5.5 162 2.5 257 6.5"
                  stroke="url(#heroBrushGrad)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="heroBrushGrad" x1="3" y1="10" x2="257" y2="10" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF9A3D" />
                    <stop offset="1" stopColor="#FC6D10" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            className="text-sm sm:text-[15px] text-[#d4d1da] max-w-md leading-relaxed font-medium"
          >
            A creative space for artists, designers, and art lovers to explore
            unique digital and modern artwork.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <NextLink
              href="/browse"
              className="btn-primary-gradient inline-flex items-center gap-2 px-7 py-3.5 text-sm"
            >
              <span>Explore Art</span>
              <ArrowRight size={16} />
            </NextLink>

            <NextLink
              href={artistTargetLink}
              className="btn-secondary-pill inline-flex items-center gap-2 px-7 py-3.5 text-sm bg-[rgba(16,17,22,0.35)] backdrop-blur-sm"
            >
              <UserPlus size={16} />
              <span>{isArtist ? "Artist Dashboard" : "Join as Artist"}</span>
            </NextLink>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-6 sm:gap-9 pt-4"
          >
            {HERO_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`${
                  idx > 0 ? "pl-6 sm:pl-9 border-l border-white/15" : ""
                }`}
              >
                <p className="text-2xl sm:text-[26px] font-extrabold text-[var(--text)] leading-none tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs font-medium text-[var(--text-muted)] mt-1.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom Frosted Glass Feature Strip */}
      <div className="relative z-10 w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto px-2 sm:px-4 lg:px-6 pb-8 sm:pb-10">
        <div
          className="rounded-2xl px-5 sm:px-7 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 border border-white/12 shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
          style={{
            background: "rgba(24, 21, 22, 0.56)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
          }}
        >
          {HERO_FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className={`flex items-center gap-4 ${
                  idx > 0 ? "lg:pl-6 lg:border-l lg:border-white/12" : ""
                }`}
              >
                <div className="w-11 h-11 rounded-full border border-white/25 bg-white/5 flex items-center justify-center shrink-0 text-[var(--text)]">
                  <Icon size={20} strokeWidth={1.7} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--text)] leading-tight">
                    {feat.title}
                  </p>
                  <p className="text-xs text-[#c7c4ce] mt-0.5 truncate">
                    {feat.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
