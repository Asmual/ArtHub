import { getDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import ArtworkDetailsClient from "@/components/artwork/ArtworkDetailsClient";

function toPlainObject<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export default async function ArtworkDetailsPage({ params }) {
  const { id } = await params;
 
  if (!id || !ObjectId.isValid(id)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--bg)] flex items-center justify-center text-slate-700 dark:text-white">
        <p className="text-lg font-semibold">Invalid Artwork Identifier!</p>
      </div>
    );
  }

  let artwork: any = null;
  let relatedArtworks: any[] = [];

  try {
    const db = await getDB();
   
    const data = await db.collection("artworks").findOne(
      { _id: new ObjectId(id) },
      {
        projection: {
          title: 1,
          description: 1,
          image: 1,
          price: 1,
          category: 1,
          isSold: 1,
          quantity: 1,
          status: 1,
          buyerId: 1,
          buyerEmail: 1,
          artistEmail: 1,
          userEmail: 1,
          userId: 1,
          artistId: 1,
          artist: 1,
          artistName: 1,
          specialty: 1,
          createdAt: 1,
        }
      }
    );

    if (data) {
      const rawArtistId = data.userId || data.artistId || data.artist;
      let artistData = null;

      if (rawArtistId) {
        try {
          const artistObjId = typeof rawArtistId === "string" && ObjectId.isValid(rawArtistId)
            ? new ObjectId(rawArtistId)
            : rawArtistId;
         
          const userDoc = await db.collection("user").findOne(
            { _id: artistObjId },
            { projection: { name: 1, email: 1, role: 1, specialty: 1 } }
          );
         
          if (userDoc) {
            artistData = {
              ...userDoc,
              _id: userDoc._id.toString()
            };
          }
        } catch (artistFetchError) {
          console.error(`[DATABASE] Relational integrity failure matching artist blueprint context: ${artistFetchError.message}`);
        }
      }

      const isSold = Boolean(
        data.isSold === true ||
        data.status === "sold" ||
        data.status === "out_of_stock" ||
        (typeof data.quantity === "number" && data.quantity <= 0)
      );
      const stock = typeof data.quantity === "number" ? data.quantity : (isSold ? 0 : 1);

      // Serialize MongoDB ObjectIds to strings before passing to client component
      artwork = {
        ...data,
        _id: data._id.toString(),
        quantity: stock,
        isSold,
        status: isSold ? "sold" : (data.status || "available"),
        userId: data.userId ? data.userId.toString() : null,
        artistId: data.artistId ? data.artistId.toString() : null,
        buyerId: data.buyerId ? data.buyerId.toString() : null,
        buyerEmail: data.buyerEmail || null,
        artistEmail: data.artistEmail || data.userEmail || artistData?.email || null,
        userEmail: data.userEmail || null,
        createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : new Date().toISOString(),
        artist: artistData,
        resolvedArtistId: artistData?._id || (typeof rawArtistId === "string" ? rawArtistId : rawArtistId?.toString()) || null
      };
    }

    relatedArtworks = [];
    if (artwork) {
      try {
        const query: any = { _id: { $ne: new ObjectId(id) } };
        if (artwork.category) {
          query.category = artwork.category;
        }
        const relatedDocs = await db
          .collection("artworks")
          .find(query)
          .limit(4)
          .toArray();

        relatedArtworks = relatedDocs.map((doc: any) => {
          const isSoldDoc = Boolean(
            doc.isSold === true ||
            doc.status === "sold" ||
            doc.status === "out_of_stock" ||
            (typeof doc.quantity === "number" && doc.quantity <= 0)
          );
          return toPlainObject({
            ...doc,
            _id: doc._id.toString(),
            userId: doc.userId ? doc.userId.toString() : null,
            artistId: doc.artistId ? doc.artistId.toString() : null,
            buyerId: doc.buyerId ? doc.buyerId.toString() : null,
            isSold: isSoldDoc,
            status: isSoldDoc ? "sold" : (doc.status || "available"),
            quantity: typeof doc.quantity === "number" ? doc.quantity : (isSoldDoc ? 0 : 1),
            soldAt: doc.soldAt ? new Date(doc.soldAt).toISOString() : null,
            createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
            updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
          });
        });
      } catch (relatedErr) {
        console.warn("[DATABASE] Could not load related artworks:", relatedErr);
      }
    }
  } catch (primaryFetchError: any) {
    console.error(`[DATABASE] Core runtime operational failure executing findOne on artwork schema collection: ${primaryFetchError?.message}`);
  }

  if (!artwork) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--bg-deep)] flex items-center justify-center text-slate-700 dark:text-white">
        <p className="text-lg font-semibold">Artwork Not Found!</p>
      </div>
    );
  }

  return (
    <ArtworkDetailsClient
      artwork={toPlainObject(artwork)}
      relatedArtworks={toPlainObject(relatedArtworks)}
    />
  );
}