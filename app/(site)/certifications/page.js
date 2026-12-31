import Page from "@/components/site/Page";
import Certs from "@/components/site/Certs";
import { getCertifications, getProfile } from "@/lib/data";
import { withDates } from "@/lib/view";

export const revalidate = 86400;

export async function generateMetadata() {
  const [{ name }, certs] = await Promise.all([getProfile(), getCertifications()]);
  const title = `Certifications of ${name}`;
  const description = `${certs.length} certifications: ${certs.slice(0, 3).map(c => c.title).join(", ")} and more.`;
  return { title, description, alternates: { canonical: "/certifications" }, openGraph: { title, description, url: "/certifications", type: "website" } };
}

export default async function AllCertifications() {
  const certs = await getCertifications();
  return <Page><section className="part first"><div className="wrap"><h1>Certifications</h1><h2 className="unseen">All of them</h2>
          <Certs certs={withDates(certs)} /></div></section></Page>;
}
