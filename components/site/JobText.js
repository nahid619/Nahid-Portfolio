import Pic from "./Pic";
import Tags from "./Tags";

export default function JobText({ job, as: Title = "h3" }) {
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
      {job.description && <p className="prose">{job.description}</p>}
      <Tags items={job.skills} />
    </>
  );
}
