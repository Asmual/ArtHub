import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user?.email) {
      return NextResponse.json(
        { success: false, data: [], notifications: [], unreadCount: 0, message: "Authentication required." },
        { status: 401 }
      );
    }

    const userEmail = user.email.toLowerCase();
    const userRole = (user.role || "user").toLowerCase();
    const roleMatches =
      userRole === "user" || userRole === "buyer"
        ? ["user", "buyer", "all"]
        : [userRole, "all"];
    const db = await getDB();

    const query: any = {
      $or: [
        { recipientEmail: userEmail },
        { recipientEmail: "all" },
        { recipientRole: { $in: roleMatches } },
      ],
    };

    const notifications = await db
      .collection("notifications")
      .find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const normalized = notifications.map((n: any) => ({
      ...n,
      _id: n._id.toString(),
    }));

    const unreadCount = normalized.filter((n: any) => !n.read).length;

    return NextResponse.json({
      success: true,
      data: normalized,
      notifications: normalized,
      unreadCount,
    });
  } catch (error: any) {
    console.error("[INTERNAL NOTIFICATIONS API ERROR]:", error);
    return NextResponse.json({ success: false, data: [], notifications: [], unreadCount: 0, message: error.message }, { status: 500 });
  }
}
