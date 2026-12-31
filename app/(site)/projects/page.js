import Page from "@/components/site/Page";
import Projects from "@/components/site/Projects";
import { getCategories, getProfile, getProjects } from "@/lib/data";
import { withDates } from "@/lib/view";

export const revalidate = 86400;

export async function generateMetadata() {
  const [{ name }, projects] = await Promise.all([getProfile(), getProjects()]);
  const title = `Projects by ${name}`;
  const description = `${projects.length} projects: ${projects.slice(0, 4).map(p => p.title.split(":")[0]).join(", ")} and more.`;
  return { title, description, alternates: { canonical: "/projects" }, openGraph: { title, description, url: "/projects", type: "website" } };
}

export default async function AllProjects() {
  const [projects, tabs] = await Promise.all([getProjects(), getCategories("projects")]);
  return <Page><section className="part first"><div className="wrap"><h1>Projects</h1><h2 className="unseen">All of them</h2>
          <Projects projects={withDates(projects)} tabs={tabs} /></div></section></Page>;
}
