"use client";

import { useState } from "react";
import { api } from "./api";

export default function Inbox({ messages, reload, say }) {
  const [open, setOpen] = useState("");
  if (!messages) return <p className="nothing">Loading…</p>;

  async function show(m) {
    setOpen(o => (o === m.id ? "" : m.id));
    if (!m.read) {
      await api(`messages/${m.id}`, "PUT", { read: true }).catch(() => {});
      reload();
    }
  }
  async function run(work, done) {
    try {
      const answer = await work();
      done?.(answer);
      reload();
    } catch (error) {
      say(error.message, null, true);
    }
  }
  return (
    <div>
      <div className="a-head"><div><h1>Inbox</h1><p className="faint">Messages from the contact form.</p></div></div>
      <ul className="a-list">
        {messages.map(m => (
          <li key={m.id} className={m.read ? undefined : "new"}>
            <div className="a-line">
              <button type="button" className="a-words a-open" onClick={() => show(m)} aria-expanded={open === m.id}><b>{m.name}</b><small>{m.message.slice(0, 110)}</small></button>
              <small className="faint">{new Date(m.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small>
            </div>
            {open === m.id && (
              <div className="a-message">
                <p className="prose">{m.message}</p>
                <div className="row">
                  <a className="btn btn-small btn-main" href={`mailto:${m.email}?subject=${encodeURIComponent("Your message on my portfolio")}&body=${encodeURIComponent(`Hi ${m.name},\n\n\n\n> ${m.message.replace(/\n/g, "\n> ")}`)}`}>Reply to {m.email}</a>
                  <button type="button" className="btn btn-small" onClick={() => run(() => api(`messages/${m.id}`, "PUT", { read: false }), () => setOpen(""))}>Mark as new</button>
                  <button type="button" className="btn btn-small a-del" onClick={() => run(() => api(`messages/${m.id}`, "DELETE"), ({ trash }) => say("Deleted.", { text: "Undo", run: async () => { await api("trash", "POST", { id: trash }); reload(); } }))}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
        {!messages.length && <li className="nothing">No messages yet.</li>}
      </ul>
    </div>
  );
}
