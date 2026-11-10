import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE || "genesis_lab";

const globalCache = globalThis;

async function database() {
  if (!uri) throw new Error("MONGODB_URI is not configured.");

  if (!globalCache.genesisMongoClientPromise) {
    const client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    globalCache.genesisMongoClientPromise = client.connect();
  }

  const client = await globalCache.genesisMongoClientPromise;
  return client.db(databaseName);
}

export async function reportsCollection() {
  const collection = (await database()).collection("reports");

  if (!globalCache.genesisReportIndexesPromise) {
    globalCache.genesisReportIndexesPromise = Promise.all([
      collection.createIndex({ id: 1 }, { unique: true }),
      collection.createIndex({ reportNumber: 1 }, { unique: true }),
      collection.createIndex({ updatedAt: -1 }),
    ]);
  }

  await globalCache.genesisReportIndexesPromise;
  return collection;
}

export async function revisionsCollection() {
  const collection = (await database()).collection("report_revisions");

  if (!globalCache.genesisRevisionIndexesPromise) {
    globalCache.genesisRevisionIndexesPromise = collection.createIndex({ reportId: 1, replacedAt: -1 });
  }

  await globalCache.genesisRevisionIndexesPromise;
  return collection;
}
