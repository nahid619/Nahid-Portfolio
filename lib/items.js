// Everything the Admin panel does with the entries: list, add, change, sort, delete, bring back.
// Deleted entries and replaced files stay in the collection "trash" for 30 days, then they are really gone.

import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { COLLECTIONS, PROFILE, PROFILE_FILES, clean } from "./fields";
import { Refuse } from "./auth";
import { destroy, fileId } from "./files";
import { refreshSite } from "./refresh";
import { saveDay } from "./backup";

export const DAYS = 30;
const LABELS = { experiences: "Experience", projects: "Project", skills: "Skill", certifications: "Certification", qualifications: "Education", "social-links": "Link", categories: "Tab", messages: "Message" };

function rule(name) {
  const found = Object.hasOwn(COLLECTIONS, name) && COLLECTIONS[name];
  if (!found) throw new Refuse("Not found.", 404);
  return found;
}

export function key(id) {
  if (typeof id !== "string" || !/^[0-9a-f]{24}$/i.test(id)) throw new Refuse("This entry does not exist.", 404);
  return new ObjectId(id);
}

const show = (row, fields) => ({ id: String(row._id), ...clean(row, fields) });

export async function list(name) {
  const { db: collection, sort, fields } = rule(name);
  return (await (await getDb()).collection(collection).find({}).sort(sort).toArray()).map(row => show(row, fields));
}

function check(name, doc, { required, fields }) {
  for (const field of required) if (field in doc && !doc[field]) throw new Refuse(`Fill in "${field}" first.`);
  if (name === "categories" && "section" in doc && !["skills", "projects"].includes(doc.section)) throw new Refuse("A tab belongs to skills or projects.");
  return Object.keys(fields).length;
}

/** The id must belong to the address. When somebody pastes another address, the old id would delete the wrong file. */
function pair(files, next, old = {}) {
  for (const [address, id] of files) {
    if (!(address in next)) continue;
    if (next[address] !== old[address] && (!next[id] || next[id] === old[id])) next[id] = fileId(next[address]);
  }
}

function replaced(files, next, old) {
  return files.filter(([address]) => address in next && old[address] && next[address] !== old[address]).map(([address, id]) => fileId(old[address], old[id])).filter(Boolean);
}

async function throwAway(db, files, title) {
  if (files.length) await db.collection("trash").insertOne({ kind: "file", title, files, at: new Date() });
}

export async function add(name, body) {
  const r = rule(name), db = await getDb();
  const doc = clean(body, r.fields);
  if (name === "categories" && !doc.value && !/^all\b/i.test(doc.name)) doc.value = clean({ value: doc.name }, { value: r.fields.value }).value;
  check(name, doc, r);
  if (name === "categories") await freeSlug(db, doc);
  await saveDay(db);
  pair(r.files, doc);
  if (!doc.order) {
    const last = await db.collection(r.db).find(doc.section ? { section: doc.section } : doc.category ? { category: doc.category } : {}).sort({ order: -1 }).limit(1).next();
    doc.order = (Number(last?.order) || 0) + 1;
  }
  const { insertedId } = await db.collection(r.db).insertOne({ ...doc, createdAt: new Date() });
  refreshSite();
  return { id: String(insertedId) };
}

async function freeSlug(db, doc, except) {
  const twin = await db.collection("categories").findOne({ section: doc.section, value: doc.value, ...(except && { _id: { $ne: except } }) });
  if (twin) throw new Refuse(doc.value ? `There is already a tab with the slug "${doc.value}".` : "There is already a tab for all entries.");
}

export async function change(name, id, body) {
  const r = rule(name), db = await getDb(), _id = key(id);
  const old = await db.collection(r.db).findOne({ _id });
  if (!old) throw new Refuse("This entry does not exist any more. Reload the page.", 404);
  const next = clean(body, r.fields, { partial: true });
  check(name, next, r);
  if (!Object.keys(next).length) return { id };
  if (name === "categories") {
    delete next.section;
    if ("value" in next && next.value !== old.value) await freeSlug(db, { ...old, ...next }, _id);
  }
  await saveDay(db);
  pair(r.files, next, old);
  await db.collection(r.db).updateOne({ _id }, { $set: next });
  // The entries of a tab point to its slug, so they move along when it changes
  if (name === "categories" && "value" in next && next.value !== old.value && old.value && next.value) {
    await db.collection(old.section === "skills" ? "skills" : "projects").updateMany({ category: new RegExp(`^${clean(old, COLLECTIONS.categories.fields).value.replace(/-/g, "[^a-z0-9]+")}$`, "i") }, { $set: { category: next.value } });
  }
  await throwAway(db, replaced(r.files, next, old), `Old picture of ${old.title || old.name || old.company || "an entry"}`);
  refreshSite();
  return { id };
}

