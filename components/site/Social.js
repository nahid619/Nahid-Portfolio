import Pic from "./Pic";

/** One profile link. Small: only the picture. Otherwise with its name. */
export default function Social({ link, named = false }) {
  const outside = /^https?:/i.test(link.url);
  return (
    <a href={link.url} className={named ? "social named" : "social"} {...(outside && { target: "_blank", rel: "noopener noreferrer" })} aria-label={named ? undefined : link.name} title={named ? undefined : link.name}>
      <span className="social-pic">{link.iconImageUrl ? <Pic src={link.iconImageUrl} width={20} height={20} /> : <b aria-hidden="true">{link.logo || link.name.slice(0, 2)}</b>}</span>
      {named && link.name}
    </a>
  );
}
