import fs from "node:fs";
import path from "node:path";
import { renderDeck } from "./render.js";
import { STYLE_IDS, STYLES } from "./styles.js";

export async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "-h" || command === "--help") {
    printHelp();
    return;
  }
  if (command === "list" || command === "styles") {
    for (const id of STYLE_IDS) {
      console.log(`${id.padEnd(12)} ${STYLES[id].summary}`);
    }
    return;
  }
  if (command !== "render") {
    throw new Error(`Unknown command "${command}". Use render, list, or styles.`);
  }

  const options = parseArgs(rest);
  if (!options.input) throw new Error("Pass a Markdown file: deck-skill render notes.md --out out/deck");
  const result = await renderDeck({
    input: options.input,
    out: options.out,
    style: options.style,
    contact: options.contact,
    pdf: options.pdf,
    strict: options.strict,
  });
  console.log(`Wrote ${result.files.length} slides to ${result.outDir}`);
  if (result.pdf) console.log(`PDF  ${result.pdf}`);
  if (result.contactSheet) console.log(`Sheet  ${result.contactSheet}`);
  for (const warning of result.manifest.warnings) console.warn(`warn  ${warning}`);
}

function parseArgs(argv) {
  const options = { contact: true, pdf: true, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "-o") options.out = argv[++i];
    else if (arg === "--style" || arg === "-s") options.style = argv[++i];
    else if (arg === "--no-contact") options.contact = false;
    else if (arg === "--no-pdf") options.pdf = false;
    else if (arg === "--strict") options.strict = true;
    else if (arg.startsWith("-")) throw new Error(`Unknown option ${arg}`);
    else if (!options.input) options.input = path.resolve(arg);
    else throw new Error(`Unexpected argument ${arg}`);
  }
  return options;
}

function printHelp() {
  console.log(`deck-skill — local 16:9 slide decks

Usage:
  node bin/deck-skill.js render <input.md> [--style lecture] [--out out/deck]
  node bin/deck-skill.js list

Styles:
  ${STYLE_IDS.join(", ")}
`);
}

export function readInput(file) {
  return fs.readFileSync(file, "utf8");
}
