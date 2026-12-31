import Icon from "./Icons";
import Pic from "./Pic";
import Social from "./Social";
import { shortPlace, titleParts } from "@/lib/site";

export default function Hero({ profile, links, facts }) {
  const [role, ...more] = titleParts(profile.jobTitle);
  return (
    <div id="top" className="hero">
      <div className="wrap hero-in">
        <div className="hero-words">
          {profile.available && <p className="open-to"><i aria-hidden="true" />{profile.availableText || "Available for work"}</p>}
          <h1><small>Hi, I’m</small> {profile.name}</h1>
          <p className="hero-role">{role}</p>
          {more.length > 0 && <p className="hero-more">{more.join(", ")}</p>}
          {profile.heroDescription && <p className="hero-text">{profile.heroDescription}</p>}
          <div className="row">
            <a href="#contact" className="btn btn-main">Contact me</a>
            {profile.cvFileUrl && <a href="/api/cv-download" download className="btn"><Icon name="down" />Download CV</a>}
            {links.map(l => <Social key={l.id} link={l} />)}
          </div>
        </div>
        <div className="portrait"><div className="portrait-in">
          {profile.profileImageUrl
            ? <Pic src={profile.profileImageUrl} alt={profile.name} fill sizes="(max-width: 800px) 240px, 420px" preload />
            : <span aria-hidden="true">{profile.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>}
        </div></div>
      </div>
      <dl className="wrap facts">
        {facts.map(f => <div key={f.name}><dt>{f.name}</dt><dd>{f.href ? <a href={f.href} {...(/^http/.test(f.href) && { target: "_blank", rel: "noopener noreferrer" })}>{f.value}</a> : f.value}</dd></div>)}
        <div><dt>Location</dt><dd>{shortPlace(profile.location)}</dd></div>
      </dl>
    </div>
  );
}
