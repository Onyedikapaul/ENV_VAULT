import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "env_vault";

if (!uri) {
  throw new Error("Missing MONGODB_URI in .env.local");
}

// Reuse the connection across hot reloads / serverless invocations
let cached = (global as any)._mongoClientPromise as Promise<MongoClient> | undefined;

async function getClient(): Promise<MongoClient> {
  if (!cached) {
    const client = new MongoClient(uri as string);
    cached = client.connect();
    (global as any)._mongoClientPromise = cached;
  }
  return cached;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(dbName);
}
