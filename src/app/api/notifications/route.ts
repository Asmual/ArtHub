import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user || !user.email) {
      return NextResponse.json({ error: true, message: "Authentication required." }, { status: 401 });
    }

    const db = await getDB();
    const userEmail = user.email.toLowerCase();
    const userRole = (user.role || "user").toLowerCase();

    const query: any = {
      $or: [
        { recipientEmail: userEmail },
        { recipientEmail: "all" },
        { recipientRole: userRole },
        { recipientRole: "all" },
      ],
    };

    const notifications = await db
      .collection("notifications")
      .find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const unreadCount = notifications.filter((n: any) => !n.read).length;

    return NextResponse.json({
      success: true,
      notifications: notifications.map((n: any) => ({
        ...n,
        _id: n._id.toString(),
      })),
      unreadCount,
    });
  } catch (error: any) {
    console.error("[INTERNAL NOTIFICATIONS API ERROR]:", error);
    return NextResponse.json({ error: true, message: error.message }, { status: 500 });
  }
}
