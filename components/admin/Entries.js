"use client";

import { useCallback, useEffect, useState } from "react";
import Pic from "@/components/site/Pic";
import { api } from "./api";
import { TABS } from "./config";
import Form from "./Form";

/** The list and the form for one kind of entry. */
export default function Entries({ name, part, say, onDirty, onTabs, small = false }) {
  const [items, setItems] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [problem, setProblem] = useState("");
  const [open, setOpen] = useState(null); // an id, or "new"
  const [filter, setFilter] = useState("");
  const [moving, setMoving] = useState(false);
  const { tabs: section, only } = part;

  const load = useCallback(async () => {
    try {
      const [rows, all] = await Promise.all([api(name), section ? api("categories") : []]);
      setItems(only ? rows.filter(only) : rows);
      setTabs(all.filter(t => t.section === section));
      setProblem("");
    } catch (error) {
      setProblem(error.message);
    }
  }, [name, section, only]);
  useEffect(() => {
    const first = setTimeout(load);
    return () => clearTimeout(first);
  }, [load]);

  async function save(body, id) {
    await api(id ? `${name}/${id}` : name, id ? "PUT" : "POST", body);
    setOpen(null);
    say("Saved. It is on your site now.");
    await load();
    onTabs?.();
  }
  async function remove(item) {
    const used = name === "categories" ? "\n\nIts entries stay, but without a tab." : "";
    if (!window.confirm(`Delete "${part.line(item)[0]}"?\n\nIt stays in the trash for 30 days.${used}`)) return;
    try {
      const { trash } = await api(`${name}/${item.id}`, "DELETE");
      say("Deleted.", { text: "Undo", run: async () => { await api("trash", "POST", { id: trash }); await load(); onTabs?.(); } });
      await load();
      onTabs?.();
    } catch (error) {
      say(error.message, null, true);
    }
  }
  /** Changes places with the next one that can be seen. */
  async function move(item, other) {
    const all = part.sort === "tab" ? items.filter(i => i.category === item.category) : [...items];
    const a = all.indexOf(item), b = all.indexOf(other);
    [all[a], all[b]] = [all[b], all[a]];
    setMoving(true);
    try {
      await api("order", "POST", { collection: name, ids: all.map(i => i.id) });
      await load();
      onTabs?.();
    } catch (error) {
      say(error.message, null, true);
    }
    setMoving(false);
  }

  if (problem && !items) return <div className="a-note"><p className="problem">{problem}</p><button type="button" className="btn btn-small" onClick={load}>Try again</button></div>;
  if (!items) return <p className="nothing">Loading…</p>;
  const shown = filter ? items.filter(i => i.category === filter) : items;
  const beside = (i, step) => {
    const next = shown[i + step];
    return next && (part.sort !== "tab" || next.category === shown[i].category) ? next : null;
  };

  return (
    <div>
      {!small && <div className="a-head"><div><h1>{part.title}</h1>{part.hint && <p className="faint">{part.hint}</p>}</div>{open !== "new" && <button type="button" className="btn btn-main" onClick={() => setOpen("new")}>{part.add}</button>}</div>}
      {section && (
        <details className="a-tabs">
          <summary>Tabs: {tabs.map(t => t.name).join(", ") || "none yet"}</summary>
          <Entries name="categories" part={SECTIONS[section]} say={say} onDirty={onDirty} onTabs={load} small />
        </details>
      )}
      {section && tabs.length > 1 && <div className="tabs">{[{ name: "All", value: "" }, ...tabs.filter(t => t.value)].map(t => <button key={t.value} type="button" aria-pressed={filter === t.value} onClick={() => setFilter(t.value)}>{t.name}</button>)}</div>}
      {open === "new" && <Form part={part} place={name} tabs={tabs} item={{ ...part.empty, ...(filter && { category: filter }) }} onSave={body => save(body)} onCancel={() => setOpen(null)} onDirty={onDirty} />}
      <ul className="a-list">
        {shown.map((item, i) => {
          const [title, under] = part.line(item);
          return (
            <li key={item.id}>
              <div className="a-line">
                {part.picture && <span className="a-thumb small">{item[part.picture] && <Pic src={item[part.picture]} fill sizes="60px" />}</span>}
                <span className="a-words"><b>{title}</b><small>{under}</small></span>
                {part.sort && <span className="a-move">
                  <button type="button" className="icon-btn" disabled={moving || !beside(i, -1)} onClick={() => move(item, beside(i, -1))} aria-label={`Move ${title} up`}>↑</button>
                  <button type="button" className="icon-btn" disabled={moving || !beside(i, 1)} onClick={() => move(item, beside(i, 1))} aria-label={`Move ${title} down`}>↓</button>
                </span>}
                <button type="button" className="btn btn-small" disabled={!!open} onClick={() => setOpen(item.id)}>Edit</button>
                <button type="button" className="btn btn-small a-del" disabled={!!open} onClick={() => remove(item)}>Delete</button>
              </div>
              {open === item.id && <Form part={part} place={name} tabs={tabs} item={item} onSave={body => save(body, item.id)} onCancel={() => setOpen(null)} onDirty={onDirty} />}
            </li>
          );
        })}
        {!shown.length && open !== "new" && <li className="nothing">Nothing here yet.</li>}
      </ul>
      {small && open !== "new" && <button type="button" className="btn btn-small" onClick={() => setOpen("new")}>{part.add}</button>}
    </div>
  );
}

const SECTIONS = { skills: TABS("skills"), projects: TABS("projects") };
