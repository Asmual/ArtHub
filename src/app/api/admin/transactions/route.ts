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
    const orders = await db
      .collection("orders")
      .find(scope)
      .sort({ date: -1, createdAt: -1 })
      .toArray();

    const serialized = orders.map((ord) => ({
      ...ord,
      _id: ord._id?.toString(),
    }));

    return NextResponse.json(serialized);
  } catch (err) {
    console.error("[ADMIN API ERROR] transactions GET:", err);
    return NextResponse.json(
      { error: true, message: "Failed to fetch transactions", details: err?.message },
      { status: 500 }
    );
  }
}