export async function sort(name, ids) {
  const r = rule(name), db = await getDb();
  if (!Array.isArray(ids) || !ids.length || ids.length > 500) throw new Refuse("Nothing to sort.");
  await saveDay(db);
  await db.collection(r.db).bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: key(id) }, update: { $set: { order: i + 1 } } } })));
  refreshSite();
  return { ok: true };
}

export async function remove(name, id) {
  const r = name === "messages" ? { db: "messages", files: [] } : rule(name);
  const db = await getDb(), _id = key(id);
  const doc = await db.collection(r.db).findOne({ _id });
  if (!doc) throw new Refuse("This entry is already gone. Reload the page.", 404);
  if (name !== "messages") await saveDay(db);
  // First the copy, then the delete: when something breaks in between, nothing is lost
  const { insertedId } = await db.collection("trash").insertOne({
    kind: "entry", from: name, title: `${LABELS[name]}: ${doc.title || doc.role || doc.name || "without a name"}`, doc, files: r.files.map(([address, file]) => fileId(doc[address], doc[file])).filter(Boolean), at: new Date(),
  });
  await db.collection(r.db).deleteOne({ _id });
  if (name !== "messages") refreshSite();
  return { trash: String(insertedId) };
}

export async function trash() {
  const rows = await (await getDb()).collection("trash").find({ kind: "entry" }).sort({ at: -1 }).limit(200).toArray();
  return rows.map(row => ({ id: String(row._id), title: row.title, at: row.at, left: Math.max(0, DAYS - Math.floor((Date.now() - row.at) / 86_400_000)) }));
}

export async function bringBack(id) {
  const db = await getDb(), _id = key(id);
  const row = await db.collection("trash").findOne({ _id, kind: "entry" });
  if (!row) throw new Refuse("This entry is not in the trash any more.", 404);
  const name = row.from === "messages" ? "messages" : rule(row.from).db;
  await db.collection(name).replaceOne({ _id: row.doc._id }, row.doc, { upsert: true });
  await db.collection("trash").deleteOne({ _id });
  if (name !== "messages") refreshSite();
  return { ok: true };
}

async function inUse(db, file) {
  const places = [["profile", PROFILE_FILES], ...Object.values(COLLECTIONS).filter(c => c.files.length).map(c => [c.db, c.files])];
  for (const [collection, files] of places) {
    for (const row of await db.collection(collection).find({}).toArray()) {
      if (files.some(([address, id]) => fileId(row[address], row[id]) === file || fileId(row[address]) === file)) return true;
    }
  }
  return false;
}

/** An uploaded file that was never saved, because the person pressed Cancel. */
export async function discard(file) {
  if (typeof file !== "string" || !file) throw new Refuse("No file.");
  const db = await getDb();
  if (!(await inUse(db, file)) && !(await db.collection("trash").findOne({ files: file }))) await destroy(file);
  return { ok: true };
}

/** Empties what is older than 30 days. Files that are still used somewhere stay. */
export async function sweep() {
  const db = await getDb();
  const old = await db.collection("trash").find({ at: { $lt: new Date(Date.now() - DAYS * 86_400_000) } }).limit(10).toArray();
  for (const row of old) {
    for (const file of row.files || []) {
      const elsewhere = await db.collection("trash").findOne({ _id: { $ne: row._id }, files: file });
      if (!elsewhere && !(await inUse(db, file))) await destroy(file);
    }
    await db.collection("trash").deleteOne({ _id: row._id });
  }
  return old.length;
}

// ── Profile ─────────────────────────────────────────────────────────────────

export async function profile() {
  return clean(await (await getDb()).collection("profile").findOne({}), PROFILE);
}

export async function changeProfile(body) {
  const db = await getDb();
  const old = (await db.collection("profile").findOne({})) ?? {};
  const next = clean(body, PROFILE, { partial: true });
  if ("name" in next && !next.name) throw new Refuse('Fill in "name" first.');
  if (!Object.keys(next).length) return profile();
  await saveDay(db);
  pair(PROFILE_FILES, next, old);
  await db.collection("profile").updateOne(old._id ? { _id: old._id } : {}, { $set: next }, { upsert: true });
  await throwAway(db, replaced(PROFILE_FILES, next, old), "Old photo or CV");
  refreshSite();
  return profile();
}
