import { admin } from "@/lib/auth";
import { key, remove } from "@/lib/items";
import { getDb } from "@/lib/mongodb";

export const PUT = admin(async (request, { id }) => {
  const { read } = await request.json();
  await (await getDb()).collection("messages").updateOne({ _id: key(id) }, { $set: { read: read === true } });
  return { ok: true };
});
export const DELETE = admin((request, { id }) => remove("messages", id));
