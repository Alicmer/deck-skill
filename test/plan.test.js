import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { fromRoot } from "../src/paths.js";
import { parseInput } from "../src/parse.js";
import { planDeck } from "../src/plan.js";
import { STYLE_IDS } from "../src/styles.js";

test("bundled styles include at least eight ids", () => {
  assert.ok(STYLE_IDS.length >= 8);
});

test("Chinese walkthrough plans title, agenda, compare, stats, quote, and close", () => {
  const plan = planDeck(parseInput(fs.readFileSync(fromRoot("examples/zh-product-walkthrough.md"), "utf8")));
  const kinds = plan.slides.map((slide) => slide.kind);
  assert.equal(kinds[0], "title");
  assert.ok(kinds.includes("agenda"));
  assert.ok(kinds.includes("section"));
  assert.ok(kinds.includes("compare"));
  assert.ok(kinds.includes("stats"));
  assert.ok(kinds.includes("quote"));
  assert.equal(kinds.at(-1), "closing");
  assert.equal(plan.lang, "zh");
});

test("English talk plans a comparison and a quote", () => {
  const plan = planDeck(parseInput(fs.readFileSync(fromRoot("examples/en-talk-outline.md"), "utf8")));
  const kinds = plan.slides.map((slide) => slide.kind);
  assert.ok(kinds.includes("compare"));
  assert.ok(kinds.includes("twocol") || kinds.includes("compare"));
  assert.ok(kinds.includes("quote"));
  assert.equal(plan.lang, "en");
});

test("article without relying on a paid API still becomes a deck", () => {
  const plan = planDeck(parseInput(fs.readFileSync(fromRoot("examples/en-article.md"), "utf8")));
  assert.ok(plan.slides.length >= 8);
  assert.equal(plan.slides[0].kind, "title");
});
