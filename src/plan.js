const SECTION_RE =
  /^(section|part|chapter|module|章节|第[一二三四五六七八九十0-9]+[章节部分]|模块)(?:\b|[:：\s-]|$)/i;
const AGENDA_RE = /^(agenda|outline|contents|议程|目录|提纲|大纲)(?:\b|$|[:：\s])/i;
const COMPARE_RE = /(compare|comparison|versus|\bvs\.?\b|对比|比较|对照)/i;
const QUOTE_RE = /^(quote|quotation|引用|金句|一句)/i;
const STATS_RE = /^(stats|numbers|metrics|数字|指标|数据)(?:\b|$|[:：\s])/i;
const CLOSE_RE =
  /(thanks|thank you|closing|close|q\s*&\s*a|谢谢|感谢|收束|结语|结束|下一步|next steps)/i;
const TWOCOL_RE = /^(two columns?|columns|两栏|双栏)(?:\b|$|[:：\s])/i;

export function planDeck(doc) {
  const lang = doc.lang;
  const slides = [];

  slides.push({
    kind: "title",
    title: doc.title,
    subtitle: doc.subtitle,
    kicker: doc.kicker,
    author: doc.author,
    blocks: [],
  });

  const source = doc.sections.length ? doc.sections : autoSections(doc);
  const planned = [];

  for (const section of source) {
    planned.push(...expandSection(section, lang));
  }

  if (!planned.length) {
    planned.push({
      kind: "content",
      title: lang === "zh" ? "要点" : "Notes",
      blocks: doc.lead.length ? doc.lead : [{ type: "p", text: doc.subtitle || doc.title }],
    });
  }

  const hasAgenda = planned.some((slide) => slide.kind === "agenda");
  if (!hasAgenda && planned.length >= 4) {
    const items = planned
      .filter((slide) => slide.kind !== "section" && slide.kind !== "closing")
      .map((slide) => slide.title)
      .filter(Boolean)
      .slice(0, 6);
    if (items.length >= 3) {
      planned.unshift({
        kind: "agenda",
        title: lang === "zh" ? "议程" : "Agenda",
        blocks: [{ type: "ul", items }],
      });
    }
  }

  const last = planned[planned.length - 1];
  if (!last || last.kind !== "closing") {
    planned.push({
      kind: "closing",
      title: lang === "zh" ? "谢谢" : "Thank you",
      blocks: last?.kind === "content" && CLOSE_RE.test(last.title) ? last.blocks : [],
    });
  }

  slides.push(...planned);
  return {
    title: doc.title,
    subtitle: doc.subtitle,
    kicker: doc.kicker,
    author: doc.author,
    series: doc.series || doc.kicker || doc.title,
    lang,
    slides,
  };
}

