import { admin } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const GET = admin(async () => {
  const rows = await (await getDb()).collection("messages").find({}).sort({ at: -1 }).limit(500).toArray();
  return rows.map(({ _id, name, email, message, at, read }) => ({ id: String(_id), name, email, message, at, read: !!read }));
});
