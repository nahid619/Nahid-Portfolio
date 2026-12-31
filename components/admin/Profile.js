"use client";

import { useCallback, useEffect, useState } from "react";
import { api, upload } from "./api";
import { PictureField } from "./Form";
import { LOOKS } from "@/lib/looks";

const TEXTS = ["name", "jobTitle", "heroDescription", "bio", "email", "phone", "whatsappLink", "location", "look", "available", "availableText", "workNote", "trailheadUrl"];
const only = p => Object.fromEntries(TEXTS.map(k => [k, p[k]]));

export default function Profile({ say, onDirty }) {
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

  if (!draft) return problem ? <div className="a-note"><p className="problem">{problem}</p><button type="button" className="btn btn-small" onClick={load}>Try again</button></div> : <p className="nothing">Loading…</p>;

  const field = name => ({ value: draft[name], onChange: e => set(d => ({ ...d, [name]: e.target.value })) });

  async function save(event) {
    event.preventDefault();
    setBusy("text");
    setProblem("");
    try {
      const p = await api("profile", "PUT", draft);
      setSaved(p);
      set(only(p));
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

  return (
    <div>
      <div className="a-head"><div><h1>Profile</h1><p className="faint">Your name, texts, photo and CV.</p></div></div>
      <div className="a-two">
        <div className="a-box"><PhotoBox url={saved.profileImageUrl} save={file} /></div>
        <div className="a-box">
          <b>CV</b>
          <p className="faint">{saved.cvFileUrl ? "Visitors can download it." : "There is no CV yet, so the button is hidden."}</p>
          <div className="row">
            <label className="btn btn-small">{busy === "cv" ? "Uploading…" : saved.cvFileUrl ? "Replace the PDF" : "Upload a PDF"}<input type="file" accept="application/pdf" onChange={cv} disabled={!!busy} /></label>
            {saved.cvFileUrl && <a className="btn btn-small" href="/api/cv-download" download>Test the download</a>}
          </div>
        </div>
      </div>
      <form className="a-form" onSubmit={save}>
        <div><label>Name<input {...field("name")} required /></label></div>
        <div><label>Job title<input {...field("jobTitle")} required /><small className="faint">The part before | is large. The rest goes on the line below.</small></label></div>
        <div className="wide"><label>Text under your name<textarea {...field("heroDescription")} rows={4} /><small className="faint">Two or three sentences. Your job title is already above it.</small></label></div>
        <div className="wide"><label>About<textarea {...field("bio")} rows={9} /></label></div>
        <fieldset className="wide a-looks">
          <legend>Colours of the site</legend>
          {Object.entries(LOOKS).map(([key, l]) => (
            <label key={key}><input type="radio" name="look" value={key} checked={(draft.look || "teal") === key} onChange={field("look").onChange} /><i style={{ background: l.page }}><i style={{ background: l.step }} /><i style={{ background: l.main }} /></i>{l.name}</label>
          ))}
        </fieldset>
        <div className="wide"><label className="a-check"><input type="checkbox" checked={draft.available} onChange={e => set(d => ({ ...d, available: e.target.checked }))} />Show that I am available</label></div>
        <div><label>Text for that<input {...field("availableText")} placeholder="Available for work" disabled={!draft.available} /></label></div>
        <div><label>How you work<input {...field("workNote")} placeholder="Remote, with US hours overlap" /></label></div>
        <div><label>Trailhead profile<input {...field("trailheadUrl")} placeholder="https://" /></label></div>
        <div><label>Email<input {...field("email")} type="email" /></label></div>
        <div><label>Phone<input {...field("phone")} /></label></div>
        <div><label>WhatsApp link<input {...field("whatsappLink")} placeholder="https://wa.me/…" /></label></div>
        <div className="wide"><label>Location<input {...field("location")} placeholder="Rajshahi, Bangladesh" /><small className="faint">City and country are enough. Everybody can read this.</small></label></div>
        {problem && <p className="problem wide" role="alert">{problem}</p>}
        <div className="row wide a-stick"><button type="submit" className="btn btn-main" disabled={!!busy || !dirty}>{busy === "text" ? "Saving…" : dirty ? "Save" : "Everything is saved"}</button></div>
      </form>
    </div>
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
      <PictureField label="Photo" hint="Upright works best, for example 1000 × 1250." place="profile" url={draft ?? url} busy={busy} setBusy={setBusy} onChange={change} />
      {draft !== null && draft !== url && <button type="button" className="btn btn-small" onClick={async () => { await save({ profileImageUrl: draft, profileImagePublicId: "" }); setDraft(null); }}>Use this address</button>}
    </>
  );
}
