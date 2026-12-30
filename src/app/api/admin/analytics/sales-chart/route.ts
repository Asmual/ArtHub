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
    const salesChart = await db
      .collection("orders")
      .aggregate([
        { $match: scope },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: { $ifNull: ["$date", "$createdAt", new Date()] },
              },
            },
            revenue: { $sum: "$amount" },
            sales: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ])
      .toArray();

    return NextResponse.json(salesChart);
  } catch (err) {
    console.error("[ADMIN API ERROR] sales-chart GET:", err);
    return NextResponse.json([], { status: 200 });
  }
}
