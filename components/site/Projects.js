"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { unmark } from "@/lib/points";
import Dialog from "./Dialog";
import Icon from "./Icons";
import Pic from "./Pic";
import Tags from "./Tags";

/** What the second button does depends on where it leads. */
function liveLabel(address) {
  if (/github\.com\/.+\/releases/i.test(address)) return "Download";
  if (/linkedin\.com|docs\.google\.com|drive\.google\.com/i.test(address)) return "Project page";
  return "Open live";
}

function Links({ project, big = false }) {
  const c = big ? "btn" : "btn btn-small";
  return (
    <>
      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`${c} btn-main`}>{liveLabel(project.liveUrl)}<Icon name="out" size={16} /></a>}
      {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={c}>GitHub<Icon name="out" size={16} /></a>}
    </>
  );
}

function Picture({ project, sizes, label }) {
  return (
    <span className="project-pic">
      {project.projectImageUrl ? <><Pic src={project.projectImageUrl} className="pic-back" aria-hidden="true" fill sizes="64px" /><Pic src={project.projectImageUrl} alt={label ? project.title : ""} fill sizes={sizes} /></> : <span className="project-none" aria-hidden="true">{project.title}</span>}
    </span>
  );
}

export function Card({ project, lead, onOpen }) {
  return (
    <article className={lead ? "project card lead" : "project card"}>
      <Picture project={project} sizes={lead ? "(max-width: 900px) 100vw, 860px" : "(max-width: 600px) 100vw, 480px"} />
      <div className="project-body">
        <h3><button type="button" onClick={onOpen} aria-haspopup="dialog">{project.title}</button></h3>
        {project.impact && <p className="impact">{project.impact}</p>}
        <p className="project-text">{project.description}</p>
        {lead && project.highlights.length > 0 && <ul className="ticks">{project.highlights.slice(0, 3).map(h => <li key={h}><Icon name="check" size={16} /><span>{unmark(h)}</span></li>)}</ul>}
        <Tags items={project.techStack} most={lead ? 8 : 4} />
        <div className="row project-links"><Links project={project} /></div>
      </div>
    </article>
  );
}

function Details({ project: p, label }) {
  return (
    <div className="details">
      <div className="details-side">
        <Picture project={p} sizes="(max-width: 900px) 100vw, 520px" label />
        <Tags items={p.techStack} />
        {p.videoUrl && <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className="btn"><Icon name="play" size={16} />Watch the video</a>}
      </div>
      <div className="details-text">
        <h2>{p.title}</h2>
        <p className="faint">{[label, p.date].filter(Boolean).join(", ")}</p>
        {p.impact && <p className="impact">{p.impact}</p>}
        {p.description && <p className="prose">{p.description}</p>}
        {p.highlights.length > 0 && <><h3>Highlights</h3><ul className="ticks">{p.highlights.map(h => <li key={h}><Icon name="check" size={16} />{unmark(h)}</li>)}</ul></>}
        {p.challenges && <><h3>Challenges and learnings</h3><p className="prose">{p.challenges}</p></>}
      </div>
    </div>
  );
}

/** The home page shows one large project and full rows of three below it. */
const fits = n => (n < 4 ? n : n < 7 ? 4 : 7);

export default function Projects({ projects, tabs, preview = false }) {
  const all = useMemo(() => {
    const filled = tabs.filter(t => !t.value || projects.some(p => p.category === t.value)); // an empty tab only disappoints
    return [{ name: "All", value: "" }, ...filled.filter(t => t.value)];
  }, [tabs, projects]);
  const [tab, setTab] = useState(all[0].value);
  const [picked, setPicked] = useState(null);
  const found = tab ? projects.filter(p => p.category === tab) : projects;
  const shown = preview ? found.slice(0, fits(found.length)) : found;

  return (
    <>
      {all.length > 1 && (
        <div className="tabs" role="group" aria-label="Kind of project">
          {all.map(t => (
            <button key={t.value} type="button" aria-pressed={t.value === tab} onClick={() => setTab(t.value)}>
              {t.name}<small>{t.value ? projects.filter(p => p.category === t.value).length : projects.length}</small>
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <div className={preview ? `projects preview n${Math.min(shown.length, 3)}` : "projects"}>
          {shown.map((p, i) => <Card key={p.id} project={p} lead={preview && (i === 0 || shown.length === 2)} onOpen={() => setPicked(p)} />)}
        </div>
      ) : <p className="nothing">No projects here yet.</p>}
      {preview && projects.length > shown.length && <p className="see-all"><Link href="/projects" className="btn">See all {projects.length} projects</Link></p>}
      <Dialog open={!!picked} onClose={() => setPicked(null)} label={picked?.title} footer={picked && <Links project={picked} big />}>
        {picked && <Details project={picked} label={tabs.find(t => t.value && t.value === picked.category)?.name} />}
      </Dialog>
    </>
  );
}
