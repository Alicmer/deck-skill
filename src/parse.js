const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;

export function parseInput(raw) {
  const text = String(raw || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const { meta, body } = splitFrontmatter(text);
  const sections = parseSections(body);

  let title = meta.title || "";
  let lead = [];
  let content = sections;

  if (sections[0] && sections[0].level === 1) {
    title = title || sections[0].title;
    lead = sections[0].blocks;
    content = sections.slice(1);
  } else if (!title && sections[0]?.title) {
    title = sections[0].title;
  }

  if (!title) {
    title = firstPlainText(sections) || "Untitled deck";
  }

  return {
    meta,
    title,
    subtitle: meta.subtitle || firstParagraph(lead) || "",
    kicker: meta.kicker || "",
    author: meta.author || "",
    series: meta.series || meta.kicker || "",
    lang: detectLang(meta.lang, `${title} ${body}`),
    lead,
    sections: content.filter((section) => section.title || section.blocks.length),
    rawBody: body,
  };
}

function parseSections(body) {
  const lines = body.split("\n");
  const sections = [];
  let current = { title: "", blocks: [], level: 1, kindHint: "" };
  let paragraph = [];
  let list = null;
  let quote = [];
  let fence = null;

  const flushParagraph = () => {
    const joined = paragraph.join(" ").trim();
    paragraph = [];
    if (joined) current.blocks.push({ type: "p", text: joined });
  };

  const flushList = () => {
    if (list && list.items.length) current.blocks.push(list);
    list = null;
  };

  const flushQuote = () => {
    if (!quote.length) return;
    const text = quote.join(" ").trim();
    quote = [];
    if (!text) return;
    const attr = /^(.*)\s+[—–-]\s+(.+)$/.exec(text);
    if (attr && attr[1].length > 8) {
      current.blocks.push({ type: "quote", text: attr[1].trim(), cite: attr[2].trim() });
    } else {
      current.blocks.push({ type: "quote", text, cite: "" });
    }
  };

  const flushFence = () => {
    if (!fence) return;
    const blocks = parseSections(fence.lines.join("\n")).flatMap((section) => {
      const out = [];
      if (section.title) out.push({ type: "p", text: section.title });
      out.push(...section.blocks);
      return out;
    });
    current.blocks.push({ type: "column", name: fence.name, blocks });
    fence = null;
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
    flushFence();
  };

  const flushSection = () => {
    flushAll();
    if (current.title || current.blocks.length) sections.push(current);
  };

  for (const line of lines) {
    const fenceOpen = /^:::\s*([A-Za-z0-9_-]+)?\s*$/.exec(line);
    if (fenceOpen) {
      if (fence) {
        flushFence();
      } else {
        flushParagraph();
        flushList();
        flushQuote();
        fence = { name: (fenceOpen[1] || "block").toLowerCase(), lines: [] };
      }
      continue;
    }
    if (fence) {
      fence.lines.push(line);
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushSection();
      const title = heading[2].trim();
      current = {
        title,
        blocks: [],
        level: heading[1].length,
        kindHint: heading[1].length === 3 ? "sub" : "",
      };
      continue;
    }

    if (/^\s*$/.test(line)) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(line);
    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1].trim());
      continue;
    }
    flushQuote();

    const unordered = /^\s*[-*+]\s+(.+)$/.exec(line);
    if (unordered) {
      flushParagraph();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(unordered[1].trim());
      continue;
    }

    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (ordered) {
      flushParagraph();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(ordered[1].trim());
      continue;
    }

    flushList();
    paragraph.push(line.trim());
  }

  flushSection();
  return sections;
}

function splitFrontmatter(text) {
  const match = FRONTMATTER.exec(text);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  for (const line of match[1].split("\n")) {
    const pair = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    meta[pair[1].trim()] = stripQuotes(pair[2].trim());
  }
  return { meta, body: text.slice(match[0].length) };
}

function stripQuotes(value) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function firstParagraph(blocks) {
  const block = (blocks || []).find((item) => item.type === "p");
  return block ? block.text : "";
}

function firstPlainText(sections) {
  for (const section of sections) {
    if (section.title) return section.title;
    const paragraph = firstParagraph(section.blocks);
    if (paragraph) return clip(paragraph, 42);
  }
  return "";
}

function detectLang(explicit, text) {
  if (explicit) {
    const value = String(explicit).toLowerCase();
    if (value.startsWith("zh")) return "zh";
    if (value.startsWith("en")) return "en";
  }
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return cjk > latin * 0.3 ? "zh" : "en";
}

function clip(text, max) {
  const value = text.replace(/\s+/g, " ").trim();
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function inlineHtml(value) {
  let html = escapeHtml(value);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return html;
}
