import { after } from "next/server";
import { admin } from "@/lib/auth";
import { change, remove, sweep } from "@/lib/items";

const tidy = () => after(() => sweep().catch(error => console.error("[trash]", error)));

export const PUT = admin(async (request, { collection, id }) => {
  const done = await change(collection, id, await request.json());
  tidy();
  return done;
});
export const DELETE = admin(async (request, { collection, id }) => {
  const done = await remove(collection, id);
  tidy();
  return done;
});
