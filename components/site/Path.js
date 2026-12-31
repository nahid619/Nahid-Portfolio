"use client";

import { useState } from "react";
import Dialog from "./Dialog";
import Icon from "./Icons";
import JobText from "./JobText";

/** The career as the arrow bar that is on top of a Salesforce record. The oldest job is on the left. */
export default function Path({ jobs }) {
  const [at, setAt] = useState(jobs.length - 1);
  const [reading, setReading] = useState(false);
  const job = jobs[at];

  function keys(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (at + step + jobs.length) % jobs.length;
    setAt(next);
    event.currentTarget.children[next].focus();
  }

  return (
    <div className="path-box">
      <div className={jobs.length > 3 ? "path many" : "path"} role="tablist" aria-label="Career" onKeyDown={keys} style={{ "--n": jobs.length }}>
        {jobs.map((j, i) => (
          <button key={j.id} type="button" role="tab" id={`job-${i}`} aria-selected={i === at} aria-controls="job" tabIndex={i === at ? 0 : -1} className={j.open ? "step now" : "step"} onClick={() => setAt(i)}>
            <span className="step-mark">{j.open ? <i aria-hidden="true" /> : <Icon name="check" size={16} />}</span>
            <span><b>{j.role}</b><small>{j.dates}</small></span>
          </button>
        ))}
      </div>
      <article id="job" role="tabpanel" aria-labelledby={`job-${at}`} className="job card brief"><JobText job={job} brief onMore={() => setReading(true)} /></article>
      <Dialog open={reading} onClose={() => setReading(false)} label={job.role}>{reading && <div className="job-full"><JobText job={job} as="h2" /></div>}</Dialog>
    </div>
  );
}
