// A backup is one JSON file with all entries. Pictures and the CV are not inside, only their addresses.
// Besides the files you download, the database keeps the state of the last 7 days with a change.

import "server-only";
import { BSON } from "mongodb";
import { getClient, getDb } from "./mongodb";
import { COLLECTIONS, PROFILE, clean } from "./fields";
import { Refuse } from "./auth";
import { refreshSite } from "./refresh";

const KEEP = 7;
const FIELDS = { profile: PROFILE, ...Object.fromEntries(Object.values(COLLECTIONS).map(c => [c.db, c.fields])) };

async function collect(db, names) {
  const data = {};
  for (const name of names) data[name] = await db.collection(name).find({}).toArray();
  return data;
}

export async function make() {
  const data = await collect(await getDb(), [...Object.keys(FIELDS), "messages"]);
  return { app: "nahid-portfolio", version: 1, at: new Date().toISOString(), data: BSON.EJSON.serialize(data) };
}

/** Before the first change of a day, the state from before is kept. */
export async function saveDay(db, name = new Date().toISOString().slice(0, 10)) {
  const box = db.collection("snapshots");
  if (await box.findOne({ _id: name }, { projection: { _id: 1 } })) return;
  await box.insertOne({ _id: name, at: new Date(), data: await collect(db, Object.keys(FIELDS)) }).catch(error => {
    if (error?.code !== 11000) throw error; // two changes at the same moment: one copy is enough
  });
  const old = await box.find({}, { projection: { _id: 1 } }).sort({ at: -1 }).skip(KEEP).toArray();
  if (old.length) await box.deleteMany({ _id: { $in: old.map(o => o._id) } });
}

export async function days() {
  const rows = await (await getDb()).collection("snapshots").find({}).sort({ at: -1 }).toArray();
  return rows.map(r => ({ id: r._id, at: r.at, entries: Object.entries(r.data).filter(([n]) => n !== "profile").reduce((n, [, list]) => n + list.length, 0) }));
}

/** Replaces the entries of the site. All or nothing. Messages and the trash are never touched. */
async function put(data) {
  const client = await getClient(), db = await getDb();
  const names = Object.keys(FIELDS).filter(name => Array.isArray(data?.[name]));
  if (!names.length || !names.some(name => data[name].length)) throw new Refuse("There are no entries in this backup.");
  await saveDay(db, `before-restore-${new Date().toISOString().slice(0, 19)}`);
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      for (const name of names) {
        const rows = data[name].filter(row => row && typeof row === "object").map(row => ({ ...row, ...clean(row, FIELDS[name], { partial: true }) }));
        await db.collection(name).deleteMany({}, { session });
        if (rows.length) await db.collection(name).insertMany(rows, { session });
      }
    });
  } finally {
    await session.endSession();
  }
  refreshSite();
  return { entries: names.reduce((n, name) => n + data[name].length, 0) };
}

export async function restoreFile(body) {
  if (body?.app !== "nahid-portfolio" || !body.data) throw new Refuse("This is not a backup of this site.");
  let data;
  try {
    data = BSON.EJSON.deserialize(body.data);
  } catch {
    throw new Refuse("This backup file is damaged.");
  }
  return put(data);
}

export async function restoreDay(id) {
  const row = await (await getDb()).collection("snapshots").findOne({ _id: String(id) });
  if (!row) throw new Refuse("This day is not kept any more.", 404);
  return put(row.data);
}
