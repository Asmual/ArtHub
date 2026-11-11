import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return authCheck.response;
    }

    const body = await req.json().catch(() => ({}));
    const { recipientEmail, recipientRole, title, message, severity = "info", type = "admin_notice" } = body;

    if (!title?.trim() || !message?.trim()) {
      return NextResponse.json({ error: true, message: "Title and message are required." }, { status: 400 });
    }

    const db = await getDB();
    const doc = {
      recipientEmail: (recipientEmail || "all").toLowerCase().trim(),
      recipientRole: recipientRole || "all",
      sender: "admin",
      senderEmail: authCheck.user.email,
      title: title.trim(),
      message: message.trim(),
      type: type || "admin_notice",
      severity: severity || "info", // "info" | "warning" | "error" | "success"
      read: false,
      createdAt: new Date(),
    };

    const result = await db.collection("notifications").insertOne(doc);

    return NextResponse.json({
      success: true,
      message: "Notification successfully dispatched to recipient.",
      notificationId: result.insertedId.toString(),
      data: doc,
    });
  } catch (error: any) {
    console.error("[ADMIN NOTIFICATIONS POST ERROR]:", error);
    return NextResponse.json({ error: true, message: error.message }, { status: 500 });
  }
}
