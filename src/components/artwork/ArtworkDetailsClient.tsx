/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import ReviewSection from "./ReviewSection";
import Artcard from "./Artcard";
import { SafeImage, SafeAvatar } from "@/components/shared/SafeImage";
import toast from "react-hot-toast";
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  Star,
  CheckCircle2,
  ShieldCheck,
  Maximize2,
  X,
  Check,
  ArrowRight,
  CreditCard,
  Plus,
  Minus,
  Truck,
  Award,
  Share2,
  Calendar,
  Layers,
  Tag,
  Package,
} from "lucide-react";

interface ArtworkDetailsClientProps {
  artwork: any;
  relatedArtworks?: any[];
}

export default function ArtworkDetailsClient({
  artwork,
  relatedArtworks = [],
}: ArtworkDetailsClientProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const { addToCart, isInCart, toggleWishlist, isInWishlist } = useCart();

  const [activeThumbnailIndex, setActiveThumbnailIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);

  const artId = artwork?._id?.toString() || artwork?.id;

  const artistId =
    artwork?.resolvedArtistId ||
    artwork?.artistId ||
    artwork?.userId ||
    artwork?.artist?._id;

  const artistRealName =
    artwork?.artistName || artwork?.artist?.name || "Independent Artist";

  const isAdmin = user?.role === "admin";
  const userEmail = user?.email?.toLowerCase().trim();
  const artistEmail = (
    artwork?.artistEmail ||
    artwork?.userEmail ||
    artwork?.artist?.email ||
    ""
  )
    .toLowerCase()
    .trim();

  const isOwner = Boolean(
    userEmail &&
      artistEmail &&
      (userEmail === artistEmail ||
        (artistId && user?.id?.toString() === artistId.toString()))
  );
  const isArtist = user?.role === "artist" || isOwner;

  const isSold = Boolean(
    artwork?.isSold === true ||
      artwork?.status === "sold" ||
      artwork?.status === "out_of_stock" ||
      (typeof artwork?.quantity === "number" && artwork.quantity <= 0)
  );
  const stockQty =
    typeof artwork?.quantity === "number" ? artwork.quantity : isSold ? 0 : 1;

  const inCart = isInCart(artId);
  const inWishlist = isInWishlist(artId);

  const hasPaid =
    Boolean(isSold) &&
    Boolean(
      (artwork?.buyerId &&
        (artwork.buyerId === user?.id ||
          artwork.buyerId?.toString() === user?.id?.toString())) ||
        (artwork?.buyerEmail &&
          user?.email &&
          artwork.buyerEmail.toLowerCase() === user.email.toLowerCase())
    );

  const formatReleaseDate = (dateString?: string) => {
    if (!dateString) return "Recent Release";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const thumbnailViews = [
    { label: "Full View", image: artwork?.image, fit: "object-cover" },
    { label: "Detail", image: artwork?.image, fit: "object-cover scale-125" },
    { label: "Framed", image: artwork?.image, fit: "object-contain p-4 bg-[var(--bg-deep)]" },
  ];

  const handleShare = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      if (url && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast.success("Artwork link copied to clipboard.");
      }
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const handleAddToCart = () => {
    if (isSold) {
      toast.error(
        "This artwork is sold out! Please explore other available artworks in our gallery."
      );
      return;
    }
    if (isAdmin) {
      toast.error(
        "You are logged in as an Admin. Admins cannot purchase artworks. Only regular users can purchase."
      );
      return;
    }
    if (user?.role === "artist" || isOwner) {
      toast.error(
        isOwner
          ? "Artists cannot purchase their own artwork."
          : "Artists cannot purchase artworks. Please switch to a collector account."
      );
      return;
    }
    addToCart({ ...artwork, quantity: orderQuantity });
  };

  const handleBuyNow = () => {
    if (isSold) {
      toast.error(
        "This artwork is sold out! Please explore other available artworks in our gallery."
      );
      return;
    }
    if (isAdmin) {
      toast.error(
        "You are logged in as an Admin. Admins cannot purchase artworks. Only regular users can purchase."
      );
      return;
    }
    if (user?.role === "artist" || isOwner) {
      toast.error(
        isOwner
          ? "Artists cannot purchase their own artwork."
          : "Artists cannot purchase artworks. Please switch to a collector account."
      );
      return;
    }
    if (!user) {
      toast.error("Please login to proceed with instant checkout.");
      router.push(`/login?redirect=/browse/${artId}`);
      return;
    }

    const titleParam = encodeURIComponent(artwork?.title || "Artwork");
    const singlePrice = Number(artwork?.price || 0);
    const totalPrice = (singlePrice * orderQuantity).toFixed(2);
    router.push(
      `/checkout?id=${artId}&title=${titleParam}&price=${totalPrice}&quantity=${orderQuantity}`
    );
  };

  const scrollToReviews = () => {
    const reviewsEl = document.getElementById("reviews-section");
    if (reviewsEl) {
      reviewsEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const basePrice = Number(artwork?.price || 0);
  const totalAmount = basePrice * orderQuantity;
  const maxSelectableQty =
    typeof stockQty === "number" && stockQty > 0 ? stockQty : 99;

  return (
    <main
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] py-8 sm:py-10 px-4 sm:px-6 lg:px-8"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      <div className="w-[95%] sm:w-[94%] lg:w-[90%] max-w-6xl mx-auto space-y-12">
        {/* Top Breadcrumb + Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs text-[var(--text-muted)] overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-[var(--text)] transition-colors">
              Home
            </Link>
            <span className="text-[var(--text-disabled)]">/</span>
            <Link
              href="/browse"
              className="hover:text-[var(--text)] transition-colors"
            >
              Gallery
            </Link>
            {artwork?.category && (
              <>
                <span className="text-[var(--text-disabled)]">/</span>
                <Link
                  href={`/browse?category=${encodeURIComponent(artwork.category)}`}
                  className="hover:text-[var(--primary)] transition-colors"
                >
                  {artwork.category}
                </Link>
              </>
            )}
            <span className="text-[var(--text-disabled)]">/</span>
            <span className="text-[var(--text)] font-semibold truncate max-w-[200px] sm:max-w-xs">
              {artwork?.title || "Artwork Details"}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            <Share2 size={13} />
            <span>Share</span>
          </button>
        </div>

        {/* Hero Two-Column Artwork Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Gallery Stage & Thumbnails (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-7 space-y-4"
          >
            {/* Main Stage with subtle ambient glow */}
            <div className="relative rounded-3xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] p-3 sm:p-4 shadow-2xl">
              <div
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-25"
                style={{
                  background:
                    "radial-gradient(circle, rgba(252,116,24,0.45) 0%, transparent 70%)",
                }}
              />

              <div className="relative aspect-[4/3] sm:aspect-[5/4] w-full rounded-2xl overflow-hidden bg-[var(--bg-deep)] group">
                <SafeImage
                  src={artwork?.image}
                  alt={artwork?.title || "Artwork Preview"}
                  title={artwork?.title}
                  loading="eager"
                  className={`w-full h-full transition-all duration-500 ${
                    thumbnailViews[activeThumbnailIndex]?.fit || "object-cover"
                  }`}
                />

                {/* Top Floating Status Pill */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  {isSold ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--error)]/90 text-[#1a0d04] text-[10px] font-extrabold uppercase tracking-wider shadow-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1a0d04]" />
                      Sold Out
                    </span>
                  ) : (
                    <span className="glass-panel inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[var(--text)] text-[10px] font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)] animate-pulse" />
                      In Stock · {stockQty}
                    </span>
                  )}
                </div>

                {/* Top-Right Floating Wishlist & Zoom */}
                <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(artwork)}
                    aria-label="Toggle wishlist"
                    className={`glass-panel w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      inWishlist
                        ? "text-[var(--error)] scale-105"
                        : "text-[var(--text)] hover:text-[var(--error)]"
                    }`}
                  >
                    <Heart
                      size={16}
                      className={inWishlist ? "fill-current" : ""}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    aria-label="View fullscreen"
                    className="glass-panel w-9 h-9 rounded-full flex items-center justify-center text-[var(--text)] hover:text-[var(--primary)] transition-all cursor-pointer"
                  >
                    <Maximize2 size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Horizontal Thumbnail Selector */}
            <div className="grid grid-cols-3 gap-3">
              {thumbnailViews.map((thumb, idx) => (
                <button
                  key={thumb.label}
                  type="button"
                  onClick={() => setActiveThumbnailIndex(idx)}
                  className={`relative aspect-[16/9] rounded-xl overflow-hidden bg-[var(--surface)] border transition-all cursor-pointer ${
                    activeThumbnailIndex === idx
                      ? "border-[var(--primary)] shadow-[0_0_0_2px_rgba(252,116,24,0.25)]"
                      : "border-[var(--border)] opacity-70 hover:opacity-100 hover:border-[var(--border-strong)]"
                  }`}
                >
                  <SafeImage
                    src={thumb.image}
                    alt={thumb.label}
                    title={thumb.label}
                    className={`w-full h-full object-cover ${
                      idx === 1 ? "scale-125" : ""
                    }`}
                    fallbackClassName="p-1 text-[9px]"
                  />
                  <span className="glass-panel absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold text-[var(--text)]">
                    {thumb.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Smart Collector Purchase Card (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-7 shadow-2xl space-y-5">
              {/* Category Badge & Rating */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[11px] font-bold text-[var(--text)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                  <span>{artwork?.category || "Original Artwork"}</span>
                </span>

                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer transition-colors"
                >
                  <Star size={14} className="fill-[var(--warning)] text-[var(--warning)]" />
                  <span className="text-[var(--text)] font-bold">4.8</span>
                  <span className="underline">Reviews</span>
                </button>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)] tracking-tight leading-snug">
                {artwork?.title || "Original Artwork"}
              </h1>

              {/* Verified Creator Card */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
                <SafeAvatar
                  src={artwork?.artistImage}
                  name={artistRealName}
                  className="w-10 h-10 rounded-full object-cover border border-[var(--border-strong)]"
                  fallbackClassName="w-10 h-10 rounded-full border border-[var(--border-strong)]"
                  textClassName="text-sm font-black"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
                    Created by
                  </p>
                  <p className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5 truncate">
                    <span className="truncate">{artistRealName}</span>
                    <CheckCircle2
                      size={14}
                      className="text-[var(--info)] shrink-0"
                    />
                  </p>
                </div>
                {artistId && (
                  <Link
                    href={`/artists-profile/${artistId}`}
                    className="px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] text-[11px] font-bold text-[var(--text)] transition-colors shrink-0"
                  >
                    Profile
                  </Link>
                )}
              </div>

              {/* Price Display */}
              <div className="flex items-end justify-between border-y border-[var(--border)] py-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block mb-0.5">
                    Price per Edition
                  </span>
                  <span className="text-3xl sm:text-4xl font-black text-gradient-brand leading-none">
                    ${basePrice.toFixed(2)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  USD · Tax included
                </span>
              </div>

              {/* Quantity Stepper + Live Total */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  Quantity
                </span>
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full bg-[var(--surface-2)] border border-[var(--border)] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderQuantity((prev) => Math.max(1, prev - 1))
                      }
                      disabled={orderQuantity <= 1 || isSold}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--text)] hover:bg-[var(--surface)] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-[var(--text)] select-none">
                      {orderQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderQuantity((prev) =>
                          Math.min(maxSelectableQty, prev + 1)
                        )
                      }
                      disabled={orderQuantity >= maxSelectableQty || isSold}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--text)] hover:bg-[var(--surface)] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <span className="text-xs font-bold text-[var(--text)] tabular-nums">
                    Total: ${totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Primary & Secondary Action Pills */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-primary-gradient w-full py-3.5 px-5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag size={16} />
                  <span>Buy Now · ${totalAmount.toFixed(2)}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3 px-5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    inCart
                      ? "bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/40"
                      : "btn-secondary-pill"
                  }`}
                >
                  {inCart ? (
                    <>
                      <Check size={16} />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={16} />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>

              {/* Mini Trust Highlights */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {[
                  { icon: Truck, label: "Free Express" },
                  { icon: Award, label: "Signed COA" },
                  { icon: ShieldCheck, label: "Escrow Safe" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-center"
                  >
                    <Icon size={15} className="text-[var(--primary)]" />
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-white text-[#1a1f71] font-black italic text-[10px]">
                    VISA
                  </span>
                  <span className="h-5 px-1.5 rounded bg-[var(--surface-2)] border border-[var(--border)] flex items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#eb001b] -mr-1 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f79e1b] inline-block" />
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--info)]/15 text-[var(--info)] font-black text-[10px]">
                    AMEX
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#e2136e]/15 text-[#f472b6] font-bold text-[10px]">
                    bKash
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#f7931e]/15 text-[var(--accent-light)] font-bold text-[10px]">
                    Nagad
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(true)}
                  className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--primary)] underline cursor-pointer"
                >
                  Payment info
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Artwork Story & Specifications Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-extrabold text-[var(--text)] flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-[var(--primary)]" />
              About This Artwork
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed whitespace-pre-line">
              {artwork?.description ||
                `Step into a realm of creative depth with "${artwork?.title || "Original Artwork"}", crafted by verified artist ${artistRealName}. Produced with museum-grade archival materials to maintain lasting brilliance, depth, and texture for collectors.`}
            </p>
            <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)]">
              Every original piece on ArtHub includes a hand-signed Certificate of Authenticity (COA) confirming creator provenance, edition registration, and insured transit protection.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-extrabold text-[var(--text)] flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-[var(--primary)]" />
              Specifications
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { icon: Tag, label: "Category", value: artwork?.category || "Fine Art" },
                { icon: Layers, label: "Edition", value: "Original Release" },
                { icon: Package, label: "Stock", value: isSold ? "Sold Out" : `${stockQty} Available` },
                { icon: Calendar, label: "Listed", value: formatReleaseDate(artwork?.createdAt) },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <Icon size={12} className="text-[var(--primary)]" />
                    <span>{label}</span>
                  </div>
                  <p className="font-bold text-[var(--text)] truncate">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Delivery: 3–7 business days insured transit in reinforced wooden crating.
            </p>
          </div>
        </section>

        {/* Collector Reviews Section */}
        <section
          id="reviews-section"
          className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-extrabold text-[var(--text)] flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[var(--primary)]" />
            Collector Reviews
          </h2>
          {isPending ? (
            <div className="text-sm text-[var(--text-muted)] animate-pulse">
              Loading collector reviews...
            </div>
          ) : (
            <ReviewSection
              artworkId={artwork?._id}
              currentUser={user}
              hasPaid={hasPaid}
              isAdmin={isAdmin}
              isArtist={isArtist}
              isArtworkOwner={isOwner}
              artworkOwnerEmail={artwork?.artistEmail || artwork?.userEmail}
            />
          )}
        </section>

        {/* Related Artworks */}
        {relatedArtworks.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-extrabold text-[var(--text)]">
                  More in {artwork?.category || "This Category"}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Explore other original pieces from our verified creator community
                </p>
              </div>
              <Link
                href="/browse"
                className="btn-secondary-pill px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <span>Browse All</span>
                <ArrowRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedArtworks.map((item) => (
                <Artcard key={item._id} artwork={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Fullscreen Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close fullscreen"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
          <div
            className="relative max-w-5xl max-h-[85vh] w-full h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={artwork?.image}
              alt={artwork?.title || "Artwork Full Preview"}
              title={artwork?.title}
              loading="eager"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Payment Info Modal */}
      {isPaymentModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsPaymentModalOpen(false)}
        >
          <div
            className="bg-[var(--surface)] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[var(--border)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <h4 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
                <CreditCard size={18} className="text-[var(--primary)]" /> Accepted
                Payment Methods
              </h4>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 rounded-lg cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[var(--text-muted)]">
              <p>
                ArtHub supports global and local payments with 256-bit SSL
                encryption backed by Stripe:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--text)] w-28">
                    Credit &amp; Debit:
                  </span>
                  <span>VISA, Mastercard, American Express</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--text)] w-28">
                    Mobile Banking:
                  </span>
                  <span>bKash, Nagad</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--text)] w-28">
                    Buyer Protection:
                  </span>
                  <span>Escrow-protected release upon confirmed delivery</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              className="btn-primary-gradient w-full py-2.5 text-xs cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
