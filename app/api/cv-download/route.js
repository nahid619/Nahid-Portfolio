import { getDb } from "@/lib/mongodb";
import { clean, PROFILE } from "@/lib/fields";
import { signedPdf } from "@/lib/files";

/** The CV goes through this site, because Cloudinary can refuse a direct link to a PDF. */
export async function GET() {
  try {
    const profile = clean(await (await getDb()).collection("profile").findOne({}), PROFILE);
    if (!profile.cvFileUrl) return new Response("There is no CV here yet.", { status: 404 });
    let file = await fetch(signedPdf(profile), { cache: "no-store" });
    if (!file.ok) file = await fetch(profile.cvFileUrl, { cache: "no-store" });
    if (!file.ok) throw new Error(`Cloudinary answered ${file.status}`);
    return new Response(file.body, {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${(profile.name || "Nahid Hasan").replace(/[^\w]+/g, "-")}-CV.pdf"`, "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[cv]", error);
    return new Response("The CV could not be loaded right now. Please try again in a minute.", { status: 502 });
  }
}
