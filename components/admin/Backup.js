"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

const day = at => new Date(at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function Backup({ say }) {
  const [days, setDays] = useState(null);
  const [trash, setTrash] = useState(null);
  const [plan, setPlan] = useState(null); // what would be restored
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    try {
      const [d, t] = await Promise.all([api("backup?days"), api("trash")]);
      setDays(d);
      setTrash(t);
    } catch (error) {
      setProblem(error.message);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(load);
    return () => clearTimeout(first);
  }, [load]);

  async function run(work, text) {
    setBusy(true);
    setProblem("");
    try {
      await work();
      if (text) say(text);
      await load();
    } catch (error) {
      setProblem(error.message);
    }
    setBusy(false);
  }
  async function download() {
    const file = await api("backup");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: "application/json" }));
    link.download = `portfolio-backup-${file.at.slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "nahid-portfolio") throw new Error();
      setWord("");
      setPlan({ name: `the file from ${day(data.at)}`, body: { file: data }, parts: Object.entries(data.data).filter(([n]) => n !== "messages").map(([n, list]) => `${n}: ${list.length}`) });
      setProblem("");
    } catch {
      setProblem("This is not a backup of this site.");
    }
  }

  return (
    <>
      <div className="a-head"><div><h1>Backup and trash</h1><p>Pictures and the CV are not inside a backup, only their addresses.</p></div></div>
      <div className="a-sheet two">
      {problem && <p className="problem a-wide" role="alert">{problem}</p>}
      <div className="a-card">
        <h2>Your own backup</h2>
        <p className="faint">One file with all entries and messages. Keep one on your computer now and then.</p>
        <div className="row">
          <button type="button" className="btn btn-main" disabled={busy} onClick={() => run(download)}>Download a backup</button>
          <label className="btn">Restore from a file<input type="file" accept=".json,application/json" onChange={choose} /></label>
        </div>
      </div>
      {plan && (
        <form className="a-card a-warn a-wide" onSubmit={e => { e.preventDefault(); run(async () => { await api("backup", "POST", plan.body); setPlan(null); }, "Restored. Your site shows it now."); }}>
          <h2>Restore {plan.name}?</h2>
          <p>All entries of the site are replaced{plan.parts ? ` (${plan.parts.join(", ")})` : ""}. Messages stay. The state of now is kept below, so you can go back.</p>
          <label>Type RESTORE to continue<input value={word} onChange={e => setWord(e.target.value)} autoComplete="off" /></label>
          <div className="row"><button type="submit" className="btn btn-main" disabled={busy || word.trim().toUpperCase() !== "RESTORE"}>{busy ? "Restoring…" : "Restore"}</button><button type="button" className="btn" onClick={() => setPlan(null)}>Cancel</button></div>
        </form>
      )}
      <div className="a-card">
        <h2>Kept by itself</h2>
        <p className="faint">Before the first change of a day, the state from before is saved. The last 7 stay.</p>
        <ul className="a-list">{(days ?? []).map(d => <li key={d.id}><span className="a-words"><b>{d.id.startsWith("before-restore") ? "Before a restore" : "Start of the day"}, {day(d.at)}</b><small>{d.entries} entries</small></span><button type="button" className="btn btn-small" onClick={() => { setWord(""); setPlan({ name: `the state of ${day(d.at)}`, body: { day: d.id } }); document.querySelector(".a-sheet").scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); }}>Restore</button></li>)}{days?.length === 0 && <li className="nothing">Nothing yet. The first one is made with your next change.</li>}</ul>
      </div>
      <div className="a-card">
        <h2>Trash</h2>
        <ul className="a-list">{(trash ?? []).map(t => <li key={t.id}><span className="a-words"><b>{t.title}</b><small>Deleted {day(t.at)}, gone in {t.left} days</small></span><button type="button" className="btn btn-small" disabled={busy} onClick={() => run(() => api("trash", "POST", { id: t.id }), "It is back.")}>Bring back</button></li>)}{trash?.length === 0 && <li className="nothing">The trash is empty.</li>}</ul>
      </div>
      </div>
    </>
  );
}
