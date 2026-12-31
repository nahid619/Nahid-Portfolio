"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/site/Icons";
import Pic from "@/components/site/Pic";
import { api } from "./api";
import { TABS } from "./config";
import Form from "./Form";
import Preview from "./Preview";

const SECTIONS = { skills: TABS("skills"), projects: TABS("projects") };

/** Loading, saving, deleting and sorting for one kind of entry. */
function useEntries(name, part, say, after) {
  const [items, setItems] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [problem, setProblem] = useState("");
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
  const fresh = async () => { await load(); await after?.(); };

  async function save(body, id) {
    const saved = await api(id ? `${name}/${id}` : name, id ? "PUT" : "POST", body);
    say("Saved. It is on your site now.");
    await fresh();
    return id || saved.id;
  }
  async function remove(item) {
    const used = name === "categories" ? "\n\nIts entries stay, but without a tab." : "";
    if (!window.confirm(`Delete "${part.line(item)[0]}"?\n\nIt stays in the trash for 30 days.${used}`)) return false;
    try {
      const { trash } = await api(`${name}/${item.id}`, "DELETE");
      say("Deleted.", { text: "Undo", run: async () => { await api("trash", "POST", { id: trash }); await fresh(); } });
      await fresh();
      return true;
    } catch (error) {
      say(error.message, null, true);
      return false;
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
      await fresh();
    } catch (error) {
      say(error.message, null, true);
    }
    setMoving(false);
  }
  return { items, tabs, problem, moving, load, save, remove, move };
}

function Arrows({ part, shown, i, moving, move, title }) {
  if (!part.sort) return null;
  const beside = step => {
    const next = shown[i + step];
    return next && (part.sort !== "tab" || next.category === shown[i].category) ? next : null;
  };
  return (
    <span className="a-move">
      <button type="button" disabled={moving || !beside(-1)} onClick={() => move(shown[i], beside(-1))} aria-label={`Move ${title} up`}>↑</button>
      <button type="button" disabled={moving || !beside(1)} onClick={() => move(shown[i], beside(1))} aria-label={`Move ${title} down`}>↓</button>
    </span>
  );
}

export function Problem({ text, again }) {
  return <div className="a-note"><p className="problem">{text}</p><button type="button" className="btn btn-small" onClick={again}>Try again</button></div>;
}

