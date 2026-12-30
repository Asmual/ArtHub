"use client";

import React, { useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { FaFacebookF, FaTwitter, FaInstagram } from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed! You will receive ArtHub collection updates.");
    setNewsletterEmail("");
  };

  return (
    <footer
      className="bg-[var(--bg-deep)] text-[var(--text)] border-t border-[var(--border)]"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      {/* Main Footer Content Grid */}
      <div className="w-[95%] sm:w-[94%] lg:w-[92%] 2xl:w-[90%] mx-auto px-2 sm:px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand Info & Socials */}
          <div className="space-y-4">
            <NextLink href="/" className="flex items-center gap-3 group">
              <Image
                src="/Images/ArtHubLogo.png"
                alt="ArtHub Logo"
                width={36}
                height={36}
                className="object-contain border-2 border-[var(--primary)] dark:border-[var(--primary)] rounded-full shadow-md"
              />
              <span className="text-xl font-black tracking-tight text-slate-700 dark:text-white">
                Art<span className="text-[var(--primary)]">Hub</span>
              </span>
            </NextLink>
            <p className="text-sm text-slate-600 dark:text-white/70 leading-relaxed">
              A curated digital marketplace and community for art lovers,
              creators, and collectors to share and buy beautiful masterpieces
              worldwide.
            </p>

            {/* Clickable Social Links opening in a new tab */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200"
                aria-label="Facebook"
              >
                <FaFacebookF className="w-4 h-4" />
              </a>
              <a
                href="https://www.twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200"
                aria-label="Twitter"
              >
                <FaTwitter className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200"
                aria-label="Instagram"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Navigation Links */}
          <div className="space-y-4 md:pl-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--primary)]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm font-medium">
              {[
                { href: "/", label: "Home" },
                { href: "/browse", label: "Browse Artworks" },
                { href: "/all-artists", label: "All Artists" },
                { href: "/about-us", label: "About Us" },
              ].map((item) => (
                <li key={item.href}>
                  <NextLink
                    href={item.href}
                    className="group relative inline-flex items-center gap-0 text-[var(--text-muted)] hover:text-[var(--text)] transition-all duration-200"
                  >
                    <span className="inline-block w-0 h-[2px] bg-[var(--primary)] rounded-full transition-all duration-200 group-hover:w-3 group-hover:mr-2" />
                    <span>{item.label}</span>
                  </NextLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal & Support Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--primary)]">
              Support & Legal
            </h3>
            <ul className="space-y-2.5 text-sm font-medium">
              {[
                { href: "/contact", label: "Contact Support" },
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/terms", label: "Terms of Service" },
              ].map((item) => (
                <li key={item.href}>
                  <NextLink
                    href={item.href}
                    className="group relative inline-flex items-center gap-0 text-[var(--text-muted)] hover:text-[var(--text)] transition-all duration-200"
                  >
                    <span className="inline-block w-0 h-[2px] bg-[var(--primary)] rounded-full transition-all duration-200 group-hover:w-3 group-hover:mr-2" />
                    <span>{item.label}</span>
                  </NextLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter Subscription */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--primary)]">
              Stay Updated
            </h3>
            <p className="text-sm text-slate-600 dark:text-white/70 leading-relaxed">
              Subscribe to get notified about special collections, art auctions,
              and top artist features.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-2 pt-1"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter email"
                aria-label="Email address for newsletter"
                className="w-full px-4 py-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-full text-sm text-[var(--text)] placeholder:text-[var(--text-disabled)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)] transition-colors"
                required
              />
              <button
                type="submit"
                className="btn-primary-gradient px-5 py-2 text-sm whitespace-nowrap cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar Segment */}
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-white/70 font-medium">
          <p>Â© {currentYear} ArtHub Gallery. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Designed with passion for artists worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;