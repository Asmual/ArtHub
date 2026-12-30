import { NextResponse } from "next/server";
import { getDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/api-guard";
import { getScopeFilter, isDemoUser } from "@/lib/demo-config";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const db = await getDB();
    const authUser = await getAuthenticatedUser(req);
    const filter: any = { ...getScopeFilter(authUser) };

    if (email) {
      filter.$or = [
        { artistEmail: email },
        { userEmail: email },
        { email },
      ];
    } else {
      filter.isDraft = { $ne: true };
    }

    if (category && category !== "all") {
      filter.category = { $regex: category, $options: "i" };
    }

    const totalArtworks = await db.collection("artworks").countDocuments(filter);
    const artworks = await db
      .collection("artworks")
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const normalized = artworks.map((art: any) => {
      const isSold = Boolean(
        art.isSold === true ||
        art.status === "sold" ||
        art.status === "out_of_stock" ||
        (typeof art.quantity === "number" && art.quantity <= 0)
      );
      const stock = typeof art.quantity === "number" ? art.quantity : (isSold ? 0 : 1);
      return {
        ...art,
        _id: art._id?.toString(),
        quantity: stock,
        isSold,
        status: isSold ? "sold" : (art.status || "available"),
      };
    });

    return NextResponse.json({
      success: true,
      artworks: normalized,
      totalArtworks,
      totalPages: Math.ceil(totalArtworks / limit),
      currentPage: page,
    });
  } catch (err: any) {
    console.error("[ARTWORKS API ERROR] GET:", err);
    return NextResponse.json(
      { error: true, message: "Failed to fetch artworks", details: err?.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const db = await getDB();

    const authUser = await getAuthenticatedUser(req);
    const artistEmail = (authUser?.email || body.artistEmail || body.userEmail || body.email || "").trim().toLowerCase();

    if (!artistEmail) {
      return NextResponse.json(
        { error: true, message: "Authentication required to publish artwork." },
        { status: 401 }
      );
    }

    // Role check: Only Artists and Admins can publish artworks
    const userDoc: any = (await db.collection("user").findOne({ email: artistEmail })) ||
                         (await db.collection("users").findOne({ email: artistEmail }));

    const role = (authUser?.role || userDoc?.role || "user").toLowerCase();
    if (role !== "artist" && role !== "admin") {
      return NextResponse.json(
        {
          error: true,
          requiresArtistUpgrade: true,
          message: "Only artists are permitted to publish artworks. Please upgrade your profile to an Artist account.",
        },
        { status: 403 }
      );
    }

    const plan = userDoc?.plan || userDoc?.subscription?.plan || "free";
    const PLAN_LIMITS: Record<string, number> = { free: 5, basic: 20, pro: 60, ultimate: Infinity };
    const limit = PLAN_LIMITS[plan] ?? 5;

    if (limit !== Infinity) {
      const currentCount = await db.collection("artworks").countDocuments({
        $or: [
          { artistEmail },
          { userEmail: artistEmail },
          { email: artistEmail },
        ],
      });

      if (currentCount >= limit) {
        return NextResponse.json(
          {
            error: true,
            code: "PLAN_LIMIT_REACHED",
            message: `You have reached the maximum artwork limit (${limit}) for the ${plan.toUpperCase()} plan. Please upgrade to a higher tier to add more artworks.`,
            currentCount,
            limit,
            plan,
          },
          { status: 403 }
        );
      }
    }

    const qty = typeof body.quantity === "number" ? body.quantity : 1;
    const isSold = qty === 0;
    const demoFlag = isDemoUser(authUser);
    const doc = {
      ...body,
      quantity: qty,
      isSold,
      status: isSold ? "sold" : "available",
      isDemo: demoFlag,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("artworks").insertOne(doc);
    return NextResponse.json({
      success: true,
      message: "Artwork listed successfully",
      artwork: { ...doc, _id: result.insertedId.toString() },
    });
  } catch (err) {
    console.error("[ARTWORKS API ERROR] POST:", err);
    return NextResponse.json(
      { error: true, message: "Failed to create artwork", details: err?.message },
      { status: 500 }
    );
  }
}

