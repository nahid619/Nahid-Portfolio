import { admin } from "@/lib/auth";
import { sort } from "@/lib/items";

export const POST = admin(async request => {
  const { collection, ids } = await request.json();
  return sort(collection, ids);
});
