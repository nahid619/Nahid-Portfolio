const SHORT = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|approx|no|ltd|inc|co|mr|mrs|dr|st|[a-z])\.$/i;

/** Without the bullet or tick somebody typed or pasted in front: the site draws its own. */
export const unmark = text => text.replace(/^\s*(?:[-•*–—●▪◦➤✓✔✅☑]\uFE0F?\s*(?<=[✓✔✅☑●▪◦➤•\uFE0F\s]))+/u, "").trim() || text.trim();

/** A long text as short points: one per line, or one per sentence when it is a single paragraph. */
export function points(text = "") {
  const lines = text.split(/\n+/).map(unmark).filter(Boolean);
  if (lines.length !== 1) return lines;
  const found = [];
  for (const part of lines[0].split(/(?<=[.!?])\s+(?=[\p{Lu}\d~"“(])/u)) {
    if (found.length && SHORT.test(found.at(-1))) found[found.length - 1] += ` ${part}`; // "Business Automation Ltd. Dhaka" is one point
    else found.push(part);
  }
  return found;
}
