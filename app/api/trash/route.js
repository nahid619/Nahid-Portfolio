import { admin } from "@/lib/auth";
import { bringBack, trash } from "@/lib/items";

export const GET = admin(() => trash());
export const POST = admin(async request => bringBack((await request.json()).id));
