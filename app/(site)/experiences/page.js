import Page from "@/components/site/Page";
import JobText from "@/components/site/JobText";
import { getExperiences, getProfile } from "@/lib/data";
import { period, totalMonths, words } from "@/lib/experience";

export const revalidate = 86400;

export async function generateMetadata() {
  const [{ name }, jobs] = await Promise.all([getProfile(), getExperiences()]);
  const title = `Experience of ${name}`;
  const description = `${words(totalMonths(jobs))} of work: ${jobs.slice(0, 3).map(j => `${j.role} at ${j.company}`).join(", ")}.`;
  return { title, description, alternates: { canonical: "/experiences" }, openGraph: { title, description, url: "/experiences", type: "website" } };
}

export default async function AllExperience() {
  const jobs = await getExperiences();
  return (
    <Page>
      <section className="part first">
        <div className="wrap">
          <h1>Experience</h1>
          <p className="lead-line">{words(totalMonths(jobs))} in total</p>
          <div className="jobs">{jobs.map(j => <article key={j.id} className="job card"><JobText job={{ ...j, ...period(j) }} as="h2" /></article>)}</div>
        </div>
      </section>
    </Page>
  );
}
