import { NextResponse } from "next/server";
import { createHmac, randomBytes } from "node:crypto";
import { getDB } from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import { DEMO_ACCOUNTS, DemoRole } from "@/lib/demo-config";

export const dynamic = "force-dynamic";

const SERVER_DEMO_PASSWORD =
  process.env.DEMO_ACCOUNT_PASSWORD || "ArtHubDemo!2026#Sandbox";

async function ensureDemoUsersAndSeed(db: any) {
  const now = new Date();

  // 1. Ensure each demo account exists via Better Auth so credential records stay valid
  for (const key of Object.keys(DEMO_ACCOUNTS) as DemoRole[]) {
    const def = DEMO_ACCOUNTS[key];
    const existing = await db.collection("user").findOne({ email: def.email });

    if (!existing) {
      try {
        await auth.api.signUpEmail({
          body: {
            email: def.email,
            password: SERVER_DEMO_PASSWORD,
            name: def.name,
            role: def.role === "admin" ? "buyer" : def.role,
          },
        });
      } catch {
        // Ignore if already created concurrently
      }
    }

    // Force exact demo role, sandbox flag, and display profile
    await db.collection("user").updateOne(
      { email: def.email },
      {
        $set: {
          name: def.name,
          role: def.role,
          isDemo: true,
          specialty: def.specialty || undefined,
          plan: def.role === "artist" ? "pro" : "free",
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      }
    );
  }

  // 2. Seed demo artworks if sandbox is empty
  const demoArtworkCount = await db
    .collection("artworks")
    .countDocuments({ isDemo: true });

  if (demoArtworkCount === 0) {
    const artistDoc = await db
      .collection("user")
      .findOne({ email: DEMO_ACCOUNTS.artist.email });
    const artistId = artistDoc?._id?.toString() || "demo-artist-id";

    const sampleArtworks = [
      {
        title: "Obsidian Horizon",
        category: "Digital Art",
        price: 240,
        quantity: 8,
        image: "/Images/HeroImage-1.PNG",
        artistName: DEMO_ACCOUNTS.artist.name,
        artistEmail: DEMO_ACCOUNTS.artist.email,
        userEmail: DEMO_ACCOUNTS.artist.email,
        artistId,
        userId: artistId,
        description:
          "Demo sandbox artwork exploring bold orange accents against deep obsidian shadows.",
        isSold: false,
        status: "available",
        isDemo: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        title: "Amber Brushstrokes Study",
        category: "Painting",
        price: 185,
        quantity: 5,
        image: "/Images/HeroImage-2.PNG",
        artistName: DEMO_ACCOUNTS.artist.name,
        artistEmail: DEMO_ACCOUNTS.artist.email,
        userEmail: DEMO_ACCOUNTS.artist.email,
        artistId,
        userId: artistId,
        description:
          "Demo canvas piece showcasing expressive texture and warm gallery lighting.",
        isSold: false,
        status: "available",
        isDemo: true,
        createdAt: new Date(now.getTime() - 86400000),
        updatedAt: new Date(now.getTime() - 86400000),
      },
      {
        title: "Solar Drift Composition",
        category: "Sculpture",
        price: 320,
        quantity: 3,
        image: "/Images/HeroImage-3.PNG",
        artistName: DEMO_ACCOUNTS.artist.name,
        artistEmail: DEMO_ACCOUNTS.artist.email,
        userEmail: DEMO_ACCOUNTS.artist.email,
        artistId,
        userId: artistId,
        description:
          "Demo contemporary sculpture edition created for sandbox previewing.",
        isSold: false,
        status: "available",
        isDemo: true,
        createdAt: new Date(now.getTime() - 172800000),
        updatedAt: new Date(now.getTime() - 172800000),
      },
    ];

    const insertResult = await db.collection("artworks").insertMany(sampleArtworks);
    const firstArtId = Object.values(insertResult.insertedIds)[0]?.toString();

    // 3. Seed demo orders linking Demo Buyer -> Demo Artist
    const demoOrderCount = await db
      .collection("orders")
      .countDocuments({ isDemo: true });

    if (demoOrderCount === 0) {
      await db.collection("orders").insertMany([
        {
          artworkId: firstArtId,
          artworkTitle: "Obsidian Horizon",
          artworkImage: "/Images/HeroImage-1.PNG",
          artistEmail: DEMO_ACCOUNTS.artist.email,
          artistName: DEMO_ACCOUNTS.artist.name,
          buyerEmail: DEMO_ACCOUNTS.buyer.email,
          buyerName: DEMO_ACCOUNTS.buyer.name,
          customerEmail: DEMO_ACCOUNTS.buyer.email,
          customerName: DEMO_ACCOUNTS.buyer.name,
          amount: 240,
          quantity: 1,
          status: "completed",
          paymentStatus: "paid",
          isDemo: true,
          date: now,
          createdAt: now,
        },
        {
          artworkTitle: "Amber Brushstrokes Study",
          artworkImage: "/Images/HeroImage-2.PNG",
          artistEmail: DEMO_ACCOUNTS.artist.email,
          artistName: DEMO_ACCOUNTS.artist.name,
          buyerEmail: DEMO_ACCOUNTS.buyer.email,
          buyerName: DEMO_ACCOUNTS.buyer.name,
          customerEmail: DEMO_ACCOUNTS.buyer.email,
          customerName: DEMO_ACCOUNTS.buyer.name,
          amount: 185,
          quantity: 1,
          status: "completed",
          paymentStatus: "paid",
          isDemo: true,
          date: new Date(now.getTime() - 86400000),
          createdAt: new Date(now.getTime() - 86400000),
        },
      ]);
    }
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawRole = String(body?.role || "").toLowerCase();

    if (rawRole !== "admin" && rawRole !== "artist" && rawRole !== "buyer") {
      return NextResponse.json(
        { error: true, message: "Invalid demo role requested." },
        { status: 400 }
      );
    }

    const demoDef = DEMO_ACCOUNTS[rawRole as DemoRole];
    const db = await getDB();

    await ensureDemoUsersAndSeed(db);

    const userDoc = await db.collection("user").findOne({ email: demoDef.email });
    if (!userDoc) {
      return NextResponse.json(
        { error: true, message: "Could not initialize demo account." },
        { status: 500 }
      );
    }

    // Try Better Auth native sign-in first so cookie signature is 100% canonical
    try {
      const signInRes = await auth.api.signInEmail({
        body: {
          email: demoDef.email,
          password: SERVER_DEMO_PASSWORD,
        },
        asResponse: true,
      });

      const setCookieHeader = signInRes.headers.get("set-cookie");
      if (signInRes.ok && setCookieHeader) {
        const response = NextResponse.json({
          success: true,
          role: demoDef.role,
          email: demoDef.email,
          name: demoDef.name,
          redirectUrl: demoDef.dashboardPath,
          isDemo: true,
        });
        response.headers.set("set-cookie", setCookieHeader);
        return response;
      }
    } catch {
      // Fallback below creates a properly signed Better Auth session document directly
    }

    const token = randomBytes(32).toString("base64url");
    const secret = process.env.BETTER_AUTH_SECRET || "";
    const signature = secret
      ? createHmac("sha256", secret).update(token).digest("base64")
      : "";
    const cookieValue = signature ? `${token}.${signature}` : token;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db.collection("session").insertOne({
      token,
      userId: userDoc._id,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
      ipAddress: "127.0.0.1",
      userAgent: req.headers.get("user-agent") || "ArtHub Demo Sandbox",
    });

    const response = NextResponse.json({
      success: true,
      role: demoDef.role,
      email: demoDef.email,
      name: demoDef.name,
      redirectUrl: demoDef.dashboardPath,
      isDemo: true,
    });

    response.cookies.set("better-auth.session_token", cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (err: any) {
    console.error("[DEMO LOGIN ERROR]:", err);
    return NextResponse.json(
      { error: true, message: err?.message || "Demo sign-in failed." },
      { status: 500 }
    );
  }
}
