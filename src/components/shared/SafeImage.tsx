/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect } from "react";
import { ImageOff } from "lucide-react";

interface SafeImageProps {
  src?: string | null;
  alt?: string;
  title?: string;
  className?: string;
  fallbackClassName?: string;
  loading?: "lazy" | "eager";
}

/**
 * Resilient artwork image component.
 * Handles broken or deleted external URLs (such as ImgBB) by displaying
 * a clean branded fallback with the title's first letter.
 */
export function SafeImage({
  src,
  alt = "Artwork",
  title,
  className = "",
  fallbackClassName = "",
  loading = "lazy",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const label = (title || alt || "A").trim();
  const firstLetter = (label[0] || "A").toUpperCase();

  if (!trimmedSrc || hasError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-orange-100/60 dark:from-[var(--surface-2)] dark:via-[var(--surface)] dark:to-[var(--bg)] text-slate-600 dark:text-white/80 select-none ${fallbackClassName}`}
        role="img"
        aria-label={label}
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-active)] text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-[var(--primary)]/20 mb-2">
          {firstLetter}
        </div>
        <div className="flex items-center gap-1.5 px-3 text-[11px] font-semibold text-slate-500 dark:text-white/50 max-w-full">
          <ImageOff size={12} className="shrink-0 opacity-70" />
          <span className="truncate">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={trimmedSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

interface SafeAvatarProps {
  src?: string | null;
  name?: string;
  className?: string;
  fallbackClassName?: string;
  textClassName?: string;
  gradientClassName?: string;
}

/**
 * Resilient user/artist avatar component.
 * Falls back automatically to the user's first initial when the image
 * is missing or fails to load (e.g., deleted ImgBB link).
 */
export function SafeAvatar({
  src,
  name = "User",
  className = "w-10 h-10 rounded-full object-cover",
  fallbackClassName = "w-10 h-10 rounded-full",
  textClassName = "text-sm font-bold",
  gradientClassName = "from-[var(--primary)] to-[var(--primary-active)]",
}: SafeAvatarProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const safeName = (name || "User").trim();
  const firstLetter = (safeName[0] || "U").toUpperCase();

  if (!trimmedSrc || hasError) {
    return (
      <div
        className={`${fallbackClassName} bg-gradient-to-br ${gradientClassName} flex items-center justify-center text-white select-none shrink-0 ${textClassName}`}
        role="img"
        aria-label={safeName}
      >
        {firstLetter}
      </div>
    );
  }

  return (
    <img
      src={trimmedSrc}
      alt={safeName}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export default SafeImage;
