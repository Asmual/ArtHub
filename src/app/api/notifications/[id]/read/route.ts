import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user?.email) {
      return NextResponse.json({ error: true, message: "Authentication required." }, { status: 401 });
    }

    const { id } = await params;
    const db = await getDB();
    const userEmail = user.email.toLowerCase();
    const userRole = (user.role || "user").toLowerCase();

    const oid = ObjectId.isValid(id) ? new ObjectId(id) : null;
    const idQuery = oid ? { $or: [{ _id: oid }, { id }] } : { id };
    const ownershipQuery = {
      $and: [
        idQuery,
        {
          $or: [
            { recipientEmail: userEmail },
            { recipientEmail: "all" },
            { recipientRole: userRole },
            { recipientRole: "all" },
          ],
        },
      ],
    };

    const result = await db.collection("notifications").updateOne(ownershipQuery as any, {
      $set: { read: true, readAt: new Date() },
    });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: true, message: "Notification not found or access denied." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Marked as read." });
  } catch (error: any) {
    return NextResponse.json({ error: true, message: error.message }, { status: 500 });
  }
}
