import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return authCheck.response;
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { isBlocked, role, status } = body;

    const db = await getDB();
    let query: any = { id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { id }] };
    }

    const updateDoc: any = { updatedAt: new Date() };
    if (typeof isBlocked === "boolean") {
      updateDoc.isBlocked = isBlocked;
      updateDoc.status = isBlocked ? "blocked" : "active";
    }
    if (status) {
      updateDoc.status = status;
    }
    if (role) {
      const allowedRoles = ["user", "artist", "admin"];
      if (!allowedRoles.includes(role)) {
        return NextResponse.json({ error: true, message: "Invalid role assigned." }, { status: 400 });
      }
      updateDoc.role = role;
    }

    const result = await db.collection("user").findOneAndUpdate(
      query,
      { $set: updateDoc },
      { returnDocument: "after" }
    );

    const updatedUser: any = result && (result as any).value ? (result as any).value : result;
    if (!updatedUser) {
      return NextResponse.json({ error: true, message: "User not found." }, { status: 404 });
    }

    // Automatically dispatch notification to user for status change
    if (updatedUser?.email && typeof isBlocked === "boolean") {
      const notifTitle = isBlocked ? "Account Status: Access Suspended" : "Account Status: Access Restored";
      const notifMsg = isBlocked
        ? "Your ArtHub account privileges have been suspended by Platform Administration. Please contact administration for appeal or clarification."
        : "Your ArtHub account privileges have been successfully restored by Platform Administration.";

      await db.collection("notifications").insertOne({
        recipientEmail: updatedUser.email.toLowerCase(),
        recipientRole: updatedUser.role || "user",
        sender: "admin",
        title: notifTitle,
        message: notifMsg,
        type: "account_status",
        severity: isBlocked ? "error" : "success",
        read: false,
        createdAt: new Date(),
      }).catch((e: any) => console.warn("Failed to insert notification:", e.message));
    }

    if (updatedUser?.email && role) {
      await db.collection("notifications").insertOne({
        recipientEmail: updatedUser.email.toLowerCase(),
        recipientRole: role,
        sender: "admin",
        title: "Account Role Updated",
        message: `Your ArtHub account role has been updated to "${role.toUpperCase()}" by Platform Administration.`,
        type: "account_status",
        severity: "info",
        read: false,
        createdAt: new Date(),
      }).catch((e: any) => console.warn("Failed to insert role notification:", e.message));
    }

    return NextResponse.json({
      success: true,
      message: "User updated successfully.",
      user: { ...updatedUser, _id: updatedUser._id?.toString() },
    });
  } catch (err: any) {
    console.error("[ADMIN API ERROR] users PATCH:", err);
    return NextResponse.json(
      { error: true, message: "Failed to update user", details: err?.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return authCheck.response;
    }

    const { id } = await params;
    const db = await getDB();

    let query: any = { id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { id }] };
    }

    const targetUser: any = await db.collection("user").findOne(query);
    if (!targetUser) {
      return NextResponse.json({ error: true, message: "User not found." }, { status: 404 });
    }

    if (
      targetUser.email &&
      authCheck.user.email &&
      targetUser.email.toLowerCase() === authCheck.user.email.toLowerCase()
    ) {
      return NextResponse.json(
        { error: true, message: "Administrators cannot delete their own active account." },
        { status: 400 }
      );
    }

    if (targetUser.email) {
      await db.collection("notifications").insertOne({
        recipientEmail: targetUser.email.toLowerCase(),
        recipientRole: targetUser.role || "user",
        sender: "admin",
        senderEmail: authCheck.user.email,
        title: "Account Removed by Administration",
        message: "Your ArtHub account has been permanently removed by Platform Administration. If you believe this was an error, please contact support.",
        type: "account_status",
        severity: "error",
        read: false,
        createdAt: new Date(),
      }).catch((e: any) => console.warn("Failed to log deletion notification:", e.message));
    }

    const result = await db.collection("user").deleteOne({ _id: targetUser._id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: true, message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "User deleted successfully." });
  } catch (err: any) {
    console.error("[ADMIN API ERROR] users DELETE:", err);
    return NextResponse.json(
      { error: true, message: "Failed to delete user", details: err?.message },
      { status: 500 }
    );
  }
}
