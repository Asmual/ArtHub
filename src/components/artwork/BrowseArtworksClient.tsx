/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Artcard from "@/components/artwork/Artcard";

interface BrowseArtworksClientProps {
  initialArtworks?: any[];
  totalArtworks?: number;
  currentPage?: number;
  totalPages?: number;
}

export default function BrowseArtworksClient({
  initialArtworks = [],
}: BrowseArtworksClientProps) {
  const searchParams = useSearchParams();
  
  // Get initial values from URL query (?category=..., ?search=...)
  const urlCategory = searchParams.get("category") || "All";
  const urlSearch = searchParams.get("search") || "";

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [appliedMinPrice, setAppliedMinPrice] = useState("");
  const [appliedMaxPrice, setAppliedMaxPrice] = useState("");
  const [availability, setAvailability] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Sync state if URL parameters change dynamically
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    const searchParam = searchParams.get("search");
    if (searchParam !== null && searchParam !== undefined) {
      setSearchQuery(searchParam);
      setDebouncedSearch(searchParam);
    }
    setCurrentPage(1);
  }, [searchParams]);

  // Debounce search query to optimize performance
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleReset = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setAppliedMinPrice("");
    setAppliedMaxPrice("");
    setAvailability("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    setAppliedMinPrice(minPrice);
    setAppliedMaxPrice(maxPrice);
    setCurrentPage(1);
  };

  // Filter & Sort Pipeline
  const filteredArtworks = useMemo(() => {
    let result = [...initialArtworks];

    if (debouncedSearch.trim() !== "") {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(
        (art) =>
          art.title?.toLowerCase().includes(query) ||
          art.artistName?.toLowerCase().includes(query) ||
          art.category?.toLowerCase().includes(query),
      );
    }

    if (selectedCategory !== "All") {
      const targetCat = selectedCategory.toLowerCase();
      result = result.filter((art) => art.category?.toLowerCase() === targetCat);
    }

    if (availability === "Available") {
      result = result.filter((art) => (typeof art.quantity === "number" ? art.quantity > 0 : !art.isSold));
    } else if (availability === "Sold Out") {
      result = result.filter((art) => (typeof art.quantity === "number" ? art.quantity <= 0 : art.isSold));
    }

    if (appliedMinPrice !== "") {
      result = result.filter((art) => art.price >= parseFloat(appliedMinPrice));
    }
    if (appliedMaxPrice !== "") {
      result = result.filter((art) => art.price <= parseFloat(appliedMaxPrice));
    }

    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === "price-asc") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    return result;
  }, [
    initialArtworks,
    debouncedSearch,
    selectedCategory,
    availability,
    appliedMinPrice,
    appliedMaxPrice,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredArtworks.length / itemsPerPage);

  const displayedArtworks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredArtworks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredArtworks, currentPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-white dark:bg-[var(--bg)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto space-y-8">
        
        {/* Top Header Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-neutral-500/40 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              <span className="text-[var(--primary)]">Explore</span> Artworks
            </h1>
          </div>

          <NextLink
            href="/"
            className="inline-flex items-center gap-2 bg-slate-100 dark:bg-[var(--bg-deep)] hover:bg-slate-200 dark:hover:bg-black/20 text-slate-700 dark:text-white/90 hover:text-slate-900 dark:hover:text-white text-xs font-bold px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/5 transition-all duration-200 shadow-sm"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back
          </NextLink>
        </div>

        {/* Core Layout Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Panel: Filters Sidebar - Sticky on Desktop with safe height & scroll */}
          <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] overflow-y-auto bg-slate-50 dark:bg-[var(--bg)] border border-slate-200 dark:border-neutral-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-neutral-500/40 pb-2.5">
              <h2 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-red-500 dark:text-red-400 hover:text-red-600 transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>

            {/* Search Filter */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-neutral-300 uppercase tracking-wider">
                Search Title / Artist
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type to search..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-neutral-400 bg-transparent border border-slate-300 dark:border-neutral-500/40 rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:border-[var(--primary)]"
                />
                <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
                  <svg
                    className="h-3.5 w-3.5 text-slate-400 dark:text-neutral-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Category Select Filter */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-neutral-300 uppercase tracking-wider">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full text-xs text-slate-800 dark:text-white bg-white dark:bg-[var(--surface)] border border-slate-300 dark:border-neutral-500/40 rounded-xl px-3 py-2 focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Painting">Painting</option>
                <option value="Sculpture">Sculpture</option>
                <option value="Digital Art">Digital Art</option>
                <option value="Photography">Photography</option>
              </select>
            </div>

            {/* Availability Filter (Segmented Buttons for Compactness) */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-neutral-300 uppercase tracking-wider">
                Availability
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-200/60 dark:bg-black/20 p-1 rounded-xl text-xs font-semibold">
                {["All", "Available", "Sold Out"].map((status) => {
                  const isSelected = availability === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setAvailability(status);
                        setCurrentPage(1);
                      }}
                      className={`py-1.5 text-[11px] font-bold rounded-lg transition-all text-center cursor-pointer ${
                        isSelected
                          ? "bg-[var(--primary)] text-white shadow-xs"
                          : "text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {status === "All" ? "All" : status}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Filter Form with Ample Bottom Clearance */}
            <div className="space-y-1.5 pt-1 pb-3">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-neutral-300 uppercase tracking-wider">
                Price Range (USD)
              </label>
              <form onSubmit={handleApplyPrice} className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min $"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-1/2 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-neutral-400 bg-transparent border border-slate-300 dark:border-neutral-500/40 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[var(--primary)]"
                  />
                  <input
                    type="number"
                    placeholder="Max $"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-1/2 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-neutral-400 bg-transparent border border-slate-300 dark:border-neutral-500/40 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[var(--primary)] hover:bg-[var(--primary-active)] active:scale-[0.98] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm shadow-[var(--primary)]/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Apply Price</span>
                </button>
              </form>
            </div>
          </aside>

          {/* Right Panel: Content Results */}
          <div className="col-span-1 lg:col-span-3 space-y-6">
            <div className="bg-transparent border border-slate-200 dark:border-neutral-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-white/90">
                Showing {displayedArtworks.length} of {filteredArtworks.length}{" "}
                Artworks
              </span>

              {/* Sorting Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-neutral-300 uppercase tracking-wider">
                  Sort By:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-slate-800 dark:text-white bg-white dark:bg-[var(--bg)] border border-slate-300 dark:border-neutral-500/40 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[var(--primary)] cursor-pointer"
                >
                  <option value="newest">Newest Listed</option>
                  <option value="oldest">Oldest Listed</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Artworks Dynamic Responsive Grid */}
            {displayedArtworks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 lg:gap-8">
                {displayedArtworks.map((artwork, i) => (
                  <motion.div
                    key={artwork._id.toString()}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: Math.min(i * 0.035, 0.25), ease: "easeOut" }}
                  >
                    <Artcard artwork={artwork} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-500/30 rounded-2xl p-12 text-center bg-slate-50 dark:bg-black/5">
                <p className="text-base text-slate-500 dark:text-neutral-300 font-medium">
                  No artworks match your criteria.
                </p>
                <button
                  onClick={handleReset}
                  className="mt-3 text-sm font-bold text-[var(--primary)] hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-8 border-t border-slate-200 dark:border-neutral-500/20">
                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-[var(--bg-deep)] border border-slate-200 dark:border-white/5 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-black/20 text-slate-700 dark:text-white transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>

                {Array.from({ length: totalPages }).map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                        currentPage === pageNumber
                          ? "bg-[var(--primary)] text-white"
                          : "bg-slate-100 dark:bg-[var(--bg-deep)] text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-black/20"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-[var(--bg-deep)] border border-slate-200 dark:border-white/5 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-black/20 text-slate-700 dark:text-white transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}