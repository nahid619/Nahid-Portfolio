import "server-only";

/** Tells you about a new message. The message itself is already in the inbox, so a problem here loses nothing. */
export async function notify({ name, email, message }, to) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Portfolio <onboarding@resend.dev>", to: [to], reply_to: email, subject: `Portfolio message from ${name}`.replace(/[\r\n]+/g, " "), text: `${message}\n\n${name}\n${email}\n\nPress Reply to answer. All messages are also in Admin, Inbox.` }),
    });
    if (!res.ok) console.error("[mail]", res.status, (await res.text()).slice(0, 200));
  } catch (error) {
    console.error("[mail]", error.message);
  }
}
