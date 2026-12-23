export const STYLES = {
  lecture: {
    id: "lecture",
    label: "Lecture",
    summary: "Classroom serif, numbered agenda, calm paper ground",
  },
  keynote: {
    id: "keynote",
    label: "Keynote",
    summary: "Dark stage, oversized titles, thin gold rules",
  },
  swiss: {
    id: "swiss",
    label: "Swiss",
    summary: "Strict grid, red index numbers, black rules",
  },
  blueprint: {
    id: "blueprint",
    label: "Blueprint",
    summary: "Engineering sheet, cyan grid, technical labels",
  },
  editorial: {
    id: "editorial",
    label: "Editorial",
    summary: "Magazine masthead, serif titles, pull quotes",
  },
  terminal: {
    id: "terminal",
    label: "Terminal",
    summary: "Window chrome, monospace, command-line rhythm",
  },
  ink: {
    id: "ink",
    label: "Ink",
    summary: "Rice paper, WenKai titles, vermillion seal",
  },
  studio: {
    id: "studio",
    label: "Studio",
    summary: "Product walkthrough cards and metric tiles",
  },
  split: {
    id: "split",
    label: "Split",
    summary: "Two-tone panels that use the full slide width",
  },
};

export const STYLE_IDS = Object.keys(STYLES);

export function resolveStyle(name) {
  const id = String(name || "lecture").trim().toLowerCase();
  if (!STYLES[id]) {
    throw new Error(`Unknown style "${name}". Use one of: ${STYLE_IDS.join(", ")}`);
  }
  return id;
}
