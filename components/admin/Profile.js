"use client";

import { useCallback, useEffect, useState } from "react";
import { api, upload } from "./api";
import { Problem } from "./Entries";
import { PictureField } from "./Form";
import Pic from "@/components/site/Pic";
import { AUTO, factList } from "@/lib/facts";
import { titleParts } from "@/lib/site";
import Facts from "./Facts";
import { LOOKS } from "@/lib/looks";

const TEXTS = ["name", "jobTitle", "heroDescription", "bio", "email", "phone", "whatsappLink", "location", "look", "available", "availableText"];
const only = p => ({ ...Object.fromEntries(TEXTS.map(k => [k, p[k]])), facts: factList(p.facts) });

export default function Profile({ say, onDirty, onLook }) {
  const [saved, setSaved] = useState(null);
  const [draft, set] = useState(null);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(only(saved));

  const load = useCallback(async () => {
    try {
      const p = await api("profile");
      setSaved(p);
      set(only(p));
      setProblem("");
    } catch (error) {
      setProblem(error.message);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(load);
    return () => clearTimeout(first);
  }, [load]);
  useEffect(() => { onDirty(dirty); }, [dirty, onDirty]);

  if (!draft) return problem ? <Problem text={problem} again={load} /> : <p className="a-note faint">Loading…</p>;

  const field = name => ({ value: draft[name], onChange: e => set(d => ({ ...d, [name]: e.target.value })) });

  async function save(event) {
    event.preventDefault();
    setBusy("text");
    setProblem("");
    try {
      const p = await api("profile", "PUT", draft);
      setSaved(p);
      set(only(p));
      onLook(LOOKS[p.look] ? p.look : "teal");
      say("Saved. It is on your site now.");
    } catch (error) {
      setProblem(error.message);
    }
    setBusy("");
  }
  /** A photo or CV is saved at once, and only that. Text that you have not saved yet stays as it is. */
  async function file(fields) {
    setSaved(await api("profile", "PUT", fields));
    say("Saved. It is on your site now.");
  }
  async function cv(event) {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    setBusy("cv");
    try {
      const done = await upload(chosen, "cv");
      await file({ cvFileUrl: done.url, cvPublicId: done.publicId });
    } catch (error) {
      say(error.message, null, true);
    }
    setBusy("");
  }

  const [role, ...more] = titleParts(draft.jobTitle);
  const boxes = draft.facts.filter(f => f.show);
  return (
    <>
      <div className="a-head"><div><h1>Profile and CV</h1><p>Your name, texts, photo, CV and the first screen of your site.</p></div></div>
      <form className="a-sheet" onSubmit={save}>
        <section className="a-card">
          <h2>First screen</h2>
          <label>Name<input {...field("name")} required /></label>
          <label>Job title<input {...field("jobTitle")} required /><small>The part before | is large. The rest goes on the line below.</small></label>
          <label>Text under your name<textarea {...field("heroDescription")} rows={5} /><small>Two or three sentences. Your job title is already above it.</small></label>
          <label className="a-check"><input type="checkbox" checked={draft.available} onChange={e => set(d => ({ ...d, available: e.target.checked }))} />Show that I am available</label>
          <label>Text for that<input {...field("availableText")} placeholder="Available for work" disabled={!draft.available} /></label>
        </section>
        <div className="a-stack">
          <section className="a-card"><h2>Photo</h2><PhotoBox url={saved.profileImageUrl} save={file} /></section>
          <section className="a-card">
            <h2>CV</h2>
            <p className="faint">{saved.cvFileUrl ? "Visitors can download it." : "There is no CV yet, so the button is hidden."}</p>
            <div className="row">
              <label className="btn btn-small">{busy === "cv" ? "Uploading…" : saved.cvFileUrl ? "Replace the PDF" : "Upload a PDF"}<input type="file" accept="application/pdf" onChange={cv} disabled={!!busy} /></label>
              {saved.cvFileUrl && <a className="btn btn-small" href="/api/cv-download" download>Test the download</a>}
            </div>
          </section>
          <section className="a-card">
            <h2>Colours of the site</h2>
            <div className="a-looks">
              {Object.entries(LOOKS).map(([key, l]) => (
                <label key={key}><input type="radio" name="look" value={key} checked={(draft.look || "teal") === key} onChange={field("look").onChange} /><i style={{ background: l.page }}><i style={{ background: l.step }} /><i style={{ background: l.main }} /></i>{l.name}</label>
              ))}
            </div>
          </section>
        </div>
        <aside className="a-see" aria-label="Preview">
          <h2>How visitors see it</h2>
          <div inert className="a-first">
            <span className="portrait">{saved.profileImageUrl && <span className="portrait-in"><Pic src={saved.profileImageUrl} fill sizes="140px" /></span>}</span>
            {draft.available && <p className="open-to"><i />{draft.availableText || "Available for work"}</p>}
            <p className="a-first-name"><small>Hi, I’m</small>{draft.name}</p>
            <p><b>{role}</b></p>
            {more.length > 0 && <p className="hero-more">{more.join(", ")}</p>}
            <p className="faint">{draft.heroDescription}</p>
            {boxes.length > 0 && <dl className="facts">{boxes.map((f, i) => <div key={i}><dt>{f.name || AUTO[f.key]?.name}</dt><dd>{f.value || (AUTO[f.key] ? "Automatic" : "")}</dd></div>)}</dl>}
          </div>
        </aside>
        <Facts list={draft.facts} change={facts => set(d => ({ ...d, facts }))} />
        <section className="a-card">
          <h2>About you</h2>
          <label>About<textarea {...field("bio")} rows={11} /></label>
        </section>
        <section className="a-card">
          <h2>Contact</h2>
          <label>Email<input {...field("email")} type="email" /></label>
          <label>Phone<input {...field("phone")} /></label>
          <label>WhatsApp link<input {...field("whatsappLink")} placeholder="https://wa.me/…" /></label>
          <label>Location<input {...field("location")} placeholder="Rajshahi, Bangladesh" /><small>City and country are enough. Everybody can read this.</small></label>
        </section>
        {problem && <p className="problem a-wide" role="alert">{problem}</p>}
        <div className={dirty ? "a-bar a-wide" : "a-bar a-wide calm"}>
          <button type="submit" className="btn btn-main" disabled={!!busy || !dirty}>{busy === "text" ? "Saving…" : dirty ? "Save" : "Everything is saved"}</button>
          {dirty && <button type="button" className="btn" onClick={() => window.confirm("Take back everything that is not saved yet?") && set(only(saved))}>Cancel</button>}
          {dirty && <span className="faint">Not saved yet</span>}
        </div>
      </form>
    </>
  );
}

function PhotoBox({ url, save }) {
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  async function change(next, id, fresh) {
    if (fresh || !next) {
      if (!fresh && !window.confirm("Remove your photo from the site?")) return;
      await save({ profileImageUrl: next, profileImagePublicId: id });
      setDraft(null);
    } else setDraft(next); // typed by hand: saved with the button
  }
  return (
    <>
      <PictureField label="" hint="Upright works best, for example 1000 × 1250." place="profile" url={draft ?? url} busy={busy} setBusy={setBusy} onChange={change} />
      {draft !== null && draft !== url && <button type="button" className="btn btn-small" onClick={async () => { await save({ profileImageUrl: draft, profileImagePublicId: "" }); setDraft(null); }}>Use this address</button>}
    </>
  );
}
