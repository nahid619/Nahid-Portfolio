import { after } from "next/server";
import { admin } from "@/lib/auth";
import { add, list, sweep } from "@/lib/items";

export const GET = admin((request, { collection }) => list(collection));
export const POST = admin(async (request, { collection }) => {
  const done = await add(collection, await request.json());
  after(() => sweep().catch(error => console.error("[trash]", error)));
  return done;
});
