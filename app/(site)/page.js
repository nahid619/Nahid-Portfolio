import Page from "@/components/site/Page";
import Hero from "@/components/site/Hero";
import Path from "@/components/site/Path";
import Projects from "@/components/site/Projects";
import Skills from "@/components/site/Skills";
import Certs from "@/components/site/Certs";
import Social from "@/components/site/Social";
import { ContactForm, CopyEmail } from "@/components/site/Contact";
import Link from "next/link";
import { getCategories, getCertifications, getExperiences, getLinks, getProfile, getProjects, getQualifications, getSkills } from "@/lib/data";
import { period, totalMonths, words } from "@/lib/experience";
import { withDates } from "@/lib/view";
import { clip, SITE, titleParts } from "@/lib/site";

// Saved for a day, so the months of experience stay right. Every change in Admin makes the pages again at once.
export const revalidate = 86400;

export async function generateMetadata() {
  const profile = await getProfile();
  const title = `${profile.name}, ${titleParts(profile.jobTitle)[0]}`;
  const description = clip(profile.heroDescription || profile.bio);
  return { title, description, alternates: { canonical: "/" }, openGraph: { title, description, url: "/", type: "profile", siteName: profile.name }, twitter: { card: "summary_large_image", title, description } };
}

export default async function Home() {
  const [profile, jobs, projects, projectTabs, skills, skillTabs, certs, education, heroLinks, contactLinks, allLinks] = await Promise.all([
    getProfile(), getExperiences(), getProjects(), getCategories("projects"), getSkills(), getCategories("skills"), getCertifications(), getQualifications(), getLinks("hero"), getLinks("contact-modal"), getLinks(),
  ]);
  const work = jobs.map(j => ({ ...j, ...period(j) })).reverse(); // the oldest first
  const lead = certs.find(c => c.featured) ?? certs[0];
  const trailhead = profile.trailheadUrl || allLinks.find(l => /trail(head|blazer)/i.test(l.name + l.url))?.url;
  const facts = [
    jobs.length && { name: "Experience", value: words(totalMonths(jobs)), href: "#experience" },
    projects.length && { name: "Projects", value: `${projects.length} published`, href: "#projects" },
    lead && { name: "Certified", value: lead.title.replace(/^salesforce certified /i, ""), href: lead.credentialUrl || "#certifications" },
    { name: "Works", value: profile.workNote || "Remote, with US hours overlap" },
    trailhead && { name: "Trailhead", value: "See profile", href: trailhead },
  ].filter(Boolean);
  const whatsapp = contactLinks.some(l => /wa\.me|whatsapp/i.test(l.url)) ? "" : profile.whatsappLink;
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: titleParts(profile.jobTitle)[0], url: SITE, ...(profile.email && { email: `mailto:${profile.email}` }),
    ...(profile.profileImageUrl && { image: profile.profileImageUrl }), sameAs: allLinks.map(l => l.url).filter(u => /^https/.test(u) && !/wa\.me/.test(u)),
  };

  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero profile={profile} links={heroLinks} facts={facts} />

      {work.length > 0 && (
        <section id="experience" className="part">
          <div className="wrap">
            <h2>Experience</h2>
            <Path jobs={work.slice(-5)} />
            {work.length > 5 && <p className="see-all"><Link href="/experiences" className="btn">See all {work.length} positions</Link></p>}
          </div>
        </section>
      )}

      <section id="projects" className="part band"><div className="wrap"><h2>Projects</h2><Projects projects={withDates(projects)} tabs={projectTabs} preview /></div></section>
      {certs.length > 0 && <section id="certifications" className="part"><div className="wrap"><h2>Certifications</h2><Certs certs={withDates(certs)} preview /></div></section>}

      {skills.length > 0 && (
        <section id="skills" className="part band">
          <div className="wrap">
            <h2>Skills</h2>
            <Skills skills={skills} tabs={skillTabs} />
          </div>
        </section>
      )}

      <section id="about" className="part">
        <div className="wrap about">
          <div><h2>About</h2><p className="prose">{profile.bio}</p></div>
          {education.length > 0 && (
            <div id="education">
              <h2>Education</h2>
              <ol className="school">
                {education.map(q => (
                  <li key={q.id}>
                    <h3>{q.title}</h3>
                    {q.subtitle && <p>{q.subtitle}</p>}
                    <p>{q.institution}</p>
                    <p className="faint">{[q.period, q.detail].filter(Boolean).join(", ")}</p>
                    {q.highlights.length > 0 && <ul>{q.highlights.map(h => <li key={h}>{h}</li>)}</ul>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      <section id="contact" className="part band">
        <div className="wrap contact">
          <div>
            <h2>Contact</h2>
            {profile.email && <div className="reach"><h3>Email</h3><p><a href={`mailto:${profile.email}`}>{profile.email}</a> <CopyEmail email={profile.email} /></p></div>}
            {whatsapp && <div className="reach"><h3>WhatsApp</h3><p><a href={whatsapp} target="_blank" rel="noopener noreferrer">{profile.phone || "Write to me"}</a></p></div>}
            <div className="reach"><h3>Location</h3><p>{profile.location}</p></div>
            {contactLinks.length > 0 && <div className="reach"><h3>Also here</h3><div className="reach-links">{contactLinks.map(l => <Social key={l.id} link={l} named />)}</div></div>}
          </div>
          <ContactForm email={profile.email} />
        </div>
      </section>
    </Page>
  );
}
