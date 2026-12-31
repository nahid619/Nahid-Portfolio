import { MongoClient } from "mongodb";

// One connection per server. When the first try fails it is forgotten, so the next visit tries again.
// (Before, one failed start left the whole server without a database until it was restarted.)
const store = globalThis;

function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Missing environment variable "MONGODB_URI"');
  if (!store._mongo) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 });
    store._mongo = client.connect().catch(error => {
      store._mongo = undefined;
      throw error;
    });
  }
  return store._mongo;
}

export async function getClient() {
  return connect();
}

export async function getDb() {
  return (await connect()).db("portfolio");
}
