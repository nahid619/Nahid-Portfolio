// The boxes under the name on the home page. They are arranged in Admin → Profile.

/** Boxes that fill themselves in. A text typed in Admin replaces the automatic one. */
export const AUTO = {
  experience: { name: "Experience", from: "counted from your jobs" },
  projects: { name: "Projects", from: "counted from your projects" },
  certified: { name: "Certified", from: "your featured certificate" },
  works: { name: "Works", from: "Remote, with US hours overlap" },
  trailhead: { name: "Trailhead", from: "your Trailhead link" },
  location: { name: "Location", from: "your city and country" },
};
export const MOST = 8;

/** What is saved, or all automatic boxes when nothing has been arranged yet. */
export function factList(saved) {
  const all = Object.keys(AUTO).map(key => ({ key, show: true, name: "", value: "", url: "" }));
  if (!saved?.length) return all;
  return [...saved, ...all.filter(a => !saved.some(s => s.key === a.key)).map(a => ({ ...a, show: false }))];
}

/** auto: { experience: { value, href }, … }. Hidden and empty boxes are left out. */
export function visibleFacts(saved, auto) {
  return factList(saved)
    .filter(f => f.show)
    .map((f, i) => ({ id: `${f.key}${i}`, name: f.name || AUTO[f.key]?.name || "", value: f.value || auto[f.key]?.value || "", href: f.url || auto[f.key]?.href || "" }))
    .filter(f => f.value);
}
