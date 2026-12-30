/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useRef, useEffect } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import toast from "react-hot-toast";
import {
  ChevronDown, Search, LayoutDashboard, ShoppingBag, ImageIcon,
  User, Palette, PlusSquare, TrendingUp, Users, Shield, CreditCard,
  BarChart2, LogOut, X, Menu, Eye, Heart, Crown,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import NotificationBell from "@/components/notifications/NotificationBell";

/* ============================================================
   ROLE-BASED DASHBOARD NAVIGATION HELPERS
============================================================ */
const getMainDashboardPath = (role) => {
  if (role === "admin") return "/dashboard/admin";
  if (role === "artist") return "/dashboard/artist";
  return "/dashboard/user";
};

const getDashboardLinks = (role) => {
  const mainPath = getMainDashboardPath(role);
  const common = [{ href: mainPath, label: "View Dashboard", icon: Eye }];

  if (role === "buyer" || role === "user") {
    return [
      ...common,
      { href: "/dashboard/user/purchase-history", label: "Purchase History", icon: ShoppingBag },
      { href: "/dashboard/user/bought-artworks", label: "Bought Artworks", icon: ImageIcon },
      { href: "/dashboard/user/profile", label: "Profile Management", icon: User },
    ];
  }
  if (role === "artist") {
    return [
      ...common,
      { href: "/dashboard/artist/manage-artworks", label: "Manage Artworks", icon: Palette },
      { href: "/dashboard/artist/add-art", label: "Add Artwork", icon: PlusSquare },
      { href: "/dashboard/artist/sales", label: "Sales History", icon: TrendingUp },
      { href: "/dashboard/artist/profile", label: "Profile Management", icon: User },
    ];
  }
  if (role === "admin") {
    return [
      ...common,
      { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
      { href: "/dashboard/admin/subscriptions", label: "Artist Subscriptions", icon: Crown },
      { href: "/dashboard/admin/artworks", label: "Manage All Artworks", icon: Shield },
      { href: "/dashboard/admin/transactions", label: "View All Transactions", icon: CreditCard },
      { href: "/dashboard/admin/analytics", label: "Analytics Overview", icon: TrendingUp },
      { href: "/dashboard/admin/charts", label: "Charts & Analytics", icon: BarChart2 },
      { href: "/dashboard/admin/profile", label: "Profile Management", icon: User },
    ];
  }

  return [];
};

const getRoleBadgeColor = (role) => {
  if (role === "admin") return "bg-purple-600 border border-purple-400/30";
  if (role === "artist") return "bg-amber-600 border border-amber-400/30";
  return "bg-[var(--brand)] border border-orange-400/30";
};

const isValidImageUrl = (url) =>
  Boolean(url) && url !== "null" && url !== "undefined" && typeof url === "string" && url.trim() !== "";

/* ============================================================
   PRESENTATIONAL COMPONENTS
============================================================ */
const NavLink = ({ href, children, active }) => (
  <NextLink
    href={href}
    className={`text-sm font-semibold tracking-wide transition-colors duration-200 relative py-1 whitespace-nowrap ${
      active ? "text-[var(--text)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
    }`}
  >
    {children}
    {active && (
      <span className="absolute -bottom-0.5 left-0 w-full h-0.5 bg-[var(--primary)] rounded-full transition-all duration-200" />
    )}
  </NextLink>
);

const FallbackUserIcon = ({ size = "w-8 h-8", iconSize = 18 }) => (
  <div className={`bg-[var(--brand)] text-white rounded-full ${size} flex items-center justify-center shrink-0 shadow-sm`}>
    <User size={iconSize} />
  </div>
);

const AvatarImage = ({ user, hasValidImage, onImageError, size = "w-8 h-8", ringClass = "ring-2 ring-[var(--brand)]/40", iconSize = 18 }) =>
  hasValidImage ? (
    <div className={`${size} rounded-full overflow-hidden ${ringClass} shrink-0 bg-neutral-200`}>
      <img
        src={user.image}
        alt={user?.name || "User profile image"}
        referrerPolicy="no-referrer"
        crossOrigin="anonymous"
        onError={onImageError}
        className="w-full h-full object-cover"
      />
    </div>
  ) : (
    <FallbackUserIcon size={size} iconSize={iconSize} />
  );

const SearchSuggestions = ({ isSearching, searchResults, onClose }) => (
  <div className="absolute top-full left-0 w-full mt-2 bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] backdrop-blur-xl border border-white/10 dark:border-white/10 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.25)] overflow-hidden z-50 py-2">
    {isSearching ? (
      <div className="p-4 flex items-center gap-2 text-sm text-foreground/50">
        <div className="w-4 h-4 border-2 border-[var(--brand)] border-t-transparent rounded-full animate-spin" />
        Searching artworks...
      </div>
    ) : searchResults.length > 0 ? (
      <>
        <p className="px-4 py-1.5 text-[11px] uppercase tracking-wider text-foreground/40 font-bold border-b border-border-line">
          Matching Artworks
        </p>
        {searchResults.map((art) => (
          <NextLink
            key={art._id || art.id}
            href={`/browse/${art._id || art.id}`}
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--hover-bg)] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-[var(--hover-bg)] shrink-0 border border-border-line">
              {art.image && (
                <img src={art.image} alt={art.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate group-hover:text-[var(--brand)] transition-colors">
                {art.title}
              </p>
              <p className="text-xs text-foreground/50 truncate">
                by {art.artistName || art.artist?.name || "Unknown"}
              </p>
            </div>
            <span className="text-sm font-bold text-[var(--brand)] shrink-0">${art.price}</span>
          </NextLink>
        ))}
      </>
    ) : (
      <p className="p-4 text-sm text-foreground/40 text-center">No artworks found</p>
    )}
  </div>
);

const AvatarDropdown = ({
  user,
  hasValidImage,
  onImageError,
  onNavigateProfile,
  onLogout,
  dashboardLinks = [],
  onClose,
  isActive,
}) => {
  const roleDisplay =
    user?.role === "admin"
      ? "Admin"
      : user?.role === "artist"
      ? "Artist"
      : "Buyer";

  const rolePath = user?.role === "admin" ? "admin" : user?.role === "artist" ? "artist" : "user";
  const dashboardHref = `/dashboard/${rolePath}`;
  const profileHref = `/dashboard/${rolePath}/profile`;

  return (
    <div className="absolute right-0 top-full mt-2.5 w-72 bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-[0_18px_48px_rgba(0,0,0,0.55)] z-50 overflow-hidden">
      {/* Header: Avatar + Name + Role Badge */}
      <div className="px-4 py-4 border-b border-[var(--border)] flex items-center gap-3.5">
        <button
          onClick={onNavigateProfile}
          type="button"
          className="cursor-pointer focus:outline-none shrink-0"
          title="Profile Management"
        >
          <AvatarImage
            user={user}
            hasValidImage={hasValidImage}
            onImageError={onImageError}
            size="w-11 h-11"
            iconSize={22}
            ringClass="ring-2 ring-[var(--primary)]/50"
          />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[var(--text)] truncate leading-tight">
            {user?.name || "ArtHub User"}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
            {user?.email || ""}
          </p>
          <span className={`inline-block px-2.5 py-0.5 mt-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white ${getRoleBadgeColor(user?.role)}`}>
            {roleDisplay}
          </span>
        </div>
      </div>

      {/* Essential Account Actions Only: View Dashboard & Profile Management */}
      <div className="p-2 border-b border-[var(--border)] space-y-1">
        <NextLink
          href={dashboardHref}
          onClick={onClose}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
            isActive(dashboardHref)
              ? "bg-[var(--primary)] text-[var(--on-primary)]"
              : "text-[var(--text)] hover:bg-[var(--surface-2)] hover:text-[var(--primary)]"
          }`}
        >
          <LayoutDashboard size={18} className="shrink-0" />
          <span>View Dashboard</span>
        </NextLink>

        <button
          type="button"
          onClick={onNavigateProfile}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-left ${
            isActive(profileHref)
              ? "bg-[var(--primary)] text-[var(--on-primary)]"
              : "text-[var(--text)] hover:bg-[var(--surface-2)] hover:text-[var(--primary)]"
          }`}
        >
          <User size={18} className="shrink-0" />
          <span>Profile Management</span>
        </button>
      </div>

      {/* Logout */}
      <div className="p-2">
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors group cursor-pointer"
        >
          <LogOut size={18} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

/* ============================================================
   MAIN NAVBAR COMPONENT
============================================================ */
const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { cartCount, wishlistCount, setIsCartOpen, setIsWishlistOpen } = useCart();
  const user = session?.user;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileDashboardOpen, setIsMobileDashboardOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const avatarRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  /* Scroll detection for dynamic glassmorphic elevation */
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* Reset image error when user updates */
  useEffect(() => {
    setImageError(false);
  }, [user?.image]);

  /* Close dropdowns on outside click */
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) setIsAvatarOpen(false);
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target)) setIsSearchFocused(false);
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)) setIsMobileSearchOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  /* Debounced live search */
  useEffect(() => {
    const fetchResults = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        let res;
        try {
          res = await fetch(`/api/artworks/search?query=${encodeURIComponent(searchQuery.trim())}`);
          if (!res.ok) throw new Error("Internal search unsuccessful");
        } catch {
          const base = (process.env.NEXT_PUBLIC_API_URL || "https://arthub-server-z4w8.onrender.com").replace(/\/$/, "");
          res = await fetch(`${base}/api/artworks/search?query=${encodeURIComponent(searchQuery.trim())}`);
        }

        if (res.ok) {
          const data = await res.json();
          const normalized = Array.isArray(data) ? data : (data.artworks || data.data || []);
          setSearchResults(normalized.slice(0, 8));
        } else {
          setSearchResults([]);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };
    const timerId = setTimeout(fetchResults, 300);
    return () => clearTimeout(timerId);
  }, [searchQuery]);

  const handleLogout = async () => {
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            setIsMobileMenuOpen(false);
            setIsAvatarOpen(false);
            toast.success("Logged out successfully!");
            router.push("/login");
          },
        },
      });
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    setIsSearchFocused(false);
    setIsMobileSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  const navigateToProfile = () => {
    if (!user) return;
    const role = user.role === "buyer" ? "user" : user.role;
    router.push(`/dashboard/${role}/profile`);
    setIsAvatarOpen(false);
    setIsMobileMenuOpen(false);
  };

  const closeDesktopSearch = () => {
    setIsSearchFocused(false);
    setSearchQuery("");
  };

  const closeMobileSearch = () => {
    setIsMobileSearchOpen(false);
    setSearchQuery("");
  };

  const isActive = (path) => pathname === path;
  const isHomePage = pathname === "/";
  const dashboardLinks = user ? getDashboardLinks(user.role) : [];
  const hasValidImage = isValidImageUrl(user?.image) && !imageError;
  const handleImageError = () => setImageError(true);

  return (
    <nav
      className={`${
        isHomePage ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-50 h-16 flex items-center transition-all duration-300 ${
        isHomePage && !isScrolled
          ? "bg-transparent border-b border-transparent shadow-none"
          : isScrolled
          ? "bg-[color-mix(in_srgb,var(--bg)_84%,transparent)] backdrop-blur-xl border-b border-[var(--border)] shadow-[0_8px_32px_0_rgba(0,0,0,0.45)]"
          : "bg-[color-mix(in_srgb,var(--bg)_90%,transparent)] backdrop-blur-lg border-b border-[var(--border)]"
      } text-[var(--text)]`}
      style={{
        fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif",
        WebkitBackdropFilter:
          isHomePage && !isScrolled ? "none" : "blur(18px) saturate(160%)",
      }}
    >
      <div className="w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto px-2 sm:px-4 lg:px-6">
        <div className="flex items-center h-16 gap-3 lg:gap-4">

          {/* BRAND LOGO */}
          <NextLink href="/" className="flex items-center gap-2.5 group shrink-0">
            <Image
              src="/Images/ArtHubLogo.png"
              alt="ArtHub Logo"
              width={36}
              height={36}
              className="object-contain rounded-full border-2 border-[var(--brand)] group-hover:scale-105 transition-transform"
            />
            <span className="text-xl font-bold tracking-tight text-foreground">
              Art<span className="text-[var(--brand)]">Hub</span>
            </span>
          </NextLink>

          {/* DESKTOP NAV LINKS (Centered) */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7 mx-auto shrink-0">
            <NavLink href="/" active={isActive("/")}>Home</NavLink>
            <NavLink href="/browse" active={isActive("/browse")}>Browse Artworks</NavLink>
            <NavLink href="/all-artists" active={isActive("/all-artists")}>All Artists</NavLink>
            <NavLink href="/about-us" active={isActive("/about-us")}>About Us</NavLink>
            <NavLink href="/pricing" active={isActive("/pricing")}>Pricing</NavLink>
          </div>

          {/* RIGHT UTILITIES */}
          <div className="flex items-center ml-auto lg:ml-0 gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0">
            {/* Compact Desktop Search Bar on Right Side */}
            <div ref={desktopSearchRef} className="hidden lg:block w-36 xl:w-48 relative mr-1">
              <form onSubmit={handleSearchSubmit}>
                <div className={`flex items-center w-full border rounded-full px-3 py-1.5 gap-1.5 transition-all duration-200 ${
                  isSearchFocused
                    ? "border-[var(--primary)]/70 bg-[var(--surface-2)] shadow-xs"
                    : "border-[var(--border)] bg-[var(--surface-2)]/60 hover:border-[var(--border-strong)]"
                }`}>
                  <Search size={14} className={`shrink-0 ${isSearchFocused ? "text-[var(--primary)]" : "text-[var(--text-muted)]"}`} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    placeholder="Search art..."
                    className="bg-transparent text-[var(--text)] text-xs placeholder-[var(--text-disabled)] outline-none w-full"
                  />
                  {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery("")} className="text-[var(--text-muted)] hover:text-[var(--text)] shrink-0 cursor-pointer">
                      <X size={12} />
                    </button>
                  )}
                </div>
              </form>
              {isSearchFocused && searchQuery.trim() && (
                <SearchSuggestions
                  isSearching={isSearching}
                  searchResults={searchResults}
                  onClose={closeDesktopSearch}
                />
              )}
            </div>

            {/* Desktop Wishlist & Cart */}
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Wishlist"
              className="hidden lg:flex relative p-2 rounded-xl text-foreground/75 hover:text-red-500 hover:bg-[var(--hover-bg)] transition-colors cursor-pointer"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Cart"
              className="relative p-2 rounded-xl text-foreground/75 hover:text-[var(--brand)] hover:bg-[var(--hover-bg)] lg:bg-transparent bg-[var(--hover-bg)] lg:border-0 border border-border-line transition-colors cursor-pointer"
            >
              <ShoppingBag size={19} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--primary)] text-[var(--on-primary)] text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>

            {/* Show NotificationBell strictly inside Dashboard routes */}
            {pathname.startsWith("/dashboard") && <NotificationBell />}

            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen((p) => !p)}
              aria-label="Toggle search"
              className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer ${
                isMobileSearchOpen
                  ? "text-[var(--brand)] bg-[var(--brand)]/10 border-[var(--brand)]/30"
                  : "text-foreground/80 bg-[var(--hover-bg)] border-border-line"
              }`}
            >
              <Search size={18} />
            </button>

            {/* Desktop Auth / Avatar */}
            <div className="hidden lg:flex items-center gap-3">
              {isPending ? (
                <div className="w-9 h-9 rounded-full border-2 border-border-line animate-pulse bg-[var(--hover-bg)]" />
              ) : user ? (
                <div ref={avatarRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAvatarOpen((p) => !p)}
                    aria-label="Account menu"
                    className="cursor-pointer hover:scale-105 transition-transform focus:outline-none"
                  >
                    <AvatarImage user={user} hasValidImage={hasValidImage} onImageError={handleImageError} />
                  </button>
                  {isAvatarOpen && (
                    <AvatarDropdown
                      user={user}
                      hasValidImage={hasValidImage}
                      onImageError={handleImageError}
                      onNavigateProfile={navigateToProfile}
                      onLogout={handleLogout}
                      dashboardLinks={dashboardLinks}
                      onClose={() => setIsAvatarOpen(false)}
                      isActive={isActive}
                    />
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <NextLink
                    href="/login"
                    className="text-foreground hover:text-[var(--brand)] text-sm font-bold transition-colors px-3 py-2 border border-[var(--border-strong)] rounded-xl hover:bg-[var(--hover-bg)]"
                  >
                    Login
                  </NextLink>
                  <NextLink
                    href="/register"
                    className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-5 py-2 rounded-full text-sm font-bold shadow-md transition-all"
                  >
                    Sign Up
                  </NextLink>
                </div>
              )}
            </div>

            {/* Mobile/Tablet Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((p) => !p)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 rounded-xl bg-[var(--hover-bg)] border border-border-line text-foreground hover:text-[var(--brand)] transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

        </div>
      </div>

      {/* MOBILE SEARCH PANEL */}
      {isMobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="absolute top-16 left-0 w-full lg:hidden bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] backdrop-blur-2xl border-t border-white/10 shadow-xl z-50 px-4 py-3"
        >
          <form onSubmit={handleSearchSubmit}>
            <div className="flex items-center border border-border-line bg-[var(--hover-bg)] rounded-full px-4 py-2 gap-2 focus-within:border-[var(--brand)]/50 transition-colors">
              <Search size={15} className="text-foreground/40 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artworks or artist..."
                autoFocus
                className="bg-transparent text-foreground text-sm placeholder-foreground/35 outline-none w-full"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} className="text-foreground/40 hover:text-foreground/70 shrink-0 cursor-pointer">
                  <X size={13} />
                </button>
              )}
            </div>
          </form>
          {searchQuery.trim() && (
            <div className="relative">
              <SearchSuggestions
                isSearching={isSearching}
                searchResults={searchResults}
                onClose={closeMobileSearch}
              />
            </div>
          )}
        </div>
      )}

      {/* MOBILE DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="absolute top-16 left-0 w-full lg:hidden bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] backdrop-blur-2xl border-t border-white/10 shadow-2xl z-50 max-h-[calc(100vh-64px)] overflow-y-auto">
          <div className="flex flex-col items-center gap-2 px-6 pt-5 pb-6">

            <NextLink
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`w-full max-w-sm text-center py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
                isActive("/") ? "bg-[var(--brand)] text-white shadow-md" : "text-foreground/80 hover:bg-[var(--hover-bg)]"
              }`}
            >
              Home
            </NextLink>

            <NextLink
              href="/browse"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`w-full max-w-sm text-center py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
                isActive("/browse") ? "bg-[var(--brand)] text-white shadow-md" : "text-foreground/80 hover:bg-[var(--hover-bg)]"
              }`}
            >
              Browse Artworks
            </NextLink>

            <NextLink
              href="/all-artists"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`w-full max-w-sm text-center py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
                isActive("/all-artists") ? "bg-[var(--brand)] text-white shadow-md" : "text-foreground/80 hover:bg-[var(--hover-bg)]"
              }`}
            >
              All Artists
            </NextLink>

            <NextLink
              href="/about-us"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`w-full max-w-sm text-center py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
                isActive("/about-us") ? "bg-[var(--brand)] text-white shadow-md" : "text-foreground/80 hover:bg-[var(--hover-bg)]"
              }`}
            >
              About Us
            </NextLink>

            <NextLink
              href="/pricing"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`w-full max-w-sm text-center py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
                isActive("/pricing") ? "bg-[var(--brand)] text-white shadow-md" : "text-foreground/80 hover:bg-[var(--hover-bg)]"
              }`}
            >
              Pricing
            </NextLink>

            <div className="w-full max-w-sm grid grid-cols-2 gap-2 my-1">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsWishlistOpen(true);
                }}
                className="flex items-center justify-center gap-2 py-2 rounded-xl border border-border-line bg-[var(--hover-bg)] text-xs font-bold text-foreground/80 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart size={15} className="text-red-500" />
                Wishlist ({wishlistCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsCartOpen(true);
                }}
                className="flex items-center justify-center gap-2 py-2 rounded-xl border border-border-line bg-[var(--hover-bg)] text-xs font-bold text-foreground/80 hover:text-[var(--brand)] transition-colors cursor-pointer"
              >
                <ShoppingBag size={15} className="text-[var(--brand)]" />
                Cart ({cartCount})
              </button>
            </div>

            {/* MOBILE DASHBOARD ACCORDION */}
            {user && (
              <div className="w-full max-w-sm">
                <button
                  type="button"
                  onClick={() => setIsMobileDashboardOpen((p) => !p)}
                  className={`w-full flex justify-center items-center gap-2 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all cursor-pointer ${
                    pathname.startsWith("/dashboard")
                      ? "text-[var(--brand)] bg-[var(--hover-bg)]"
                      : "text-foreground/80 hover:bg-[var(--hover-bg)]"
                  }`}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                  <ChevronDown size={14} className={`transition-transform duration-200 ${isMobileDashboardOpen ? "rotate-180" : ""}`} />
                </button>

                {isMobileDashboardOpen && (
                  <div className="mt-2 bg-surface rounded-xl overflow-hidden border border-border-line flex flex-col items-center w-full">
                    {dashboardLinks.map(({ href, label, icon: Icon }, index) => (
                      <NextLink
                        key={href}
                        href={href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`w-full py-2.5 text-sm transition-colors flex items-center justify-center gap-2 ${
                          index === 0
                            ? "text-[var(--brand)] font-black border-b border-border-line bg-[var(--hover-bg)]"
                            : isActive(href)
                            ? "text-[var(--brand)] font-bold bg-[var(--hover-bg)]"
                            : "text-foreground/70 hover:bg-[var(--hover-bg)]"
                        }`}
                      >
                        <Icon size={14} className="opacity-70 shrink-0" />
                        {label}
                      </NextLink>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MOBILE AUTH & USER DETAILS */}
            <div className="pt-3 border-t border-border-line mt-1 w-full max-w-sm">
              {isPending ? (
                <div className="h-16 bg-[var(--hover-bg)] animate-pulse rounded-2xl w-full" />
              ) : user ? (
                <div className="bg-surface rounded-2xl p-3 border border-border-line flex flex-col items-center gap-2.5 w-full">
                  <div className="flex items-center gap-3 w-full px-1">
                    <button type="button" onClick={navigateToProfile} className="cursor-pointer focus:outline-none shrink-0">
                      <AvatarImage
                        user={user}
                        hasValidImage={hasValidImage}
                        onImageError={handleImageError}
                        size="w-9 h-9"
                        iconSize={18}
                        ringClass="ring-2 ring-[var(--brand)]/40"
                      />
                    </button>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="text-xs text-foreground/90 font-bold truncate">{user.name || "ArtHub User"}</div>
                      <span className={`inline-block text-[9px] font-bold uppercase tracking-wider text-white px-2 py-0.5 rounded-full mt-0.5 ${getRoleBadgeColor(user.role)}`}>
                        {user.role === "admin" ? "Admin" : user.role === "artist" ? "Artist" : "Buyer"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-xs font-bold text-white bg-[var(--brand)] hover:bg-[var(--brand-hover)] transition-colors shadow-xs cursor-pointer"
                  >
                    <LogOut size={13} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 w-full">
                  <NextLink
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-center text-foreground border border-[var(--border-strong)] hover:bg-[var(--hover-bg)] py-3 rounded-xl text-sm font-bold transition-all"
                  >
                    Login
                  </NextLink>
                  <NextLink
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-center bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white py-3 rounded-xl text-sm font-bold shadow-md transition-all"
                  >
                    Sign Up
                  </NextLink>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;