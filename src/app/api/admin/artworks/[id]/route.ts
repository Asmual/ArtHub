import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function DELETE() {
  return NextResponse.json(
    {
      error: true,
      message: "Artwork protection policy: Administrators cannot delete artist artworks. Artworks remain the exclusive intellectual property and control of the creator artist.",
    },
    { status: 403 }
  );
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return authCheck.response;
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const db = await getDB();

    let query: any = { id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
    }

    const updateDoc: any = { updatedAt: new Date() };
    if (typeof body.isVerified === "boolean") {
      updateDoc.isVerified = body.isVerified;
    }
    if (typeof body.isDraft === "boolean") {
      updateDoc.isDraft = body.isDraft;
    }

    const result = await db.collection("artworks").findOneAndUpdate(
      query,
      { $set: updateDoc },
      { returnDocument: "after" }
    );

    const updated: any = result && (result as any).value ? (result as any).value : result;
    return NextResponse.json({
      success: true,
      data: updated ? { ...updated, _id: updated._id?.toString() } : null,
    });
  } catch (err) {
    console.error("[ADMIN API ERROR] artworks PATCH:", err);
    return NextResponse.json(
      { error: true, message: "Failed to update artwork", details: err?.message },
      { status: 500 }
    );
  }
}
