export const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://nahidhasan00619.vercel.app");

export const NAV = [
  { id: "experience", label: "Experience", page: "/experiences" },
  { id: "projects", label: "Projects", page: "/projects" },
  { id: "certifications", label: "Certifications", page: "/certifications" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

// Links from before keep working: /#portfolio opens the projects
export const OLD_ANCHORS = { home: "top", portfolio: "projects", certification: "certifications", qualification: "education" };

/** "Salesforce Technical Consultant | Certified …" → the parts */
export const titleParts = text => text.split("|").map(t => t.trim()).filter(Boolean);

/** "Village, District-6210, Bangladesh" → "District, Bangladesh". The full text is only in the contact section. */
export function shortPlace(text) {
  return text.split(",").map(t => t.trim().replace(/[-\s]*\d{4,}$/, "")).filter(Boolean).slice(-2).join(", ");
}

export function clip(text, most = 158) {
  const flat = (text || "").replace(/\s+/g, " ").trim();
  if (flat.length <= most) return flat;
  const cut = flat.slice(0, most);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "")}…`;
}
