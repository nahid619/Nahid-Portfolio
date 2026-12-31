import { admin } from "@/lib/auth";
import { changeProfile, profile } from "@/lib/items";

export const GET = admin(() => profile());
export const PUT = admin(async request => changeProfile(await request.json()));
