import IconPic from "./IconPic";

/** One profile link. Small: only the picture. Otherwise with its name. */
export default function Social({ link, named = false }) {
  const outside = /^https?:/i.test(link.url);
  return (
    <a href={link.url} className={named ? "social named" : "social"} {...(outside && { target: "_blank", rel: "noopener noreferrer" })} aria-label={named ? undefined : link.name} title={named ? undefined : link.name}>
      <span className="social-pic" data-tone={link.tone || "unknown"}><IconPic src={link.iconImageUrl} size={22} letters={link.logo || link.name.slice(0, 2)} /></span>
      {named && link.name}
    </a>
  );
}