function autoSections(doc) {
  const blocks = [...doc.lead];
  if (!blocks.length && doc.rawBody) {
    const paragraphs = doc.rawBody
      .split(/\n{2,}/)
      .map((part) => part.replace(/^#+\s+/, "").trim())
      .filter(Boolean);
    for (const paragraph of paragraphs) {
      if (paragraph === doc.title) continue;
      blocks.push({ type: "p", text: paragraph.replace(/\n/g, " ") });
    }
  }

  const sections = [];
  let bucket = [];
  const flush = () => {
    if (!bucket.length) return;
    const title = clipTitle(bucket[0], doc.lang);
    sections.push({ title, blocks: bucket, level: 2, kindHint: "" });
    bucket = [];
  };

  for (const block of blocks) {
    bucket.push(block);
    const bullets = bucket.reduce((sum, item) => sum + (item.items ? item.items.length : 1), 0);
    if (bullets >= 4) flush();
  }
  flush();
  return sections;
}

function expandSection(section, lang) {
  const kind = inferKind(section);
  const slide = normalizeSlide(section, kind, lang);
  if (kind === "content" || kind === "agenda") {
    return splitIfNeeded(slide, lang);
  }
  return [slide];
}

function inferKind(section) {
  const title = section.title || "";
  const columns = section.blocks.filter((block) => block.type === "column");
  const quotes = section.blocks.filter((block) => block.type === "quote");
  const lists = section.blocks.filter((block) => block.type === "ul" || block.type === "ol");
  const stats = lists.flatMap((list) => list.items).filter(isStatItem);

  if (SECTION_RE.test(title) || /^§/.test(title)) return "section";
  if (AGENDA_RE.test(title)) return "agenda";
  if (CLOSE_RE.test(title)) return "closing";
  const listItems = lists.flatMap((list) => list.items);
  if (STATS_RE.test(title) || (stats.length >= 2 && stats.length === listItems.length && listItems.every(isStatItem))) {
    return "stats";
  }
  if (QUOTE_RE.test(title) || (quotes.length && section.blocks.every((block) => block.type === "quote" || block.type === "p"))) {
    if (quotes.length) return "quote";
  }
  if (COMPARE_RE.test(title) && columns.length >= 2) return "compare";
  if (TWOCOL_RE.test(title) || columns.length >= 2) return COMPARE_RE.test(title) ? "compare" : "twocol";
  if (columns.length >= 2) return "twocol";
  return "content";
}

function normalizeSlide(section, kind, lang) {
  const columns = section.blocks.filter((block) => block.type === "column");
  const rest = section.blocks.filter((block) => block.type !== "column");
  const title = cleanTitle(section.title, kind);

  if (kind === "stats") {
    const items = [];
    for (const block of section.blocks) {
      if (block.items) {
        for (const item of block.items) {
          const parsed = parseStat(item);
          items.push(parsed || { value: item, label: "" });
        }
      }
    }
    return { kind, title, blocks: rest.filter((block) => block.type === "p"), stats: items.slice(0, 4) };
  }

  if (kind === "quote") {
    const quote = section.blocks.find((block) => block.type === "quote") || {
      type: "quote",
      text: firstText(section) || title,
      cite: "",
    };
    return { kind, title, quote: quote.text, cite: quote.cite || "", blocks: [] };
  }

  if (kind === "compare" || kind === "twocol") {
    const left = columns[0] || { name: lang === "zh" ? "左侧" : "Left", blocks: rest.slice(0, Math.ceil(rest.length / 2)) };
    const right = columns[1] || { name: lang === "zh" ? "右侧" : "Right", blocks: rest.slice(Math.ceil(rest.length / 2)) };
    return {
      kind,
      title,
      left: liftColumn(left, lang, 0),
      right: liftColumn(right, lang, 1),
      blocks: [],
    };
  }

  if (kind === "section") {
    return {
      kind,
      title,
      subtitle: firstText({ blocks: rest }) || "",
      blocks: rest,
    };
  }

  if (kind === "closing") {
    return {
      kind,
      title: title || (lang === "zh" ? "谢谢" : "Thank you"),
      subtitle: "",
      blocks: rest,
    };
  }

  return { kind, title, blocks: rest };
}

function splitIfNeeded(slide, lang) {
  const items = [];
  const other = [];
  for (const block of slide.blocks) {
    if (block.items) items.push(...block.items.map((text) => ({ type: block.type, text })));
    else other.push(block);
  }

  if (items.length <= 6 && other.length <= 3) return [slide];

  if (items.length > 6) {
    const slides = [];
    for (let i = 0; i < items.length; i += 5) {
      const chunk = items.slice(i, i + 5);
      slides.push({
        kind: slide.kind,
        title: i === 0 ? slide.title : `${slide.title}${lang === "zh" ? "（续）" : " (cont.)"}`,
        blocks: [
          ...(i === 0 ? other : []),
          { type: chunk[0].type, items: chunk.map((item) => item.text) },
        ],
      });
    }
    return slides;
  }

  return [slide];
}

function cleanTitle(title, kind) {
  let value = String(title || "").trim();
  if (kind === "section") {
    value = value.replace(/^(section|part|chapter|module|章节|第[一二三四五六七八九十0-9]+[章节部分]|模块)\s*[:：\-]?\s*/i, "");
    value = value.replace(/^§\s*/, "");
  }
  return value;
}

function prettyColumn(name, lang, index) {
  const value = String(name || "").toLowerCase();
  if (!value || value === "left" || value === "block" || value === "column") {
    return index === 0 ? (lang === "zh" ? "这一侧" : "This side") : lang === "zh" ? "另一侧" : "That side";
  }
  if (value === "right") return lang === "zh" ? "另一侧" : "That side";
  return name;
}

function liftColumn(column, lang, index) {
  const blocks = [...(column.blocks || [])];
  let name = prettyColumn(column.name, lang, index);
  if (blocks[0]?.type === "p") {
    const text = blocks[0].text.trim();
    if (text.length <= 22 && !/[。.!？?]/.test(text)) {
      name = text;
      blocks.shift();
    }
  }
  return { name, blocks };
}

function isStatItem(item) {
  const parsed = parseStat(item);
  return Boolean(parsed && looksLikeMetric(parsed.value));
}

function parseStat(item) {
  const pipe = /^(.{1,16}?)\s*[|｜]\s*(.+)$/.exec(item);
  if (pipe) return { value: pipe[1].trim(), label: pipe[2].trim() };
  const dash = /^(.{1,16}?)\s+[—–-]{1,2}\s+(.+)$/.exec(item);
  if (dash) return { value: dash[1].trim(), label: dash[2].trim() };
  return null;
}

function looksLikeMetric(value) {
  return /[0-9０-９]/.test(value) || /[%％×xX倍]$/.test(value);
}

function firstText(section) {
  for (const block of section.blocks || []) {
    if (block.type === "p") return block.text;
    if (block.type === "quote") return block.text;
    if (block.items?.[0]) return block.items[0];
  }
  return "";
}

function clipTitle(block, lang) {
  const text = block.text || block.items?.[0] || (lang === "zh" ? "要点" : "Notes");
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= 28 ? clean : `${clean.slice(0, 27)}…`;
}
