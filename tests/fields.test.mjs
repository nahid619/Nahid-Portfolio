import assert from "node:assert/strict";
import { test } from "node:test";
import { clean, COLLECTIONS, PROFILE } from "../lib/fields.js";

const { projects, categories, experiences } = Object.fromEntries(Object.entries(COLLECTIONS).map(([k, v]) => [k, v.fields]));

test("damaged entries come out with the right types", () => {
  const p = clean({ title: { $ne: 1 }, techStack: "HTML, CSS", highlights: null, order: "9", hacked: 1 }, projects);
  assert.equal(p.title, "");
  assert.deepEqual(p.techStack, ["HTML", "CSS"]);
  assert.deepEqual(p.highlights, []);
  assert.equal(p.order, 9);
  assert.ok(!("hacked" in p));
});
test("only real web addresses are links", () => {
  const url = v => clean({ liveUrl: v }, projects).liveUrl;
  assert.equal(url("javascript:alert(1)"), "");
  assert.equal(url("//evil.com"), "");
  assert.equal(url("github.com/nahid619"), "https://github.com/nahid619");
});
test("a change sends only what was changed", () => {
  assert.deepEqual(clean({ name: "N" }, PROFILE, { partial: true }), { name: "N" });
});
test("dates, tabs and running jobs", () => {
  assert.equal(clean({ publishedDate: "2026-12-01T00:00:00Z" }, projects).publishedDate, "2026-12-01");
  assert.equal(clean({ value: "Web & Apps" }, categories).value, "web-apps");
  assert.equal(clean({ endDate: "" }, experiences).endDate, null);
});
test("nothing at all is fine too", () => assert.doesNotThrow(() => clean(null, projects)));
test("Special and special are the same tab", () => assert.equal(clean({ category: "Special" }, projects).category, clean({ value: "Special" }, categories).value));
