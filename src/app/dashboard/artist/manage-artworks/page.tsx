/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaTrashAlt, FaEdit, FaThLarge, FaSpinner, FaUpload, FaEye, FaPlus, FaMinus } from "react-icons/fa";
import { Wand2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import DashboardContentLoader from "@/components/dashboard/DashboardContentLoader";
import { getAuthToken } from "@/lib/auth-utils";
import { SafeImage } from "@/components/shared/SafeImage";

const DEFAULT_TEMPLATES: Record<string, { title: string; description: string }> = {
  painting: {
    title: "Golden Horizon Canvas",
    description:
      "An original hand-painted artwork celebrating warm tones, rich texture, and expressive brushwork. Thoughtfully composed to bring depth, warmth, and timeless character to any modern living space or curated gallery wall.\n\nCreated with museum-grade pigments on stretched canvas and signed by the artist.",
  },
  "digital art": {
    title: "Chromatic Dreams Edition",
    description:
      "A contemporary digital masterpiece blending vibrant color gradients, layered lighting, and futuristic composition. Designed with sharp detail to make a bold visual statement in homes, studios, or digital collections.\n\nDelivered as a high-resolution collector edition with verified authenticity.",
  },
  sculpture: {
    title: "Sculpted Echoes Form",
    description:
      "A tactile sculptural work exploring balance, organic curves, and spatial harmony. Hand-finished to catch natural light from every angle, turning everyday interiors into inspiring gallery spaces.\n\nIndividually crafted and certified as an original artist edition.",
  },
  sketch: {
    title: "Silent Lines Study",
    description:
      "An intimate monochrome sketch capturing raw emotion through delicate line work, shading, and minimalist restraint. Perfect for collectors who appreciate classic draftsmanship and understated elegance.\n\nHand-drawn on archival acid-free paper and signed by the artist.",
  },
  photography: {
    title: "Fleeting Light Capture",
    description:
      "A fine-art photograph preserving a fleeting moment of natural light, contrast, and stillness. Framed with editorial precision to evoke calm reflection and visual storytelling.\n\nPrinted on premium archival photographic paper for lasting brilliance.",
  },
};

export default function ManageArtworksPage() {
  const { data: session, isPending: authLoading } = authClient.useSession();
  const user = session?.user;

  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editArtwork, setEditArtwork] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const base = (process.env.NEXT_PUBLIC_API_URL || "https://arthub-server-z4w8.onrender.com").replace(/\/$/, "");
  const imgbbApiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchMyArtworks = async () => {
      try {
        setLoading(true);
        let artworkList = null;

        // 1. Try local Next.js internal API first
        try {
          const localRes = await fetch(`/api/artworks?email=${encodeURIComponent(user.email)}`);
          if (localRes.ok) {
            const localData = await localRes.json();
            artworkList = localData && Array.isArray(localData.artworks) ? localData.artworks : (Array.isArray(localData) ? localData : []);
          }
        } catch (localErr) {
          console.warn("Local artworks route skipped, trying external gateway:", localErr);
        }

        // 2. Fallback to external backend if needed
        if (!artworkList) {
          const token = await getAuthToken(user.email);

          const res = await fetch(`${base}/api/artworks?email=${encodeURIComponent(user.email)}`, {
            method: "GET",
            headers: {
              "Accept": "application/json",
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
          });

          const contentType = res.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            throw new Error("Server returned HTML instead of JSON. Please check backend endpoint.");
          }

          if (!res.ok) throw new Error("Failed to load your exhibition inventory.");
          const data = await res.json();
          artworkList = data && Array.isArray(data.artworks) ? data.artworks : (Array.isArray(data) ? data : []);
        }

        if (isMounted) {
          setArtworks(artworkList || []);
        }
      } catch (err) {
        console.error("Fetch inventory error:", err);
        toast.error(err instanceof Error ? err.message : "Failed to retrieve artwork records.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMyArtworks();
    return () => { isMounted = false; };
  }, [authLoading, user, base]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!imgbbApiKey) {
      toast.error("imgBB API Key is missing in your environment variables!");
      return;
    }

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setEditArtwork((prev) => ({ ...prev, image: data.data.url }));
        toast.success("New image uploaded successfully to imgBB!");
      } else {
        throw new Error(data.error?.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error("imgBB Upload Error:", err);
      toast.error("Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleQuantityChange = async (id, delta) => {
    if (!user?.email) return;
    const currentArtwork = artworks.find((item) => item._id === id);
    if (!currentArtwork) return;

    const currentQty =
      typeof currentArtwork.quantity === "number"
        ? currentArtwork.quantity
        : currentArtwork.isSold
        ? 0
        : 10;
    const newQuantity = Math.max(0, currentQty + delta);
    const isSold = newQuantity === 0;
    const status = isSold ? "sold" : "available";

    // Optimistic UI update for instantaneous responsiveness
    setArtworks((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, quantity: newQuantity, isSold, status } : item
      )
    );

    try {
      let saved = false;

      // 1. Try local Next.js internal API first
      try {
        const localRes = await fetch(`/api/artworks/${id}/stock`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: newQuantity, delta }),
        });
        if (localRes.ok) {
          saved = true;
        }
      } catch (localErr) {
        console.warn("Local stock route skipped, trying external gateway:", localErr?.message);
      }

      // 2. Fallback to external backend if needed
      if (!saved) {
        const token = await getAuthToken(base, user.email);
        const res = await fetch(`${base}/api/artworks/${id}/stock`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity: newQuantity, delta }),
        });

        if (!res.ok) {
          // Fallback to PUT
          const putRes = await fetch(`${base}/api/artworks/${id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...currentArtwork,
              quantity: newQuantity,
              isSold,
              status,
            }),
          });
          if (!putRes.ok) throw new Error("Failed to update stock quantity on server.");
        }
      }

      toast.success(`Stock updated to ${newQuantity} (${isSold ? "Sold Out" : "Available"})`);
    } catch (err) {
      console.error("Update quantity error:", err);
      // Revert optimistic update
      setArtworks((prev) =>
        prev.map((item) => (item._id === id ? currentArtwork : item))
      );
      toast.error("Could not update product stock quantity.");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    if (!user?.email) return;
    const isSold = newStatus === "sold";
    const currentArtwork = artworks.find((item) => item._id === id);
    if (!currentArtwork) return;

    const currentQty = typeof currentArtwork.quantity === "number" ? currentArtwork.quantity : 1;
    const newQuantity = isSold ? 0 : currentQty > 0 ? currentQty : 1;
    const status = isSold ? "sold" : "available";

    // Optimistic UI update
    setArtworks((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, quantity: newQuantity, isSold, status } : item
      )
    );

    try {
      let saved = false;

      // 1. Try local Next.js internal API first
      try {
        const localRes = await fetch(`/api/artworks/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...currentArtwork,
            quantity: newQuantity,
            isSold,
            status,
          }),
        });
        if (localRes.ok) saved = true;
      } catch (localErr) {
        console.warn("Local status route skipped, trying external gateway:", localErr?.message);
      }

      // 2. Fallback to external backend if needed
      if (!saved) {
        const token = await getAuthToken(base, user.email);
        const res = await fetch(`${base}/api/artworks/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...currentArtwork,
            quantity: newQuantity,
            isSold,
            status,
          }),
        });

        if (!res.ok) throw new Error("Failed to update status on server.");
      }

      toast.success(isSold ? "Marked as Sold Out." : `Marked as Available (${newQuantity} in stock).`);
    } catch (err) {
      console.error("Update status error:", err);
      // Revert optimistic update
      setArtworks((prev) =>
        prev.map((item) => (item._id === id ? currentArtwork : item))
      );
      toast.error("Could not update product status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteId || !user?.email) return;

    try {
      const token = await getAuthToken(base, user.email);
      const res = await fetch(`${base}/api/artworks/${deleteId}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      if (!res.ok) throw new Error("Failed to delete the selected artwork.");

      toast.success("Masterpiece removed from gallery.");
      setArtworks((prev) => prev.filter((item) => item._id !== deleteId));
    } catch (err) {
      console.error("Delete artwork error:", err);
      toast.error(err instanceof Error ? err.message : "Could not execute deletion request.");
    } finally {
      setDeleteId(null);
    }
  };

  const handleUseDefaultEditContent = () => {
    if (!editArtwork) return;
    const catKey = (editArtwork.category || "painting").trim().toLowerCase();
    const template = DEFAULT_TEMPLATES[catKey] || DEFAULT_TEMPLATES.painting;
    setEditArtwork((prev) => ({
      ...prev,
      title: template.title,
      description: template.description,
    }));
    toast.success(`Default ${editArtwork.category || "Painting"} title & description filled.`);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editArtwork || !user?.email) return;

    try {
      setSubmitting(true);
      const parsedQty = Math.max(0, parseInt(editArtwork.quantity ?? 1, 10));
      const resolvedQty = isNaN(parsedQty) ? 0 : parsedQty;
      const isSold = resolvedQty === 0;
      const status = isSold ? "sold" : "available";

      const payload = {
        title: editArtwork.title,
        category: editArtwork.category,
        price: Number(editArtwork.price),
        quantity: resolvedQty,
        image: editArtwork.image,
        description: editArtwork.description,
        isSold,
        status,
      };

      let updatedData = null;

      // 1. Try local Next.js internal API first
      try {
        const localRes = await fetch(`/api/artworks/${editArtwork._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (localRes.ok) {
          const resJson = await localRes.json();
          updatedData = resJson.artwork || resJson.data || resJson;
        }
      } catch (localErr) {
        console.warn("Local edit route skipped, trying external gateway:", localErr?.message);
      }

      // 2. Fallback to external backend if needed
      if (!updatedData) {
        const token = await getAuthToken(base, user.email);
        const res = await fetch(`${base}/api/artworks/${editArtwork._id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Failed to save artwork update.");
        }

        const resJson = await res.json();
        updatedData = resJson.data || resJson.artwork || resJson;
      }

      setArtworks((prev) =>
        prev.map((item) =>
          item._id === editArtwork._id
            ? { ...item, ...payload, ...(updatedData || {}) }
            : item
        )
      );

      toast.success("Artwork details saved gracefully.");
      setEditArtwork(null);
    } catch (err) {
      console.error("Edit profile save error:", err);
      toast.error(err instanceof Error ? err.message : "Could not complete update request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return <DashboardContentLoader text="Synchronizing creative vault inventory..." />;
  }

  return (
    <div className="min-h-screen bg-(--background) p-6 sm:p-10 text-(--text-main)" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      <div className="w-full">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FaThLarge className="text-[var(--primary)] text-xl" /> Manage Artworks
            </h1>
            <p className="text-xs text-(--text-muted) mt-1">Track and manage your dynamically registered museum inventory records.</p>
          </div>
          <div className="bg-(--surface) border border-(--border-line) px-4 py-2.5 rounded-xl text-xs font-semibold text-(--text-muted)">
            Total Inventory: <span className="text-[var(--primary)] font-bold">{artworks.length} Items</span>
          </div>
        </div>

        <div className="bg-(--surface) border border-(--border-line) rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-(--hover-bg) border-b border-(--border-line) text-[11px] font-bold uppercase tracking-wider text-(--text-muted)">
                  <th className="p-4 pl-6">Artwork</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4 text-center">Stock / Qty</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-line) text-sm">
                {artworks.map((art) => {
                  const stockQty = typeof art.quantity === "number" ? art.quantity : (art.isSold ? 0 : 10);
                  const isSold = Boolean(art.isSold === true || art.status === "sold" || stockQty === 0);
                  return (
                    <tr key={art._id} className="hover:bg-(--hover-bg) transition-colors duration-150">

                      <td className="p-4 pl-6 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-(--hover-bg) border border-(--border-line) shrink-0">
                          <SafeImage
                            src={art.image}
                            alt={art.title}
                            title={art.title}
                            className="w-full h-full object-cover"
                            fallbackClassName="p-0.5 text-[8px]"
                          />
                        </div>
                        <span className="font-bold text-(--text-main) truncate max-w-44">{art.title}</span>
                      </td>

                      <td className="p-4 text-(--text-muted) font-medium">{art.category}</td>

                      <td className="p-4 font-bold text-[var(--primary)]">${Number(art.price || 0).toFixed(2)}</td>

                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(art._id, -1)}
                            disabled={stockQty <= 0}
                            className="p-1.5 bg-(--background) hover:bg-red-500/20 text-(--text-muted) hover:text-red-400 rounded-lg border border-(--border-line) disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            title="Decrease Stock"
                          >
                            <FaMinus className="text-[10px]" />
                          </button>
                          
                          <span className={`font-bold text-xs px-2 min-w-6 text-center ${isSold ? "text-red-500 font-black" : "text-(--text-main)"}`}>
                            {stockQty}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleQuantityChange(art._id, 1)}
                            className="p-1.5 bg-(--background) hover:bg-emerald-500/20 text-(--text-muted) hover:text-emerald-400 rounded-lg border border-(--border-line) transition-colors cursor-pointer"
                            title="Increase Stock"
                          >
                            <FaPlus className="text-[10px]" />
                          </button>
                        </div>
                      </td>

                      <td className="p-4">
                        <select
                          value={isSold ? "sold" : "available"}
                          onChange={(e) => handleStatusChange(art._id, e.target.value)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase border cursor-pointer outline-none transition-all ${
                            isSold
                              ? "bg-red-500/10 text-red-500 border-red-500/30"
                              : "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                          }`}
                        >
                          <option value="available" className="bg-surface text-foreground">Available</option>
                          <option value="sold" className="bg-(--surface) text-(--text-main)">Sold Out</option>
                        </select>
                      </td>

                      <td className="p-4 text-center pr-6">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/browse/${art._id}`}
                            className="p-2 bg-(--background) hover:bg-(--hover-bg) text-(--text-muted) hover:text-[var(--primary)] rounded-lg transition-colors border border-(--border-line)"
                            title="View Artwork Details"
                          >
                            <FaEye className="text-xs" />
                          </Link>

                          <button
                            onClick={() => setEditArtwork(art)}
                            className="p-2 bg-(--background) hover:bg-(--hover-bg) text-(--text-muted) hover:text-(--text-main) rounded-lg transition-colors border border-(--border-line)"
                            title="Edit Metadata"
                          >
                            <FaEdit className="text-xs" />
                          </button>

                          <button
                            onClick={() => setDeleteId(art._id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-rose-400 rounded-lg transition-colors border border-(--border-line)"
                            title="Delete Artwork"
                          >
                            <FaTrashAlt className="text-xs" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {artworks.length === 0 && (
            <p className="text-center text-xs text-(--text-subtle) py-12">No artworks discovered inside your creative dashboard studio.</p>
          )}
        </div>

      </div>

      {editArtwork && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-(--surface) border border-(--border-line) rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-(--text-main)">
            <div className="p-5 border-b border-(--border-line) flex items-center justify-between">
              <h2 className="text-base font-bold text-(--text-main) flex items-center gap-2">
                <FaEdit className="text-[var(--primary)]" /> Edit Artwork Properties
              </h2>
              <button type="button" onClick={() => setEditArtwork(null)} className="text-xs font-semibold text-(--text-muted) hover:text-(--text-main) transition-colors">âœ•</button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-(--text-muted) mb-1">Artwork Title</label>
                <input
                  type="text"
                  required
                  value={editArtwork.title || ""}
                  onChange={(e) => setEditArtwork({...editArtwork, title: e.target.value})}
                  className="w-full bg-(--background) border border-(--border-line) px-3 py-2 rounded-xl text-xs outline-none focus:border-[var(--primary)] text-(--text-main) font-medium transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-(--text-muted) mb-1">Category</label>
                  <input
                    type="text"
                    value={editArtwork.category || ""}
                    onChange={(e) => setEditArtwork({...editArtwork, category: e.target.value})}
                    className="w-full bg-(--background) border border-(--border-line) px-3 py-2 rounded-xl text-xs outline-none focus:border-[var(--primary)] text-(--text-main) font-medium transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-(--text-muted) mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editArtwork.price || ""}
                    onChange={(e) => setEditArtwork({...editArtwork, price: e.target.value})}
                    className="w-full bg-(--background) border border-(--border-line) px-3 py-2 rounded-xl text-xs outline-none focus:border-[var(--primary)] text-(--text-main) font-bold transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-(--text-muted) mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editArtwork.quantity ?? 1}
                    onChange={(e) => setEditArtwork({...editArtwork, quantity: e.target.value})}
                    className="w-full bg-(--background) border border-(--border-line) px-3 py-2 rounded-xl text-xs outline-none focus:border-[var(--primary)] text-(--text-main) font-bold transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-(--text-muted) mb-1">Artwork Image</label>
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-(--background) border border-(--border-line) rounded-xl">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-(--border-line) bg-(--hover-bg) flex items-center justify-center shrink-0">
                    {editArtwork.image ? (
                      <SafeImage
                        src={editArtwork.image}
                        alt={editArtwork.title || "Preview"}
                        title={editArtwork.title}
                        className="w-full h-full object-cover"
                        fallbackClassName="p-1 text-[9px]"
                      />
                    ) : (
                      <span className="text-[10px] text-(--text-muted) text-center px-1">No Image</span>
                    )}
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <FaSpinner className="animate-spin text-white text-sm" />
                      </div>
                    )}
                  </div>

                  <div className="w-full">
                    <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-(--border-line) hover:border-[var(--primary)] rounded-xl cursor-pointer bg-(--surface) transition-all">
                      <div className="flex flex-col items-center justify-center pt-3 pb-3">
                        <FaUpload className="text-(--text-muted) text-sm mb-1" />
                        <p className="text-[10px] text-(--text-muted) font-medium">Click to upload new image</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                      />
                    </label>
                    {editArtwork.image && (
                      <p className="text-[10px] text-emerald-400 mt-1 truncate font-mono max-w-xs">âœ“ URL: {editArtwork.image}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="block text-[11px] font-bold uppercase text-(--text-muted)">Description</label>
                  <button
                    type="button"
                    onClick={handleUseDefaultEditContent}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-(--hover-bg) hover:bg-[var(--primary)]/15 border border-(--border-line) hover:border-[var(--primary)]/40 text-[11px] font-semibold text-(--text-main) transition-all cursor-pointer active:scale-95"
                    title="Fill default title and description based on category"
                  >
                    <Wand2 size={12} className="text-[var(--primary)]" />
                    <span>Fill Default Title &amp; Description</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={editArtwork.description || ""}
                  onChange={(e) => setEditArtwork({...editArtwork, description: e.target.value})}
                  className="w-full bg-(--background) border border-(--border-line) px-3 py-2 rounded-xl text-xs outline-none focus:border-[var(--primary)] text-(--text-main) font-medium transition-all resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-(--border-line)">
                <button
                  type="button"
                  onClick={() => setEditArtwork(null)}
                  className="px-4 py-2 bg-(--background) border border-(--border-line) rounded-xl text-xs font-semibold hover:bg-(--hover-bg) transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-active)] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-[var(--primary)]/10 disabled:opacity-50"
                >
                  {submitting ? <FaSpinner className="animate-spin" /> : "Save Updates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-(--surface) border border-(--border-line) rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-rose-400 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
              <FaTrashAlt className="text-lg" />
            </div>
            <h3 className="text-sm font-bold text-(--text-main)">Remove Masterpiece?</h3>
            <p className="text-xs text-(--text-muted) mt-1.5 leading-relaxed">Are you completely sure you want to delete this listing from your exclusive showroom catalog?</p>

            <div className="flex items-center justify-center gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 flex-1 bg-(--background) border border-(--border-line) rounded-xl text-xs font-semibold hover:bg-(--hover-bg) transition-colors text-(--text-main)"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/10"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}