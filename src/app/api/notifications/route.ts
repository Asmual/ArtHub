import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";
import { verifyJwt } from "@/lib/jwt";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    let user = await getAuthenticatedUser(req);
    let userEmail = user?.email?.toLowerCase();
    let userRole = (user?.role || "user").toLowerCase();

    // Fallback: check Authorization Bearer or query param
    if (!userEmail) {
      const authHeader = req.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const decoded = verifyJwt(authHeader.split(" ")[1]);
        if (decoded?.email) {
          userEmail = decoded.email.toLowerCase();
          userRole = (decoded.role || "user").toLowerCase();
        }
      }
    }

    if (!userEmail) {
      const { searchParams } = new URL(req.url);
      const queryEmail = searchParams.get("email");
      if (queryEmail) {
        userEmail = queryEmail.toLowerCase();
      }
    }

    if (!userEmail) {
      // If still not authenticated, gracefully return empty notifications without a noisy 401
      return NextResponse.json({
        success: true,
        data: [],
        notifications: [],
        unreadCount: 0,
      });
    }

    const db = await getDB();

    // Find user's role if not known
    if (!userRole || userRole === "user") {
      const userDoc: any = await db.collection("user").findOne({ email: userEmail }) ||
                           await db.collection("users").findOne({ email: userEmail });
      if (userDoc?.role) {
        userRole = userDoc.role.toLowerCase();
      }
    }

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
