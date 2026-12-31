"use client";

import { AUTO, MOST } from "@/lib/facts";

/** The boxes on the home page: show or hide, change the words, sort, add own ones. */
export default function Facts({ list, change }) {
  const edit = (i, fields) => change(list.map((f, n) => (n === i ? { ...f, ...fields } : f)));
  function move(i, step) {
    const next = [...list];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    change(next);
  }
  const own = list.filter(f => !AUTO[f.key]).length;

  return (
    <section className="a-card a-facts a-wide">
      <h2>Boxes on the first screen</h2>
      <p className="faint">Tick the ones to show. An empty text fills itself in.</p>
      <ol>
        {list.map((f, i) => {
          const auto = AUTO[f.key], title = f.name || auto?.name || "New box";
          return (
            <li key={i} className={f.show ? undefined : "off"}>
              <label className="a-check"><input type="checkbox" checked={f.show} onChange={e => edit(i, { show: e.target.checked })} aria-label={`Show ${title}`} /></label>
              <input value={f.name} onChange={e => edit(i, { name: e.target.value })} placeholder={auto?.name ?? "Title"} aria-label={`Title of ${title}`} maxLength={40} />
              <input value={f.value} onChange={e => edit(i, { value: e.target.value })} placeholder={auto ? `Automatic: ${auto.from}` : "Text"} aria-label={`Text of ${title}`} maxLength={80} />
              <input value={f.url} onChange={e => edit(i, { url: e.target.value })} placeholder="Link, if you want one" aria-label={`Link of ${title}`} inputMode="url" />
              <span className="a-move">
                <button type="button" className="icon-btn" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${title} up`}>↑</button>
                <button type="button" className="icon-btn" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${title} down`}>↓</button>
                <button type="button" className="icon-btn a-del" style={auto && { visibility: "hidden" }} onClick={() => change(list.filter((_, n) => n !== i))} aria-label={`Remove ${title}`}>✕</button>
              </span>
            </li>
          );
        })}
      </ol>
      {own < MOST && <button type="button" className="btn btn-small" onClick={() => change([...list, { key: "own", show: true, name: "", value: "", url: "" }])}>Add a box</button>}
    </section>
  );
}
