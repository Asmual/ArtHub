/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useState } from "react";
import { FaDollarSign, FaShoppingBag, FaChartLine, FaRegClock } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { backendFetch } from "@/lib/api-client";
import DashboardContentLoader from "@/components/dashboard/DashboardContentLoader";
import toast from "react-hot-toast";

export default function SalesPage() {
  const { data: session, isPending: authLoading } = authClient.useSession();
  const user = session?.user;

  const [salesHistory, setSalesHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchSalesData = async () => {
      try {
        setLoading(true);

        let salesList = null;

        // 1. Try local Next.js internal API first
        try {
          const localRes = await fetch(`/api/payment/my-sales?email=${encodeURIComponent(user.email)}`, {
            headers: { "Cache-Control": "no-cache" },
          });
          if (localRes.ok) {
            const localData = await localRes.json();
            if (localData && (Array.isArray(localData.data) || Array.isArray(localData.sales))) {
              salesList = localData.data || localData.sales;
            } else if (Array.isArray(localData)) {
              salesList = localData;
            }
          }
        } catch (localErr) {
          console.warn("Local sales route skipped, trying fallback:", localErr?.message);
        }

        // 2. Fallback to backendFetch if local route didn't return data
        if (salesList === null) {
          const response = await backendFetch("/api/payment/my-sales", { method: "GET" }, user.email);
          if (response && response.ok) {
            const result = await response.json();
            if (result && result.success && Array.isArray(result.data)) {
              salesList = result.data;
            } else if (Array.isArray(result)) {
              salesList = result;
            } else {
              salesList = [];
            }
          }
        }

        if (isMounted) {
          setSalesHistory(Array.isArray(salesList) ? salesList : []);
        }
      } catch (err) {
        console.error("Dashboard calculation error:", err);
        if (isMounted) {
          toast.error(err instanceof Error ? err.message : "Failed to load operational sales metrics.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSalesData();
    return () => {
      isMounted = false;
    };
  }, [authLoading, user]);

  const totalEarnings = salesHistory.reduce((acc, curr) => acc + Number(curr.amount || curr.price || 0), 0);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const parsedDate = new Date(dateString);
    return isNaN(parsedDate.getTime()) ? dateString : parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (authLoading || loading) {
    return <DashboardContentLoader text="Compiling analytical ledger statistics..." />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-6 sm:p-10 text-[var(--text-main)]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      <div className="w-full space-y-8">
       
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FaChartLine className="text-[var(--primary)] text-xl" /> Sales &amp; Revenue Reports
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">Review ledger transactions generated dynamically from safe checkout operations.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--border-line)] rounded-2xl p-5 flex items-center gap-4 shadow-md">
            <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
              <FaDollarSign className="text-xl" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-[var(--text-muted)] font-bold tracking-wider">Total Net Earnings</p>
              <h3 className="text-2xl font-black text-[var(--text-main)] mt-0.5">${totalEarnings.toFixed(2)}</h3>
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border-line)] rounded-2xl p-5 flex items-center gap-4 shadow-md">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <FaShoppingBag className="text-lg" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-[var(--text-muted)] font-bold tracking-wider">Masterworks Sold</p>
              <h3 className="text-2xl font-black text-[var(--text-main)] mt-0.5">{salesHistory.length} Invoices</h3>
            </div>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border-line)] rounded-2xl p-6 shadow-xl space-y-4">
          <div className="pb-2 border-b border-[var(--border-line)]">
            <h3 className="text-sm font-bold text-[var(--text-main)] uppercase tracking-wider flex items-center gap-1.5">
              <FaRegClock className="text-xs" /> Detailed Order Statements
            </h3>
          </div>

          <div className="space-y-3">
            {salesHistory.map((invoice) => (
              <div
                key={invoice._id}
                className="bg-[var(--background)] border border-[var(--border-line)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--primary)]/30 transition-all duration-200"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-semibold uppercase tracking-wide">
                    <span className="font-mono">ID: {invoice._id}</span>
                    <span className="w-1 h-1 rounded-full bg-[var(--text-subtle)]" />
                    <span>{formatDate(invoice.date || invoice.createdAt)}</span>
                  </div>
                  <h4 className="text-base font-bold text-[var(--text-main)]">
                    {invoice.artworkTitle || "Untitled Masterwork"}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] font-medium">
                    Buyer: <span className="text-[var(--text-muted)] font-mono">{invoice.buyerEmail || "N/A"}</span>
                  </p>
                </div>
               
                <div className="sm:text-right bg-[var(--hover-bg)] border border-[var(--border-line)] px-4 py-2 rounded-xl">
                  <span className="text-xs text-[var(--text-subtle)] uppercase font-bold block tracking-wider">Payout</span>
                  <span className="text-lg font-black text-emerald-400">
                    ${Number(invoice.amount || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}

            {salesHistory.length === 0 && (
              <p className="text-center text-xs text-[var(--text-subtle)] py-12">No successful checkout receipts logged inside your account ledger.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}