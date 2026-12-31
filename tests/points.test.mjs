import assert from "node:assert/strict";
import { test } from "node:test";
import { points } from "../lib/points.js";

test("lines are points, without the marks somebody typed", () => assert.deepEqual(points("- One. Still one.\n\n• Two\n"), ["One. Still one.", "Two"]));
test("a paragraph is cut at its sentences only", () => {
  assert.deepEqual(points("Led 3,200+ fields and v2.5 of the app. Worked at Business Automation Ltd. Dhaka. Tools, e.g. Postman. ~300 million records!"), ["Led 3,200+ fields and v2.5 of the app.", "Worked at Business Automation Ltd. Dhaka.", "Tools, e.g. Postman.", "~300 million records!"]);
});
test("no text, no points", () => { assert.deepEqual(points(""), []); assert.deepEqual(points(undefined), []); });
