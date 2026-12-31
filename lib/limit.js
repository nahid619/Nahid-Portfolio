import "server-only";
import { createHash } from "node:crypto";
import { getDb } from "./mongodb";

let ready;

/** Counts tries in the database, because every request on Vercel can meet another server. */
export async function tooMany(key, most, minutes) {
  const box = (await getDb()).collection("limits");
  ready ??= box.createIndex({ until: 1 }, { expireAfterSeconds: 0 }).catch(() => (ready = undefined));
  await ready;
  const now = new Date();
  await box.deleteOne({ _id: key, until: { $lte: now } });
  const row = await box.findOneAndUpdate({ _id: key }, { $inc: { n: 1 }, $setOnInsert: { until: new Date(now.getTime() + minutes * 60_000) } }, { upsert: true, returnDocument: "after" });
  return row.n > most;
}

export async function forget(key) {
  await (await getDb()).collection("limits").deleteOne({ _id: key });
}

/** Not the address itself, only a mark made from it. */
export function visitor(headers) {
  const address = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHash("sha256").update(address + (process.env.NEXTAUTH_SECRET ?? "")).digest("hex").slice(0, 24);
}
