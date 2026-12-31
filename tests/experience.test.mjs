import assert from "node:assert/strict";
import { test } from "node:test";
import { monthText, period, totalMonths, words } from "../lib/experience.js";

const now = new Date("2026-12-31T12:00:00Z");
const jobs = [
  { startDate: "2025-07", endDate: null, isCurrent: true },
  { startDate: "2025-04", endDate: "2025-06" },
  { startDate: "2024-06", endDate: "2024-10" },
];

test("the first and the last month count, as on LinkedIn", () => {
  assert.equal(period(jobs[2], now).length, "5 months");
  assert.equal(period(jobs[0], now).length, "1 year 6 months");
  assert.equal(words(totalMonths(jobs, now)), "2 years 2 months");
});
test("two jobs in the same month count once", () => {
  assert.equal(totalMonths([...jobs, { startDate: "2025-05", endDate: "2025-08" }], now), totalMonths(jobs, now));
});
test("wrong dates add nothing and break nothing", () => {
  assert.equal(totalMonths([{}, { startDate: "soon" }, { startDate: "2026-05", endDate: "2026-01" }], now), 0);
  assert.equal(monthText(undefined), "");
});
test("a month is never moved by a time zone", () => assert.equal(monthText("2026-12-01"), "Dec 2026"));
