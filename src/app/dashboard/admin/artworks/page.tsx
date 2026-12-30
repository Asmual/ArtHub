/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Palette, ExternalLink, Lock, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import DashboardContentLoader from "@/components/dashboard/DashboardContentLoader";
import { getAuthToken } from "@/lib/auth-utils";

export default function AdminArtworksPage() {
  const router = useRouter();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  const { data: session, isPending: authLoading } = authClient.useSession();
  const user = session?.user;

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const fetchAllArtworks = useCallback(async () => {
    try {
      setLoading(true);
      let data = null;

      // 1. Try local Next.js internal API first
      try {
        const localRes = await fetch("/api/admin/artworks");
        if (localRes.ok) {
          data = await localRes.json();
        }
      } catch (localErr) {
        console.warn("Local artworks route skipped, trying external gateway:", localErr);
      }

      // 2. Fallback to external backend if needed
      if (!data) {
        const base = (process.env.NEXT_PUBLIC_API_URL || "https://arthub-server-z4w8.onrender.com").replace(/\/$/, "");
        const token = await getAuthToken(user.email);

        const res = await fetch(`${base}/api/admin/artworks`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch artworks.");
        data = await res.json();
      }

      setArtworks(Array.isArray(data) ? data : data?.artworks || data?.data || []);
    } catch (err) {
      console.error("Fetch artworks error:", err);
      toast.error("Failed to load artworks.");
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    if (authLoading || !user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAllArtworks();
  }, [authLoading, user, fetchAllArtworks]);

  if (authLoading || loading) {
    return <DashboardContentLoader text="Loading marketplace artworks..." />;
  }

  return (
    <div className="space-y-6 w-full p-2 relative" style={{ fontFamily: "'Montserrat', sans-serif" }}>

      {/* Header */}
      <div className="bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border-line)] flex items-center justify-between shadow-lg">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-main)] tracking-wide">Marketplace Artworks Review</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">
            Curatorial overview and quality audit of all listed artworks across the marketplace.
          </p>
        </div>
        <div className="bg-emerald-500/10 text-emerald-500 p-3 rounded-xl border border-emerald-500/20">
          <ShieldCheck size={24} />
        </div>
      </div>

      {/* Artist Ownership Protection Policy Banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
        <Lock size={18} className="text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold text-amber-500 tracking-wide uppercase">
            Artist Ownership & Intellectual Integrity Policy
          </p>
          <p className="text-[var(--text-muted)] leading-relaxed">
            All artworks remain the exclusive creative and intellectual property of their respective artists. Administrators have review, audit, and moderation capabilities, but cannot delete or tamper with artist creations. Artwork inventory and stock management are solely controlled by the artist.
          </p>
        </div>
      </div>

      {/* Artworks Table */}
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border-line)] overflow-hidden shadow-xl">
        <div className="p-5 border-b border-[var(--border-line)] bg-[var(--hover-bg)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette size={16} className="text-[var(--brand)]" />
            <h3 className="font-bold text-[var(--text-main)] text-base uppercase tracking-wider">Catalog Listings</h3>
          </div>
          <span className="bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-xs px-2.5 py-1 rounded-lg font-bold">
            {artworks.length} Total Masterpieces
          </span>
        </div>

        <div className="divide-y divide-[var(--border-line)]">
          {artworks.length === 0 ? (
            <div className="text-center py-12 bg-[var(--hover-bg)]">
              <p className="text-sm text-[var(--text-muted)]">No artworks found in catalog.</p>
            </div>
          ) : (
            artworks.map((art) => {
              const currentId = art._id || art.id;
              const stockVal = typeof art.quantity === "number" ? art.quantity : 0;
              const isSoldOut = Boolean(art.isSold || stockVal <= 0);

              return (
                <div key={currentId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--hover-bg)] transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    {art.image && (
                      <img
                        src={art.image}
                        alt={art.title}
                        className="w-12 h-12 rounded-xl object-cover border border-[var(--border-line)] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <h4 className="font-semibold text-[var(--text-main)] text-sm truncate">{art.title}</h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                        By: <span className="text-[var(--text-main)] font-medium">{art.artistName || "Independent Artist"}</span>
                        {art.category && (
                          <span className="ml-2 text-[var(--text-subtle)]">Â· {art.category}</span>
                        )}
                        {art.artistEmail && (
                          <span className="ml-2 text-[var(--text-subtle)]">({art.artistEmail})</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto sm:ml-0 shrink-0">
                    <span className="text-sm font-black text-[var(--primary)]">${art.price}</span>

                    {/* Stock Indicator */}
                    <div className="flex items-center gap-1.5 bg-[var(--background)] px-2.5 py-1 rounded-xl border border-[var(--border-line)]" title="Artwork stock (Artist managed)">
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">Stock:</span>
                      <span className="font-bold text-xs text-[var(--text-main)]">
                        {stockVal}
                      </span>
                    </div>

                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded border tracking-wider ${
                      isSoldOut
                        ? "bg-red-500/10 text-red-400 border-red-500/15"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/15"
                    }`}>
                      {isSoldOut ? "Sold Out" : "Available"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => router.push(`/browse/${currentId}`)}
                      title="Inspect Artwork"
                      className="px-3 py-1.5 rounded-xl bg-[var(--hover-bg)] text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--border-line)] flex items-center gap-1.5 transition-colors cursor-pointer border border-[var(--border-line)]"
                    >
                      <Eye size={14} />
                      <span>Inspect</span>
                      <ExternalLink size={12} className="text-[var(--text-muted)]" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}