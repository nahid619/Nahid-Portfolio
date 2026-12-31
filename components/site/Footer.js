import Link from "next/link";
import { NAV, shortPlace, titleParts } from "@/lib/site";
import Social from "./Social";

export default function Footer({ profile, links }) {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div>
          <p className="brand">{profile.name}</p>
          <p>{titleParts(profile.jobTitle)[0]}</p>
          {profile.available && <p className="open-to"><i aria-hidden="true" />{profile.availableText || "Available for work"}</p>}
        </div>
        <nav aria-label="Footer">{NAV.map(n => <Link key={n.id} href={`/#${n.id}`}>{n.label}</Link>)}</nav>
        {links.length > 0 && <div className="footer-links">{links.map(l => <Social key={l.id} link={l} named />)}</div>}
      </div>
      <p className="wrap footer-end">© {new Date().getUTCFullYear()} {profile.name}, {shortPlace(profile.location)}</p>
    </footer>
  );
}
