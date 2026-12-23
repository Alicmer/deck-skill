import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderDeck, writeHero } from "../src/render.js";

const jobs = [
  { file: "examples/zh-class-notes.md", style: "lecture" },
  { file: "examples/en-talk-outline.md", style: "keynote" },
  { file: "examples/en-talk-outline.md", style: "swiss" },
  { file: "examples/en-article.md", style: "blueprint" },
  { file: "examples/en-article.md", style: "editorial" },
  { file: "examples/zh-class-notes.md", style: "terminal" },
  { file: "examples/zh-class-notes.md", style: "ink" },
  { file: "examples/zh-product-walkthrough.md", style: "studio" },
  { file: "examples/zh-product-walkthrough.md", style: "split" },
];

const galleryDir = fromRoot("docs/gallery");
fs.mkdirSync(galleryDir, { recursive: true });
const rows = [];

for (const job of jobs) {
  const name = `${job.style} · ${path.basename(job.file, ".md")}`;
  const out = fromRoot("out/gallery", `${job.style}-${path.basename(job.file, ".md")}`);
  const result = await renderDeck({
    input: fromRoot(job.file),
    out,
    style: job.style,
    contact: true,
    pdf: false,
    strict: true,
  });
  const picks = [0, 2, 4, Math.min(5, result.files.length - 1)]
    .map((index) => result.files[index])
    .filter(Boolean);
  rows.push({ label: name, images: picks });
  if (job.style === "studio") {
    fs.copyFileSync(result.contactSheet, path.join(galleryDir, "contact-sheet.png"));
  }
  console.log(`gallery row  ${name}  ${result.files.length} slides`);
}

const titles = rows.map((row) => ({ label: row.label.split(" · ")[0], images: [row.images[0]] }));
await writeHero(
  [
    { label: "Nine title slides", images: titles.map((row) => row.images[0]) },
    { label: "Nine section slides", images: rows.map((row) => row.images[1]) },
  ],
  path.join(galleryDir, "hero.png")
);
await writeHero(rows, path.join(galleryDir, "styles.png"));
console.log("wrote docs/gallery/hero.png");
