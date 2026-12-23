import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderDeck } from "../src/render.js";

const jobs = [
  ["examples/zh-product-walkthrough.md", "zh-product-walkthrough"],
  ["examples/zh-class-notes.md", "zh-class-notes"],
  ["examples/en-talk-outline.md", "en-talk-outline"],
  ["examples/en-article.md", "en-article"],
];

for (const [file, name] of jobs) {
  const result = await renderDeck({
    input: fromRoot(file),
    out: fromRoot("out/demo", name),
    contact: true,
    pdf: true,
    strict: true,
  });
  console.log(`${name}: ${result.files.length} slides -> ${path.relative(fromRoot(), result.outDir)}`);
}
