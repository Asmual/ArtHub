import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyJwt } from "@/lib/jwt";

export const dynamic = "force-dynamic";

const toOid = (id: any) => {
  try {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
  } catch {
    return null;
  }
};

async function getUserFromRequest(req: Request): Promise<any> {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const decoded = verifyJwt(token);
    if (decoded) return decoded;
  }

  // Check Better-Auth session cookie
  const cookieHeader = req.headers.get("cookie") || "";
  const match =
    cookieHeader.match(/better-auth\.session_token=([^;]+)/) ||
    cookieHeader.match(/__Secure-better-auth\.session_token=([^;]+)/);
  if (match) {
    const db = await getDB();
    const sessionDoc: any = await db.collection("session").findOne({ token: match[1] });
    if (sessionDoc && new Date(sessionDoc.expiresAt) > new Date()) {
      let userDoc: any = null;
      try {
        userDoc = await db.collection("user").findOne({ _id: new ObjectId(sessionDoc.userId) });
      } catch {
        userDoc = await db.collection("user").findOne({ _id: sessionDoc.userId } as any);
      }
      if (!userDoc) {
        try {
          userDoc = await db.collection("users").findOne({ _id: new ObjectId(sessionDoc.userId) });
        } catch {
          userDoc = await db.collection("users").findOne({ _id: sessionDoc.userId } as any);
        }
      }
      if (userDoc) {
        return {
          id: userDoc._id.toString(),
          email: userDoc.email,
          role: userDoc.role || "user",
          name: userDoc.name || "",
        };
      }
    }
  }

  return null;
}

async function canUserModifyReview(db: any, review: any, user: any) {
  if (!review || !user) return false;

  const userEmailLower = user.email ? user.email.toLowerCase().trim() : "";
  const userIdStr = user.id ? user.id.toString() : (user._id ? user._id.toString() : "");

  // Check admin role from token or user collection
  if (user.role === "admin") return true;
  if (userEmailLower) {
    const userDoc: any = await db.collection("user").findOne({ email: userEmailLower });
    if (userDoc && userDoc.role === "admin") return true;
  }

  // Review author (Verified Buyer)
  if (review.userEmail && review.userEmail.toLowerCase().trim() === userEmailLower) {
    return true;
  }
  if (review.userId && userIdStr && review.userId.toString() === userIdStr) {
    return true;
  }

  // Artists/sellers are strictly prohibited from modifying buyer reviews
  return false;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDB();
    const collection = db.collection("reviews");

    const oid = toOid(id);
    const query: any = oid ? { $or: [{ _id: oid }, { _id: id }] } : { _id: id };

    const review: any = await collection.findOne(query);
    if (!review) {
      return NextResponse.json({ error: true, message: "Review not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...review,
      _id: review._id.toString(),
      rating: typeof review.rating === "number" ? review.rating : 5,
    });
  } catch (err: any) {
    console.error("[REVIEWS API GET by ID]:", err);
    return NextResponse.json({ error: true, message: err?.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const user = await getUserFromRequest(req);

    if (!user || !user.email) {
      return NextResponse.json({ error: true, message: "Authentication required." }, { status: 401 });
    }

    const db = await getDB();
    const collection = db.collection("reviews");

    const oid = toOid(id);
    const query: any = oid ? { $or: [{ _id: oid }, { _id: id }] } : { _id: id };

    const existingReview: any = await collection.findOne(query);
    if (!existingReview) {
      return NextResponse.json({ error: true, message: "Review not found." }, { status: 404 });
    }

    const isAuthorized = await canUserModifyReview(db, existingReview, user);
    if (!isAuthorized) {
      return NextResponse.json(
        { error: true, message: "Forbidden: You are not authorized to edit this review." },
        { status: 403 }
      );
    }

    const updatePayload: any = {
      updatedAt: new Date(),
    };
    if (body.text !== undefined && body.text.trim() !== "") {
      updatePayload.text = body.text.trim();
    }
    if (body.rating !== undefined) {
      updatePayload.rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    }
    if (Array.isArray(body.images)) {
      updatePayload.images = body.images.filter((img: any) => typeof img === "string" && img.trim() !== "").slice(0, 3);
    }

    await collection.updateOne({ _id: existingReview._id }, { $set: updatePayload });

    return NextResponse.json({
      success: true,
      message: "Review updated successfully.",
      data: {
        ...existingReview,
        ...updatePayload,
        _id: existingReview._id.toString(),
      },
    });
  } catch (err: any) {
    console.error("[REVIEWS API PUT]:", err);
    return NextResponse.json({ error: true, message: err?.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);

    if (!user || !user.email) {
      return NextResponse.json({ error: true, message: "Authentication required." }, { status: 401 });
    }

    const db = await getDB();
    const collection = db.collection("reviews");

    const oid = toOid(id);
    const query: any = oid ? { $or: [{ _id: oid }, { _id: id }] } : { _id: id };

    const existingReview: any = await collection.findOne(query);
    if (!existingReview) {
      return NextResponse.json({ error: true, message: "Review not found." }, { status: 404 });
    }

    const isAuthorized = await canUserModifyReview(db, existingReview, user);
    if (!isAuthorized) {
      return NextResponse.json(
        { error: true, message: "Forbidden: You are not authorized to delete this review." },
        { status: 403 }
      );
    }

    await collection.deleteOne({ _id: existingReview._id });

    return NextResponse.json({ success: true, message: "Review deleted successfully." });
  } catch (err: any) {
    console.error("[REVIEWS API DELETE]:", err);
    return NextResponse.json({ error: true, message: err?.message }, { status: 500 });
  }
}
