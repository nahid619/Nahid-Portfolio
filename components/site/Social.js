import IconPic from "./IconPic";

/** One profile link. Small: only the picture. Otherwise with its name. */
export default function Social({ link, named = false }) {
  const outside = /^https?:/i.test(link.url);
  const onWhite = link.tone === "dark" || link.tone === "colour"; // an unknown icon was made for the dark site from before
  return (
    <a href={link.url} className={named ? "social named" : "social"} {...(outside && { target: "_blank", rel: "noopener noreferrer" })} aria-label={named ? undefined : link.name} title={named ? undefined : link.name}>
      <span className={onWhite ? "social-pic" : "social-pic on-dark"}><IconPic src={link.iconImageUrl} size={22} letters={link.logo || link.name.slice(0, 2)} /></span>
      {named && link.name}
    </a>
  );
}
