import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDB();

    const oid = ObjectId.isValid(id) ? new ObjectId(id) : null;
    const query = oid ? { $or: [{ _id: oid }, { id }] } : { id };

    await db.collection("notifications").updateOne(query as any, {
      $set: { read: true, readAt: new Date() },
    });

    return NextResponse.json({ success: true, message: "Marked as read." });
  } catch (error: any) {
    return NextResponse.json({ error: true, message: error.message }, { status: 500 });
  }
}
