import { after, NextResponse } from "next/server";
import { clean, PROFILE } from "@/lib/fields";
import { tooMany, visitor } from "@/lib/limit";
import { notify } from "@/lib/mail";
import { getDb } from "@/lib/mongodb";

const FIELDS = { name: { type: "text", max: 80 }, email: { type: "text", max: 200 }, message: { type: "text", max: 5000 } };
const say = (message, status) => NextResponse.json({ message }, { status });

/** The only route that a visitor can write to. */
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const sent = clean(body, FIELDS);
  if (!sent.name || !sent.message) return say("Please fill in your name and a message.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sent.email)) return say("Please check your email address, so I can answer you.", 400);
  // People cannot see the field "website". Programs fill it in: they get the same answer, but nothing is saved.
  if (body.website) return NextResponse.json({ ok: true });
  // Sent within two seconds is probably a program too, but a quick person must not lose a message.
  if (!(Number(body.took) > 2000)) return say("That was very fast. Please press Send message once more.", 400);
  try {
    if (await tooMany(`contact:${visitor(request.headers)}`, 5, 60)) return say("That were many messages in a short time. Please write me an email instead.", 429);
    const db = await getDb();
    await db.collection("messages").insertOne({ ...sent, at: new Date(), read: false });
    after(async () => {
      const profile = clean(await db.collection("profile").findOne({}).catch(() => null), PROFILE);
      await notify(sent, process.env.CONTACT_EMAIL || profile.email);
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[contact]", error);
    return say("The message could not be sent right now. Please write me an email instead.", 500);
  }
}
