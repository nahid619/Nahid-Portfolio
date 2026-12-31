import { revalidatePath } from "next/cache";

/** Called after every change in Admin: all public pages are made again at the next visit. */
export function refreshSite() {
  revalidatePath("/", "layout");
}
