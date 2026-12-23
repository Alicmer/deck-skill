import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { parseInput } from "../src/parse.js";
import { planDeck } from "../src/plan.js";
import { renderDeck, SLIDE_SIZE } from "../src/render.js";

const examples = [
  { file: "examples/zh-product-walkthrough.md", minSlides: 8 },
  { file: "examples/zh-class-notes.md", minSlides: 8 },
  { file: "examples/en-talk-outline.md", minSlides: 8 },
  { file: "examples/en-article.md", minSlides: 8 },
  { file: "examples/overflow-long-titles.md", minSlides: 5 },
];

const expectedCounts = {
  "examples/zh-product-walkthrough.md": 9,
  "examples/zh-class-notes.md": 8,
  "examples/en-talk-outline.md": 9,
  "examples/en-article.md": 8,
  "examples/overflow-long-titles.md": 5,
};

let failed = 0;

for (const example of examples) {
  const input = fromRoot(example.file);
  const plan = planDeck(parseInput(fs.readFileSync(input, "utf8")));
  if (plan.slides.length < example.minSlides) {
    console.error(`${example.file}: planned ${plan.slides.length} slides, expected at least ${example.minSlides}`);
    failed++;
    continue;
  }
  if (expectedCounts[example.file] && plan.slides.length !== expectedCounts[example.file]) {
    console.error(`${example.file}: planned ${plan.slides.length} slides, expected ${expectedCounts[example.file]}`);
    failed++;
    continue;
  }
  const kinds = new Set(plan.slides.map((slide) => slide.kind));
  for (const needed of ["title", "closing"]) {
    if (!kinds.has(needed)) {
      console.error(`${example.file}: missing ${needed} slide`);
      failed++;
    }
  }
  const out = fromRoot("out/check", path.basename(example.file, ".md"));
  try {
    const result = await renderDeck({
      input,
      out,
      contact: true,
      pdf: true,
      strict: true,
    });
    if (result.files.length !== plan.slides.length) {
      throw new Error(`rendered ${result.files.length} slides, planned ${plan.slides.length}`);
    }
    for (const file of result.files) {
      const size = pngSize(file);
      if (size.width !== SLIDE_SIZE.width || size.height !== SLIDE_SIZE.height) {
        throw new Error(`${path.basename(file)} is ${size.width}x${size.height}`);
      }
    }
    if (!result.contactSheet || !fs.existsSync(result.contactSheet)) {
      throw new Error("missing contact sheet");
    }
    if (!result.pdf || !fs.existsSync(result.pdf) || fs.statSync(result.pdf).size < 1000) {
      throw new Error("missing PDF");
    }
    const pages = pdfPages(result.pdf);
    if (pages !== result.files.length) {
      throw new Error(`PDF has ${pages} pages, expected ${result.files.length}`);
    }
    console.log(`ok  ${example.file}  ${result.files.length} slides  ${SLIDE_SIZE.width}x${SLIDE_SIZE.height}`);
  } catch (error) {
    failed++;
    console.error(`fail  ${example.file}  ${error.message}`);
  }
}

if (failed) {
  console.error(`${failed} example(s) failed`);
  process.exit(1);
}

console.log("all examples rendered");

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.toString("ascii", 1, 4) !== "PNG") throw new Error(`${file} is not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function pdfPages(file) {
  const text = fs.readFileSync(file).toString("latin1");
  return (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
}
