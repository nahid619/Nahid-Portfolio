"use client";

import { useEffect, useState } from "react";
import { CertCard } from "@/components/site/Certs";
import JobText from "@/components/site/JobText";
import { Card } from "@/components/site/Projects";
import School from "@/components/site/School";
import { SkillFace } from "@/components/site/Skills";
import Social from "@/components/site/Social";
import { monthText, period } from "@/lib/experience";
import { clean, COLLECTIONS } from "@/lib/fields";
import { tone } from "@/lib/tone";

const nothing = () => {};
const VIEWS = {
  projects: i => <Card project={i} onOpen={nothing} />,
  experiences: i => <article className="job card"><JobText job={{ ...i, ...period(i) }} brief onMore={nothing} /></article>,
  certifications: i => <CertCard cert={{ ...i, date: monthText(i.issueDate) }} onOpen={nothing} />,
  skills: i => <ul className="skills"><li className="skill"><SkillFace skill={i} /></li></ul>,
  qualifications: i => <ol className="school"><li><School entry={i} /></li></ol>,
  "social-links": i => <div className="row"><Social link={i} /><Social link={i} named /></div>,
};

/** The same part as on the site, with what is typed right now. */
export default function Preview({ name, draft }) {
  const item = clean(draft, COLLECTIONS[name].fields);
  const icon = item.iconUrl || item.iconImageUrl || item.companyLogoUrl || "";
  const [seen, setSeen] = useState({});
  useEffect(() => {
    let here = true;
    if (icon) tone(icon).then(t => here && setSeen({ icon, tone: t }));
    return () => { here = false; };
  }, [icon]);
  return (
    <aside className="a-see" aria-label="Preview">
      <h2>How visitors see it</h2>
      <div inert>{VIEWS[name]({ ...item, id: "preview", tone: seen.icon === icon ? seen.tone : "" })}</div>
    </aside>
  );
}
