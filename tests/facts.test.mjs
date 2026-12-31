import assert from "node:assert/strict";
import { test } from "node:test";
import { factList, visibleFacts } from "../lib/facts.js";
import { clean, PROFILE } from "../lib/fields.js";

const auto = { experience: { value: "2 years", href: "#experience" }, projects: { value: "14 published" }, certified: {}, location: { value: "Rajshahi" } };

test("nothing arranged yet: all automatic boxes with a value", () => {
  assert.deepEqual(visibleFacts([], auto).map(f => f.name), ["Experience", "Projects", "Location"]);
});
test("own order, own text, hidden boxes and own boxes", () => {
  const saved = [{ key: "location", show: true, value: "Dhaka" }, { key: "own", show: true, name: "Languages", value: "Bangla, English" }, { key: "experience", show: false }];
  assert.deepEqual(visibleFacts(saved, auto).map(f => `${f.name}: ${f.value}`), ["Location: Dhaka", "Languages: Bangla, English"]);
  assert.equal(factList(saved).length, 7);
});
test("wrong boxes are cleaned", () => {
  const { facts } = clean({ facts: [{ key: "constructor", name: "A", url: "javascript:1" }, { key: "works" }, { key: "works" }, null, 5, { key: "own" }] }, PROFILE);
  assert.deepEqual(facts, [{ key: "own", show: true, name: "A", value: "", url: "" }, { key: "works", show: true, name: "", value: "", url: "" }]);
  assert.deepEqual(clean({ facts: "x" }, PROFILE).facts, []);
});
