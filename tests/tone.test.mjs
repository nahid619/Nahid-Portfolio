import assert from "node:assert/strict";
import { test } from "node:test";
import { tone, toneOf } from "../lib/tone.js";

test("white, black and coloured icons are told apart", () => {
  assert.equal(toneOf('<svg fill="#fff"><path fill-rule="evenodd" d="M0 0"/></svg>'), "light");
  assert.equal(toneOf('<svg><style>.a{fill:rgb(255, 255, 255)}</style><path class="a"/></svg>'), "light");
  assert.equal(toneOf('<svg fill="none"><path stroke="white"/></svg>'), "light");
  assert.equal(toneOf('<svg><path d="M0 0"/></svg>'), "dark");
  assert.equal(toneOf('<svg fill="currentColor"/>'), "dark");
  assert.equal(toneOf('<svg><path fill="#0A66C2"/><path fill="#fff"/></svg>'), "colour");
  assert.equal(toneOf('<svg><image href="data:"/></svg>'), "colour");
});
test("other addresses are never opened", async () => assert.equal(await tone("http://localhost/a.svg"), ""));
