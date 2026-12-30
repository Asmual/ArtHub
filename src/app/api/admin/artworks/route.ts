import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/api-guard";
import { getScopeFilter } from "@/lib/demo-config";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return authCheck.response;
    }

    const db = await getDB();
    const scope = getScopeFilter(authCheck.user);
    const artworks = await db
      .collection("artworks")
      .find(scope)
      .sort({ createdAt: -1 })
      .toArray();

    const normalized = artworks.map((art) => {
      const stock = typeof art.quantity === "number" ? art.quantity : 10;
      return {
        ...art,
        _id: art._id?.toString(),
        quantity: stock,
        isSold: stock === 0,
      };
    });

    return NextResponse.json(normalized);
  } catch (err) {
    console.error("[ADMIN API ERROR] artworks GET:", err);
    return NextResponse.json(
      { error: true, message: "Failed to fetch artworks", details: err?.message },
      { status: 500 }
    );
  }
}
