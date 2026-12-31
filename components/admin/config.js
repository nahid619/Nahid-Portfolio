// What each part of the Admin panel shows. One list and one form draw all of them.
// kinds: text, area, lines (one per line), commas, month, date, url, check, checks, pick, picture

const JOBS = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
export const PLACES = [["navbar", "Top bar"], ["hero", "Under your name"], ["footer", "Footer"], ["contact-modal", "Contact section"]];

export const PARTS = {
  experiences: {
    title: "Experience", one: "position", add: "Add a position", hint: "The newest is first. The last five are the arrows on the home page, with a button to all.",
    line: i => [i.role, `${i.company}, ${i.startDate || "?"} to ${i.isCurrent || !i.endDate ? "now" : i.endDate}`], picture: "companyLogoUrl",
    empty: { role: "", company: "", companyLogoUrl: "", companyLogoPublicId: "", companyUrl: "", employmentType: "Full-time", location: "", startDate: "", endDate: "", isCurrent: false, description: "", skills: "" },
    fields: [
      ["role", "Job title", "text", { must: true }], ["company", "Company", "text", { must: true }],
      ["startDate", "First month", "month", { must: true }], ["endDate", "Last month", "month", { off: d => d.isCurrent, hint: "Leave it empty when you still work there." }],
      ["isCurrent", "I work here now", "check"],
      ["employmentType", "Type", "pick", { options: JOBS }], ["location", "Location", "text"],
      ["description", "What you did", "area", { wide: true, rows: 9, hint: "One point per line, the most important first. The home page shows the first three, and a button opens the rest. Without lines, every sentence becomes a point." }], ["skills", "Skills, with commas between them", "commas", { wide: true }],
      ["companyLogoUrl", "Company logo", "picture", { id: "companyLogoPublicId" }], ["companyUrl", "Company website", "url"],
    ],
  },
  projects: {
    title: "Projects", one: "project", add: "Add a project", hint: "The first one of each tab is large. Up to seven of each tab are on the home page.", tabs: "projects", sort: true,
    line: i => [i.title, i.category], picture: "projectImageUrl",
    empty: { title: "", category: "", impact: "", description: "", highlights: "", challenges: "", techStack: "", projectImageUrl: "", projectImagePublicId: "", videoUrl: "", githubUrl: "", liveUrl: "", publishedDate: "" },
    fields: [
      ["title", "Title", "text", { must: true }], ["category", "Tab", "pick", { from: "tabs" }],
      ["projectImageUrl", "Picture", "picture", { id: "projectImagePublicId", wide: true, hint: "Best size: 1600 × 900." }],
      ["impact", "Result in one short line", "text", { wide: true, hint: "Optional. Example: 60+ test cases, 0 critical bugs in production" }],
      ["description", "About the project", "area", { wide: true, rows: 6 }], ["highlights", "Highlights, one per line", "lines", { wide: true, rows: 6 }], ["challenges", "Challenges and learnings", "area", { wide: true, rows: 5 }],
      ["techStack", "Tech stack, with commas between", "commas", { wide: true }],
      ["githubUrl", "GitHub", "url"], ["liveUrl", "Live page or download", "url"], ["videoUrl", "Video", "url"], ["publishedDate", "Date", "date"],
    ],
  },
  certifications: {
    title: "Certifications", one: "certification", add: "Add a certification", hint: "The featured one is large. The next three are on the home page.", sort: true,
    line: i => [(i.featured ? "★ " : "") + i.title, [i.issuer, i.issueDate].filter(Boolean).join(", ")], picture: "imageUrl",
    empty: { title: "", issuer: "", issueDate: "", credentialId: "", credentialUrl: "", skills: "", featured: false, imageUrl: "", imagePublicId: "" },
    fields: [
      ["title", "Title", "text", { must: true, wide: true }], ["issuer", "Issued by", "text"], ["issueDate", "Month", "month"], ["credentialId", "Credential ID", "text"], ["credentialUrl", "Page to verify it", "url"],
      ["skills", "Skills, with commas between (up to 8)", "commas", { wide: true }], ["imageUrl", "Certificate picture", "picture", { id: "imagePublicId", wide: true }], ["featured", "Show this one large", "check"],
    ],
  },
  skills: {
    title: "Skills", one: "skill", add: "Add a skill", hint: "Shown as cards with their icon. The tabs filter them.", tabs: "skills", sort: "tab",
    line: i => [i.name, i.category], picture: "iconUrl", empty: { name: "", category: "", iconUrl: "", iconPublicId: "" },
    fields: [["name", "Name", "text", { must: true }], ["category", "Group", "pick", { from: "tabs" }], ["iconUrl", "Icon", "picture", { id: "iconPublicId", wide: true }]],
  },
  qualifications: {
    title: "Education", one: "entry", add: "Add education", sort: true, line: i => [i.title, `${i.institution}, ${i.period}`],
    empty: { title: "", subtitle: "", institution: "", period: "", detail: "", highlights: "" },
    fields: [
      ["title", "Degree", "text", { must: true }], ["subtitle", "Subject or second line", "text"], ["institution", "School", "text"], ["period", "Years", "text", { hint: "Example: 2020 – 2024" }], ["detail", "Result", "text", { hint: "Example: CGPA 3.70 / 4.00" }],
      ["highlights", "Highlights, one per line", "lines", { wide: true, rows: 4 }],
    ],
  },
  "social-links": {
    title: "Links", one: "link", add: "Add a link", hint: "For the top bar, LinkedIn and GitHub are the ones recruiters look for.", sort: true,
    line: i => [i.name, PLACES.filter(([v]) => i.showIn.includes(v)).map(([, t]) => t).join(", ") || "Not shown"], picture: "iconImageUrl",
    empty: { name: "", url: "", logo: "", iconImageUrl: "", iconPublicId: "", showIn: ["footer"] },
    fields: [["name", "Name", "text", { must: true }], ["url", "Address", "url", { must: true }], ["showIn", "Where", "checks", { options: PLACES, wide: true }], ["iconImageUrl", "Icon", "picture", { id: "iconPublicId", wide: true }], ["logo", "Letters, when there is no icon", "text"]],
  },
};

export const TABS = section => ({
  title: "Tabs", one: "tab", add: "Add a tab", sort: true, only: i => i.section === section, line: i => [i.name, i.value || "shows everything"], empty: { name: "", value: "", section },
  fields: [["name", "Name", "text", { must: true }], ["value", "Slug", "text", { hint: "Can stay empty: it is made from the name. The entries of this tab move along when you change it." }]],
});
