"use client";

import React, { useEffect, useState } from "react";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Artcard from "@/components/artwork/Artcard";

const ArtworkSkeleton = () => (
  <div className="bg-[var(--surface)] rounded-2xl overflow-hidden border border-[var(--border)] animate-pulse">
    <div className="aspect-4/3 bg-[var(--surface-2)] w-full" />
    <div className="p-5 flex flex-col gap-3.5">
      <div className="h-5 w-3/4 bg-[var(--surface-2)] rounded-md" />
      <div className="h-3.5 w-1/2 bg-[var(--surface-2)]/70 rounded-md" />
      <div className="flex justify-between items-center mt-2 pt-3 border-t border-[var(--border)]">
        <div className="h-6 w-20 bg-[var(--surface-2)] rounded-md" />
        <div className="h-9 w-24 bg-[var(--surface-2)] rounded-full" />
      </div>
    </div>
  </div>
);

const FeaturedArtworks = () => {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchFeaturedArtworks = async () => {
      try {
        setError(null);
        setLoading(true);
       
        const base = (process.env.NEXT_PUBLIC_API_URL || "https://arthub-server-z4w8.onrender.com").replace(/\/$/, "");
        
        let res;
        try {
          res = await fetch("/api/artworks/featured", {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-cache",
            },
          });
          if (!res.ok) throw new Error("Internal route unsuccessful");
        } catch {
          res = await fetch(`${base}/api/artworks/featured`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-cache",
            },
          });
        }
       
        if (!res.ok) throw new Error("Server responded with an unstable status.");
        const responseData = await res.json();
       
        if (isMounted) {
          const verifiedData = Array.isArray(responseData)
            ? responseData
            : responseData?.artworks || responseData?.data || [];
            
          setArtworks(verifiedData);
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not load featured masterpieces. Please ensure backend services are active.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchFeaturedArtworks();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      className="relative bg-[var(--bg-deep)] py-20 sm:py-24 px-4 sm:px-6 border-t border-[var(--border)] overflow-hidden"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      {/* Subtle Curator Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[280px] rounded-full blur-3xl opacity-20"
        style={{
          background:
            "radial-gradient(ellipse, rgba(252,116,24,0.45) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto">
        <div className="flex flex-col items-center text-center mb-14 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] px-4 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
            Curated Exhibition
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[var(--text)] leading-tight tracking-tight">
            Featured <span className="text-gradient-brand">Artworks</span>
          </h2>

          <p className="text-sm md:text-base text-[var(--text-muted)] mt-4 leading-relaxed max-w-lg">
            Explore the most exclusive and recently updated masterpieces chosen by our curators.
          </p>

          {!loading && !error && artworks.length > 0 && (
            <NextLink
              href="/browse"
              className="btn-secondary-pill mt-6 px-6 py-2.5 text-xs inline-flex items-center gap-2 group"
            >
              <span>Explore Full Gallery</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform group-hover:translate-x-1">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </NextLink>
          )}
        </div>

        {error && (
          <div className="text-center py-16 max-w-md mx-auto">
            <p className="text-[var(--text-muted)] text-sm leading-relaxed">{error}</p>
          </div>
        )}

        {!loading && !error && artworks.length === 0 && (
          <p className="text-center text-[var(--text-muted)] text-sm py-16">No recent artworks found.</p>
        )}

        {!error && (loading || artworks.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-4 gap-6 lg:gap-8">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <ArtworkSkeleton key={i} />)
              : artworks.slice(0, 8).map((artwork, i) => (
                  <motion.div
                    key={artwork._id?.$oid || artwork._id?.toString() || artwork.id}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.38, delay: Math.min(i * 0.05, 0.3), ease: "easeOut" }}
                  >
                    <Artcard artwork={artwork} />
                  </motion.div>
                ))}
          </div>
        )}

      </div>
    </section>
  );
};

export default FeaturedArtworks;