"use client";

import { useEffect, useId, useRef, useState } from "react";
import Pic from "@/components/site/Pic";
import { api, upload } from "./api";

const LISTS = { lines: "\n", commas: ", " };
const toDraft = (item, part) => {
  const draft = { ...part.empty, ...Object.fromEntries(Object.entries(item).filter(([k]) => k in part.empty)) };
  for (const [name, , kind] of part.fields) {
    if (LISTS[kind] && Array.isArray(draft[name])) draft[name] = draft[name].join(LISTS[kind]);
    draft[name] ??= "";
  }
  return draft;
};
const toBody = (draft, part) => {
  const body = { ...draft };
  for (const [name, , kind] of part.fields) if (LISTS[kind]) body[name] = String(draft[name]).split(kind === "lines" ? "\n" : ",").map(t => t.trim()).filter(Boolean);
  return body;
};

export function PictureField({ label, hint, place, url, onChange, busy, setBusy, round }) {
  const [problem, setProblem] = useState("");
  const id = useId();
  async function pick(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setProblem("");
    try {
      const done = await upload(file, place);
      await onChange(done.url, done.publicId, true);
    } catch (error) {
      setProblem(error.message);
    }
    setBusy(false);
  }
  return (
    <div className="a-picture">
      <span className={round ? "a-thumb round" : "a-thumb"}>{url ? <Pic src={url} fill sizes="120px" /> : <small>None</small>}</span>
      <div>
        {label && <b>{label}</b>}
        <div className="row">
          <label className="btn btn-small">{busy ? "Uploading…" : url ? "Replace" : "Upload"}<input type="file" accept="image/*,.svg" onChange={pick} disabled={busy} /></label>
          {url && <button type="button" className="btn btn-small" onClick={() => onChange("", "")}>Remove</button>}
        </div>
        <label htmlFor={id} className="faint">or paste an address</label>
        <input id={id} value={url} onChange={e => onChange(e.target.value, "")} />
        {hint && <small className="faint">{hint}</small>}
        {problem && <p className="problem" role="alert">{problem}</p>}
      </div>
    </div>
  );
}

function Field({ field, draft, set, tabs, place, busy, setBusy, onUpload }) {
  const [name, label, kind, more = {}] = field;
  const value = draft[name];
  const change = v => set(d => ({ ...d, [name]: v }));
  const common = { value, onChange: e => change(e.target.value), required: more.must, disabled: more.off?.(draft) };
  const hint = more.hint && <small className="faint">{more.hint}</small>;
  if (kind === "picture") {
    return <PictureField label={label} hint={more.hint} place={place} url={value} busy={busy} setBusy={setBusy} onChange={(url, id, fresh) => { if (fresh) onUpload(id); set(d => ({ ...d, [name]: url, [more.id]: id })); }} />;
  }
  if (kind === "check") return <label className="a-check"><input type="checkbox" checked={!!value} onChange={e => change(e.target.checked)} />{label}</label>;
  if (kind === "checks") {
    return <fieldset><legend>{label}</legend>{more.options.map(([v, t]) => <label key={v} className="a-check"><input type="checkbox" checked={value.includes(v)} onChange={e => change(e.target.checked ? [...value, v] : value.filter(x => x !== v))} />{t}</label>)}</fieldset>;
  }
  if (kind === "pick") {
    const options = more.from ? tabs.filter(t => t.value).map(t => [t.value, t.name]) : more.options.map(o => [o, o]);
    if (value && !options.some(([v]) => v === value)) options.push([value, `${value} (no tab)`]);
    return <label>{label}<select {...common}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{hint}</label>;
  }
  if (kind === "area" || kind === "lines") return <label>{label}<textarea {...common} rows={more.rows} />{hint}</label>;
  return <label>{label}<input {...common} type={{ month: "month", date: "date" }[kind] ?? "text"} inputMode={kind === "url" ? "url" : undefined} placeholder={kind === "url" ? "https://" : undefined} />{hint}</label>;
}

/**
 * The form keeps what you typed until you save or cancel. Going to another browser tab changes nothing here.
 * fresh: Save works from the start. Otherwise only after a change. see: draws the preview beside the form.
 */
export default function Form({ part, place, item, tabs = [], fresh = false, title, onSave, onCancel, onDelete, onDirty, see }) {
  const [start] = useState(() => {
    const draft = toDraft(item ?? part.empty, part);
    if ("category" in draft && !draft.category) draft.category = tabs.find(t => t.value)?.value ?? "";
    return draft;
  });
  const [draft, set] = useState(start);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const files = useRef({ sent: [], keep: [] }); // uploaded here, and those of them that were saved
  const dirty = JSON.stringify(draft) !== JSON.stringify(start);
  const tell = useRef(onDirty);

  useEffect(() => { tell.current = onDirty; });
  useEffect(() => { tell.current(dirty); }, [dirty]);
  useEffect(() => {
    const mine = files.current;
    return () => { // left without saving: the new files are not needed
      tell.current(false);
      mine.sent.filter(id => id && !mine.keep.includes(id)).forEach(id => api("upload", "DELETE", { publicId: id }).catch(() => {}));
    };
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setProblem("");
    files.current.keep = part.fields.filter(f => f[2] === "picture").map(f => draft[f[3].id]);
    try {
      await onSave(toBody(draft, part));
    } catch (error) {
      files.current.keep = [];
      setProblem(error.message);
    }
    setSaving(false);
  }

  return (
    <div className={see ? "a-desk" : undefined}>
      <form className="a-form" onSubmit={save}>
        {title && <h2 className="wide">{title}</h2>}
        {part.fields.map(f => <div key={f[0]} className={f[3]?.wide ? "wide" : undefined}><Field field={f} draft={draft} set={set} tabs={tabs} place={place} busy={busy} setBusy={setBusy} onUpload={id => files.current.sent.push(id)} /></div>)}
        {problem && <p className="problem wide" role="alert">{problem}</p>}
        <div className="a-bar wide">
          <button type="submit" className="btn btn-main" disabled={saving || busy || !(dirty || fresh)}>{saving ? "Saving…" : "Save"}</button>
          {(dirty || fresh) && <button type="button" className="btn" onClick={() => (!dirty || window.confirm("Leave without saving? What you typed here is lost.")) && onCancel()} disabled={saving}>Cancel</button>}
          {dirty && <span className="faint">Not saved yet</span>}
          {onDelete && <button type="button" className="btn a-del" onClick={onDelete} disabled={saving}>Delete</button>}
        </div>
      </form>
      {see?.(toBody(draft, part))}
    </div>
  );
}
