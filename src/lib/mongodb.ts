import { MongoClient, Db } from "mongodb";

interface GlobalMongo {
  client?: MongoClient;
  clientPromise?: Promise<MongoClient>;
  db?: Db;
}

const globalForMongo = globalThis as unknown as {
  _arthubMongo?: GlobalMongo;
};

if (!globalForMongo._arthubMongo) {
  globalForMongo._arthubMongo = {};
}

const cache = globalForMongo._arthubMongo;

function isClientClosed(client?: MongoClient): boolean {
  if (!client) return true;
  const topology = (client as unknown as { topology?: { isClosed?: () => boolean } }).topology;
  if (topology && typeof topology.isClosed === "function" && topology.isClosed()) {
    return true;
  }
  return false;
}

async function createConnection(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please add your MONGODB_URI to environment variables.");
  }

  const client = new MongoClient(uri, {
    family: 4, // Forces IPv4 to bypass local DNS or connection timeout issues
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  await client.connect();
  return client;
}

export async function getDB(): Promise<Db> {
  if (isClientClosed(cache.client)) {
    cache.client = undefined;
    cache.db = undefined;
    cache.clientPromise = undefined;
  }

  if (!cache.clientPromise) {
    cache.clientPromise = createConnection()
      .then((connectedClient) => {
        cache.client = connectedClient;
        cache.db = connectedClient.db("artHub");
        return connectedClient;
      })
      .catch((err) => {
        cache.client = undefined;
        cache.db = undefined;
        cache.clientPromise = undefined;
        throw err;
      });
  }

  const client = await cache.clientPromise;

  if (isClientClosed(client)) {
    cache.client = undefined;
    cache.db = undefined;
    cache.clientPromise = undefined;
    const freshClient = await createConnection();
    cache.client = freshClient;
    cache.db = freshClient.db("artHub");
    return cache.db;
  }

  if (!cache.db) {
    cache.db = client.db("artHub");
  }

  return cache.db;
}

export default getDB;
