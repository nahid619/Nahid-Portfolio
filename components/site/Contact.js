"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icons";

export function CopyEmail({ email }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      window.prompt("Copy this address:", email); // the browser did not allow it
    }
  }
  return <button type="button" className="btn btn-small" onClick={copy}><Icon name={done ? "check" : "copy"} size={16} /><span aria-live="polite">{done ? "Copied" : "Copy"}</span></button>;
}

export function ContactForm({ email }) {
  const began = useRef(0);
  const [state, setState] = useState({ kind: "idle" });
  const [text, setText] = useState({ name: "", email: "", message: "" });
  useEffect(() => { began.current = Date.now(); }, []);
  const field = name => ({ name, value: text[name], onChange: e => setText(t => ({ ...t, [name]: e.target.value })) });

  async function send(event) {
    event.preventDefault();
    const website = new FormData(event.currentTarget).get("website");
    setState({ kind: "busy" });
    let problem = "The message could not be sent. Please check your connection.";
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...text, website, took: Date.now() - began.current }) });
      if (res.ok) {
        setText({ name: "", email: "", message: "" });
        return setState({ kind: "sent" });
      }
      problem = (await res.json().catch(() => ({}))).message || problem;
    } catch {} // no connection
    setState({ kind: "bad", problem });
  }

  if (state.kind === "sent") {
    return (
      <div className="card form" role="status">
        <h3>Thank you, your message is here.</h3>
        <p>I will answer to your email address.</p>
        <button type="button" className="btn" onClick={() => setState({ kind: "idle" })}>Write another one</button>
      </div>
    );
  }
  const mail = email && `mailto:${email}?subject=${encodeURIComponent(`Portfolio message from ${text.name}`)}&body=${encodeURIComponent(`${text.message}\n\n${text.name}\n${text.email}`)}`;
  return (
    <form className="card form" onSubmit={send}>
      <div className="form-two">
        <label>Name<input {...field("name")} required maxLength={80} autoComplete="name" /></label>
        <label>Email<input {...field("email")} type="email" required maxLength={200} autoComplete="email" /></label>
      </div>
      <label>Message<textarea {...field("message")} required maxLength={5000} rows={6} /></label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state.kind === "bad" && <p className="problem" role="alert">{state.problem} {mail && <a href={mail}>Send it with your email app</a>}</p>}
      <button type="submit" className="btn btn-main" disabled={state.kind === "busy"}>{state.kind === "busy" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
