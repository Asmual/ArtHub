import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { signJwt } from "@/lib/jwt";
import { ObjectId } from "mongodb";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: true, message: "Email is required to generate token." },
        { status: 400 }
      );
    }

    // Validate that requester has an active Better-Auth session matching this email
    const cookieHeader = req.headers.get("cookie") || "";
    const match =
      cookieHeader.match(/better-auth\.session_token=([^;]+)/) ||
      cookieHeader.match(/__Secure-better-auth\.session_token=([^;]+)/);
    const sessionToken = match ? match[1] : null;

    const db = await getDB();

    if (!sessionToken) {
      return NextResponse.json(
        { error: true, message: "Unauthorized: Active authentication session required." },
        { status: 401 }
      );
    }

    const sessionDoc: any = await db.collection("session").findOne({ token: sessionToken });
    if (!sessionDoc || (sessionDoc.expiresAt && new Date(sessionDoc.expiresAt) <= new Date())) {
      return NextResponse.json(
        { error: true, message: "Unauthorized: Session is invalid or expired." },
        { status: 401 }
      );
    }

    let user: any = null;
    try {
      user = await db.collection("user").findOne({ _id: new ObjectId(sessionDoc.userId) });
    } catch {
      user = await db.collection("user").findOne({ _id: sessionDoc.userId } as any);
    }
    if (!user) {
      try {
        user = await db.collection("users").findOne({ _id: new ObjectId(sessionDoc.userId) });
      } catch {
        user = await db.collection("users").findOne({ _id: sessionDoc.userId } as any);
      }
    }

    if (!user || user.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { error: true, message: "Unauthorized: Session identity does not match requested email." },
        { status: 403 }
      );
    }

    const role = user.role || "user";
    const token = signJwt({
      id: user._id?.toString() || user.id,
      email: user.email,
      role: role,
    });

    return NextResponse.json({
      success: true,
      token,
      role,
    });
  } catch (err) {
    console.error("[INTERNAL API ERROR] generate-token route:", err);
    return NextResponse.json(
      { error: true, message: "Internal token generation failed.", details: err?.message },
      { status: 500 }
    );
  }
}
