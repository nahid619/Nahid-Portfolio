import { points } from "@/lib/points";
import Pic from "./Pic";
import Tags from "./Tags";

const FEW = 3, TAGS = 7;

/** brief: the first points only, for a card with a fixed size. onMore opens the rest. */
export default function JobText({ job, as: Title = "h3", brief = false, onMore }) {
  const all = points(job.description);
  const shown = brief ? all.slice(0, FEW) : all;
  const more = brief && (all.length > FEW || shown.some(p => p.length > 170) || job.skills.length > TAGS);
  return (
    <>
      <header className="job-head">
        {job.companyLogoUrl && <span className={job.tone === "light" ? "logo on-dark" : "logo"}><Pic src={job.companyLogoUrl} fill sizes="56px" /></span>}
        <div>
          <Title>{job.role}</Title>
          <p>
            {job.companyUrl ? <a href={job.companyUrl} target="_blank" rel="noopener noreferrer">{job.company}</a> : job.company}
            {job.employmentType && `, ${job.employmentType}`}{job.location && `, ${job.location}`}
          </p>
        </div>
        <p className="job-time"><b>{job.length}</b>{job.dates}</p>
      </header>
      {shown.length === 1 && <p className="prose">{shown[0]}</p>}
      {shown.length > 1 && <ul className="points">{shown.map((p, i) => <li key={i}><span>{p}</span></li>)}</ul>}
      <div className="job-end">
        <Tags items={job.skills} most={brief ? TAGS : undefined} />
        {more && <button type="button" className="btn btn-small" onClick={onMore} aria-haspopup="dialog">{all.length > FEW ? `Read all ${all.length} points` : "Read more"}</button>}
      </div>
    </>
  );
}