/** The list on the left, the form in the middle, and how visitors see it on the right. */
export default function Entries({ name, part, say, onDirty }) {
  const { items, tabs, problem, moving, load, save, remove, move } = useEntries(name, part, say);
  const [open, setOpen] = useState(null); // an id, "new" or "tabs". Nothing chosen: the first one is shown on large screens.
  const [turn, setTurn] = useState(0); // a new number gives a fresh form
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const dirty = useRef(false);

  if (!items) return problem ? <Problem text={problem} again={load} /> : <p className="a-note faint">Loading…</p>;
  const tabName = value => tabs.find(t => t.value === value)?.name ?? (value ? `${value} (no tab)` : "No tab");
  const shown = items.filter(i => (!filter || i.category === filter) && part.line(i).join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const at = open ?? shown[0]?.id;
  const item = items.find(i => i.id === at);

  function changed(on) {
    dirty.current = on;
    onDirty(on);
    if (on && !open && at) setOpen(at); // what is being edited stays open, also when the list changes
  }
  function show(id) {
    if (id === open) return;
    if (dirty.current && !window.confirm("Leave without saving? What you typed here is lost.")) return;
    dirty.current = false;
    onDirty(false);
    setOpen(id);
    setTurn(t => t + 1);
  }

  return (
    <>
      <div className="a-head">
        <div><h1>{part.title}</h1>{part.hint && <p>{part.hint}</p>}</div>
        <button type="button" className="btn btn-main" onClick={() => show("new")}><Icon name="plus" />{part.add}</button>
      </div>
      <div className={open ? "a-panes open" : "a-panes"}>
        <div className="a-choose">
          {(items.length > 6 || part.tabs) && (
            <div className="a-filter">
              {items.length > 6 && <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" aria-label="Search in the list" />}
              {part.tabs && <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Show one tab"><option value="">All tabs</option>{tabs.filter(t => t.value).map(t => <option key={t.value} value={t.value}>{t.name}</option>)}</select>}
              {part.tabs && <button type="button" className="btn btn-small" aria-pressed={open === "tabs"} onClick={() => show("tabs")}>Edit tabs</button>}
            </div>
          )}
          <ul className="a-list">
            {shown.map((i, n) => {
              const [title, under] = part.line(i);
              return (
                <li key={i.id} className={i.id === at ? "on" : undefined}>
                  <button type="button" className="a-pick" onClick={() => show(i.id)} aria-current={i.id === at ? "true" : undefined}>
                    {part.picture && <span className="a-thumb small">{i[part.picture] ? <Pic src={i[part.picture]} fill sizes="70px" /> : <b aria-hidden="true">{title.replace("★ ", "").slice(0, 1)}</b>}</span>}
                    <span className="a-words"><b>{title}</b><small>{part.tabs ? tabName(under) : under}</small></span>
                  </button>
                  {!search && <Arrows {...{ part, shown, moving, move, title }} i={n} />}
                </li>
              );
            })}
            {!shown.length && <li className="nothing">{items.length ? "Nothing found." : "Nothing here yet."}</li>}
          </ul>
        </div>
        <div className="a-edit">
          <button type="button" className="btn btn-small a-back" onClick={() => show(null)}><Icon name="back" />Back to the list</button>
          {at === "tabs" ? <TabList section={part.tabs} say={say} onDirty={changed} after={load} /> : (item || at === "new") ? (
            <Form
              key={`${at}-${turn}`} part={part} place={name} tabs={tabs} item={item ?? { ...part.empty, ...(filter && { category: filter }) }} fresh={at === "new"}
              title={item ? part.line(item)[0] : part.add} onDirty={changed}
              onSave={async body => { const id = await save(body, item?.id); dirty.current = false; setOpen(id); setTurn(t => t + 1); }}
              onCancel={() => { dirty.current = false; onDirty(false); if (at === "new") setOpen(null); setTurn(t => t + 1); }}
              onDelete={item && (async () => { if (await remove(item)) { dirty.current = false; onDirty(false); setOpen(null); } })}
              see={draft => <Preview name={name} draft={draft} />}
            />
          ) : <p className="nothing">Add the first one with the button above.</p>}
        </div>
      </div>
    </>
  );
}

/** The tabs of the projects or the skills. */
function TabList({ section, say, onDirty, after }) {
  const part = SECTIONS[section];
  const { items, problem, moving, load, save, remove, move } = useEntries("categories", part, say, after);
  const [open, setOpen] = useState(null);
  if (!items) return problem ? <Problem text={problem} again={load} /> : <p className="nothing">Loading…</p>;
  const form = item => <Form part={part} place="categories" item={item ?? part.empty} fresh onDirty={onDirty} onCancel={() => setOpen(null)} onSave={async body => { await save(body, item?.id); setOpen(null); }} />;
  return (
    <section className="a-tablist">
      <h2>Tabs</h2>
      <p className="faint">Visitors can filter the {section} with them. An empty tab is not shown.</p>
      <ul className="a-list">
        {items.map((t, i) => (
          <li key={t.id}>
            <span className="a-words"><b>{t.name}</b><small>{part.line(t)[1]}</small></span>
            <Arrows {...{ part, moving, move }} shown={items} i={i} title={t.name} />
            <button type="button" className="btn btn-small" disabled={!!open} onClick={() => setOpen(t.id)}>Edit</button>
            <button type="button" className="btn btn-small a-del" disabled={!!open} onClick={() => remove(t)}>Delete</button>
            {open === t.id && form(t)}
          </li>
        ))}
      </ul>
      {open === "new" ? form() : <button type="button" className="btn" disabled={!!open} onClick={() => setOpen("new")}><Icon name="plus" />Add a tab</button>}
    </section>
  );
}
