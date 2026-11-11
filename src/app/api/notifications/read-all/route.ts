import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    let user = await getAuthenticatedUser(req);
    let userEmail = user?.email?.toLowerCase();

    if (!userEmail) {
      const { searchParams } = new URL(req.url);
      userEmail = searchParams.get("email")?.toLowerCase();
    }

    if (!userEmail) {
      return NextResponse.json({ error: true, message: "Authentication required." }, { status: 401 });
    }

    const db = await getDB();

    await db.collection("notifications").updateMany(
      {
        $or: [{ recipientEmail: userEmail }, { recipientEmail: "all" }],
        read: { $ne: true },
      },
      {
        $set: { read: true, readAt: new Date() },
      }
    );

    return NextResponse.json({ success: true, message: "All notifications marked as read." });
  } catch (error: any) {
    return NextResponse.json({ error: true, message: error.message }, { status: 500 });
  }
}
