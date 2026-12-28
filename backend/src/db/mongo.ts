import { MongoClient, type Db } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectMongo(): Promise<Db | null> {
  if (db) return db;

  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) {
    return null;
  }

  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
    await client.connect();
    db = client.db();
    console.log(`[sahyatra-backend] Connected to MongoDB: ${db.databaseName}`);
    return db;
  } catch (err) {
    console.warn(
      '[sahyatra-backend] MongoDB unavailable, using in-memory store:',
      err instanceof Error ? err.message : String(err),
    );
    client = null;
    db = null;
    return null;
  }
}

export function getMongoDb(): Db | null {
  return db;
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
