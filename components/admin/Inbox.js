"use client";

import { useState } from "react";
import Icon from "@/components/site/Icons";
import { api } from "./api";

const when = at => new Date(at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function Inbox({ messages, reload, say }) {
  const [open, setOpen] = useState("");
  if (!messages) return <p className="a-note faint">Loading…</p>;

  async function show(m) {
    setOpen(m.id);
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
  const m = messages.find(x => x.id === open);
  return (
    <>
      <div className="a-head"><div><h1>Inbox</h1><p>Messages from the contact form.</p></div></div>
      <div className={m ? "a-panes open" : "a-panes"}>
        <div className="a-choose">
          <ul className="a-list">
            {messages.map(x => (
              <li key={x.id} className={[x.id === open && "on", !x.read && "new"].filter(Boolean).join(" ") || undefined}>
                <button type="button" className="a-pick" onClick={() => show(x)} aria-current={x.id === open ? "true" : undefined}><span className="a-words"><b>{x.name}</b><small>{x.message.slice(0, 90)}</small><small>{when(x.at)}</small></span></button>
              </li>
            ))}
            {!messages.length && <li className="nothing">No messages yet.</li>}
          </ul>
        </div>
        <div className="a-edit">
          <button type="button" className="btn btn-small a-back" onClick={() => setOpen("")}><Icon name="back" />Back to the list</button>
          {m ? (
            <article className="a-message">
              <h2>{m.name}</h2>
              <p className="faint"><a href={`mailto:${m.email}`}>{m.email}</a>, {when(m.at)}</p>
              <p className="prose">{m.message}</p>
              <div className="row">
                <a className="btn btn-main" href={`mailto:${m.email}?subject=${encodeURIComponent("Your message on my portfolio")}&body=${encodeURIComponent(`Hi ${m.name},\n\n\n\n> ${m.message.replace(/\n/g, "\n> ")}`)}`}>Reply by email</a>
                <button type="button" className="btn" onClick={() => run(() => api(`messages/${m.id}`, "PUT", { read: false }), () => setOpen(""))}>Mark as new</button>
                <button type="button" className="btn a-del" onClick={() => run(() => api(`messages/${m.id}`, "DELETE"), ({ trash }) => { setOpen(""); say("Deleted.", { text: "Undo", run: async () => { await api("trash", "POST", { id: trash }); reload(); } }); })}>Delete</button>
              </div>
            </article>
          ) : <p className="nothing">{messages.length ? "Choose a message on the left." : "When someone writes to you on the site, you read it here."}</p>}
        </div>
      </div>
    </>
  );
}
