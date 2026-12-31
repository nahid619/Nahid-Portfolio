import { admin } from "@/lib/auth";
import { permission, upload } from "@/lib/files";
import { discard } from "@/lib/items";

export const maxDuration = 60;

export const POST = admin(async request => {
  const form = await request.formData();
  return upload(form.get("file"), form.get("place"));
});

/** For files above 4 MB: a permission to send this one file straight to Cloudinary. */
export const GET = admin(request => {
  const ask = new URL(request.url).searchParams;
  return permission(ask.get("place"), ask.get("name"));
});

export const DELETE = admin(async request => discard((await request.json()).publicId));
