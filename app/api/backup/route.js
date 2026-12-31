import { admin } from "@/lib/auth";
import { days, make, restoreDay, restoreFile } from "@/lib/backup";

export const GET = admin(request => (new URL(request.url).searchParams.has("days") ? days() : make()));
export const POST = admin(async request => {
  const body = await request.json();
  return body.day ? restoreDay(body.day) : restoreFile(body.file);
});
