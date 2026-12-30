"use client";
import React, { useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FaRegEye,
  FaRegEyeSlash,
  FaEnvelope,
  FaLock,
} from "react-icons/fa";
import { Shield, Palette, ShoppingBag } from "lucide-react";
import GoogleIcon from "@/components/shared/GoogleIcon";
import { signIn } from "@/lib/auth-client";
import toast from "react-hot-toast";

const DEMO_ROLES = [
  {
    role: "admin" as const,
    label: "Demo Admin",
    icon: Shield,
    accent: "text-[var(--primary)]",
  },
  {
    role: "artist" as const,
    label: "Demo Artist",
    icon: Palette,
    accent: "text-[var(--info)]",
  },
  {
    role: "buyer" as const,
    label: "Demo Buyer",
    icon: ShoppingBag,
    accent: "text-[var(--success)]",
  },
];

const LoginPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/",
      });
    } catch (err) {
      setLoading(false);
      toast.error("Google login failed. Please try again.");
      console.error("Google Auth Error:", err);
    }
  };

  const handleDemoLogin = async (role: "admin" | "artist" | "buyer") => {
    setDemoLoading(role);
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Could not start demo session.");
      }

      toast.success(`Signed in as ${data.name} (Sandbox Mode)`);
      // Hard navigation ensures Better Auth session hook refreshes immediately
      window.location.href = data.redirectUrl || "/dashboard";
    } catch (err: any) {
      toast.error(err?.message || "Demo sign-in failed.");
      setDemoLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signIn.email(
        {
          email: formData.email,
          password: formData.password,
          callbackURL: "/",
        },
        {
          onRequest: () => setLoading(true),
          onSuccess: () => {
            setLoading(false);
            toast.success("Sign In Successful! Welcome back.", {
              duration: 3000,
            });

            setTimeout(() => {
              router.push("/");
              router.refresh();
            }, 1200);
          },
          onError: (ctx) => {
            setLoading(false);
            toast.error(ctx.error.message || "Invalid email or password.", {
              duration: 3000,
            });
          },
        }
      );
    } catch (err) {
      setLoading(false);
      toast.error("An unexpected error occurred during login.", {
        duration: 3000,
      });
      console.error(err);
    }
  };

  const isBusy = loading || Boolean(demoLoading);

  return (
    <div
      className="min-h-[calc(100vh-64px)] w-full flex items-center justify-center bg-[var(--bg)] px-4 py-12"
      style={{ fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" }}
    >
      <div className="w-full max-w-md bg-[var(--surface)] rounded-2xl shadow-2xl border border-[var(--border)] p-8 space-y-6">
        {/* Header Section */}
        <div className="text-center space-y-2">
          <NextLink
            href="/"
            className="inline-flex items-center gap-2.5 justify-center group"
          >
            <Image
              src="/Images/ArtHubLogo.png"
              alt="ArtHub Logo"
              width={36}
              height={36}
              className="object-contain rounded-full border-2 border-[var(--primary)]"
            />
            <span className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Art<span className="text-[var(--primary)]">Hub</span>
            </span>
          </NextLink>
          <h2 className="text-xl font-bold text-[var(--text)] pt-2">
            Welcome Back!
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Log in to your account to explore and collect masterpieces.
          </p>
        </div>

        {/* 1-Click Isolated Demo Sandbox Access */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text)]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              <span>Quick Demo Accounts</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-[10px] uppercase tracking-wider">
              Sandbox
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ROLES.map(({ role, label, icon: Icon, accent }) => {
              const active = demoLoading === role;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDemoLogin(role)}
                  className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-[var(--surface)] hover:border-[var(--primary)] border border-[var(--border)] text-[11px] font-bold text-[var(--text)] transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Icon size={15} className={accent} />
                  <span>{active ? "Entering..." : label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-[var(--text-muted)] text-center leading-snug">
            Isolated demo sandbox — shows demo records only, never real user data.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Address */}
          <div className="form-control w-full">
            <label className="label py-1">
              <span className="label-text text-[var(--text-muted)] text-xs font-semibold">
                Email Address
              </span>
            </label>
            <div className="relative w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-disabled)]">
                <FaEnvelope className="w-4 h-4" />
              </span>
              <input
                type="email"
                name="email"
                placeholder="yourname@example.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-11 pr-4 py-2.5 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] placeholder-[var(--text-disabled)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)] transition-colors"
                required
                disabled={isBusy}
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-control w-full">
            <label className="label py-1">
              <span className="label-text text-[var(--text-muted)] text-xs font-semibold">
                Password
              </span>
            </label>
            <div className="relative w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-disabled)]">
                <FaLock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-11 pr-10 py-2.5 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] placeholder-[var(--text-disabled)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)] transition-colors"
                required
                disabled={isBusy}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-disabled)] hover:text-[var(--text)] transition-colors cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
                disabled={isBusy}
              >
                {showPassword ? (
                  <FaRegEyeSlash className="w-4 h-4" />
                ) : (
                  <FaRegEye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isBusy}
            className="btn-primary-gradient w-full py-3 text-sm mt-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Logging In..." : "Log In"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-1 items-center">
          <div className="grow border-t border-[var(--border)]"></div>
          <span className="shrink mx-4 text-[var(--text-disabled)] text-xs font-semibold uppercase tracking-wider">
            or
          </span>
          <div className="grow border-t border-[var(--border)]"></div>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          disabled={isBusy}
          onClick={handleGoogleLogin}
          className="btn-secondary-pill w-full flex items-center justify-center gap-3 py-2.5 text-sm disabled:opacity-50 cursor-pointer"
        >
          <GoogleIcon className="w-4 h-4 shrink-0" />
          <span>Continue with Google</span>
        </button>

        {/* Register Link */}
        <p className="text-center text-xs text-[var(--text-muted)] pt-1">
          Don&apos;t have an account?{" "}
          <NextLink
            href="/register"
            className="text-[var(--primary)] hover:underline font-bold"
          >
            Sign Up Here
          </NextLink>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
