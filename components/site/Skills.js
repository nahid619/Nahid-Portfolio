"use client";

import { useState } from "react";
import IconPic from "./IconPic";

export function SkillFace({ skill: s }) {
  return (
    <>
      <span className={s.tone === "light" ? "skill-pic on-dark" : "skill-pic"}><IconPic src={s.iconUrl} size={34} letters={s.name.replace(/[^\p{L}\p{N}+#]/gu, "").slice(0, 2)} /></span>
      {s.name}
    </>
  );
}

/** Cards with an icon, filtered by tab. "All" shows a skill once, also when it is in two tabs. */
export default function Skills({ skills, tabs }) {
  const all = [{ name: "All", value: "" }, ...tabs.filter(t => t.value && skills.some(s => s.category === t.value))];
  const place = s => (all.findIndex(t => t.value === s.category) + all.length) % all.length || all.length; // a skill without a tab comes last
  const once = [...skills].sort((a, b) => place(a) - place(b)).filter((s, i, sorted) => sorted.findIndex(o => o.name.toLowerCase() === s.name.toLowerCase()) === i);
  const [tab, setTab] = useState(null); // null: not touched yet
  const shown = tab ? skills.filter(s => s.category === tab) : once;

  return (
    <>
      {all.length > 2 && (
        <div className="tabs" role="group" aria-label="Kind of skill">
          {all.map(t => (
            <button key={t.value} type="button" aria-pressed={t.value === (tab ?? "")} onClick={() => setTab(t.value)}>
              {t.name}<small>{t.value ? skills.filter(s => s.category === t.value).length : once.length}</small>
            </button>
          ))}
        </div>
      )}
      <ul key={tab ?? "first"} className={tab === null ? "skills" : "skills picked"}>
        {shown.map((s, i) => (
          <li key={s.id} className="skill" style={{ "--i": Math.min(i, 24) }}><SkillFace skill={s} /></li>
        ))}
      </ul>
    </>
  );
}
