import { AUTO, MOST } from "./facts.js";

// The one list of what may be stored, and as what type.
// Everything that is saved goes through clean(), and everything that is read does too. So a wrong value can
// neither get into the database through the API, nor break a page when it is already there.

const text = (max = 300) => ({ type: "text", max });
const url = () => ({ type: "url" });
const list = (max = 60) => ({ type: "list", max });
const order = { type: "number" };
const flag = value => ({ type: "flag", value });

export const COLLECTIONS = {
  experiences: {
    db: "experiences",
    sort: { startDate: -1 },
    required: ["role", "company"],
    files: [["companyLogoUrl", "companyLogoPublicId"]],
    fields: {
      role: text(), company: text(), companyLogoUrl: url(), companyLogoPublicId: text(), companyUrl: url(), employmentType: text(60), location: text(),
      startDate: { type: "month" }, endDate: { type: "month", empty: null }, isCurrent: flag(false), description: text(6000), skills: list(), order,
    },
  },
  projects: {
    db: "projects",
    sort: { order: 1, createdAt: -1 },
    required: ["title"],
    files: [["projectImageUrl", "projectImagePublicId"]],
    fields: {
      title: text(), category: { type: "slug" }, impact: text(160), description: text(6000), highlights: list(400), challenges: text(6000), techStack: list(), projectImageUrl: url(), projectImagePublicId: text(),
      videoUrl: url(), githubUrl: url(), liveUrl: url(), publishedDate: { type: "date" }, order,
    },
  },
  skills: {
    db: "skills",
    sort: { category: 1, order: 1 },
    required: ["name"],
    files: [["iconUrl", "iconPublicId"]],
    fields: { name: text(80), iconUrl: url(), iconPublicId: text(), category: { type: "slug" }, order },
  },
  certifications: {
    db: "certifications",
    sort: { order: 1 },
    required: ["title"],
    files: [["imageUrl", "imagePublicId"]],
    fields: {
      title: text(), issuer: text(), issueDate: { type: "month" }, credentialId: text(), credentialUrl: url(), skills: { type: "list", max: 60, most: 8 }, featured: flag(false),
      imageUrl: url(), imagePublicId: text(), order,
    },
  },
  qualifications: {
    db: "qualifications",
    sort: { order: 1 },
    required: ["title"],
    files: [],
    fields: { title: text(), subtitle: text(), institution: text(), period: text(60), detail: text(), highlights: list(400), side: text(10), order },
  },
  "social-links": {
    db: "socialLinks",
    sort: { order: 1 },
    required: ["name", "url"],
    files: [["iconImageUrl", "iconPublicId"]],
    fields: { name: text(80), url: url(), logo: text(12), iconImageUrl: url(), iconPublicId: text(), showIn: { type: "list", max: 20, only: ["navbar", "hero", "footer", "contact-modal"] }, order },
  },
  categories: {
    db: "categories",
    sort: { order: 1 },
    required: ["name"],
    files: [],
    fields: { name: text(60), value: { type: "slug" }, section: { type: "text", max: 20 }, order },
  },
};

export const PROFILE = {
  name: text(80), jobTitle: text(200), heroDescription: text(1200), bio: text(6000), email: text(200), phone: text(40), whatsappLink: url(), location: text(200),
  look: text(20), available: flag(true), availableText: text(60), workNote: text(120), trailheadUrl: url(), facts: { type: "facts" },
  profileImageUrl: url(), profileImagePublicId: text(), cvFileUrl: url(), cvPublicId: text(),
};
export const PROFILE_FILES = [["profileImageUrl", "profileImagePublicId"], ["cvFileUrl", "cvPublicId"]];

function url_(value) {
  const v = String(value ?? "").trim().slice(0, 2000);
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v) || /^\/(?!\/)/.test(v)) return v;
  return /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(v) ? `https://${v}` : ""; // "github.com/me" is meant as a link too
}

function one(value, rule) {
  const words = v => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");
  switch (rule.type) {
    case "text":
      return words(value).slice(0, rule.max);
    case "url":
      return typeof value === "string" ? url_(value) : "";
    case "slug":
      return words(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    case "number": {
      const n = Number(value);
      return Number.isFinite(n) ? n : 0;
    }
    case "flag":
      return typeof value === "boolean" ? value : rule.value;
    case "month":
      return /^\d{4}-(0[1-9]|1[0-2])/.test(words(value)) ? words(value).slice(0, 7) : rule.empty === null ? null : "";
    case "date":
      return /^\d{4}-(0[1-9]|1[0-2])-\d\d/.test(words(value)) ? words(value).slice(0, 10) : "";
    case "facts": {
      const boxes = (Array.isArray(value) ? value : []).filter(f => f && typeof f === "object").map(f => ({
        key: Object.hasOwn(AUTO, words(f.key)) ? f.key : "own", show: f.show !== false, name: words(f.name).slice(0, 40), value: words(f.value).slice(0, 80), url: url_(f.url),
      }));
      const once = boxes.filter((f, i) => f.key === "own" || boxes.findIndex(o => o.key === f.key) === i);
      return once.filter(f => f.key !== "own" || f.name || f.value).slice(0, Object.keys(AUTO).length + MOST);
    }
    case "list": {
      const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[\n,]/) : [];
      const items = raw.map(v => words(v).slice(0, rule.max)).filter(v => v && (!rule.only || rule.only.includes(v)));
      return [...new Set(items)].slice(0, rule.most ?? 40);
    }
  }
}

/** Only known fields, each with the right type. partial: only the fields that were sent. */
export function clean(input, fields, { partial = false } = {}) {
  const body = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const out = {};
  for (const [name, rule] of Object.entries(fields)) {
    if (name in body || !partial) out[name] = one(body[name], rule);
  }
  return out;
}
