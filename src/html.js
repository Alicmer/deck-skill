import fs from "node:fs";
import { fontFaceCss, pathToFileUrl } from "./fonts.js";
import { inlineHtml, escapeHtml } from "./parse.js";
import { fromRoot } from "./paths.js";

const CSS = fs.readFileSync(fromRoot("src", "styles.css"), "utf8");

export function renderSlideHtml({ plan, slide, index, total, style }) {
  const lang = plan.lang;
  const n = String(index + 1).padStart(2, "0");
  const of = String(total).padStart(2, "0");
  return `<!doctype html>
<html lang="${lang === "zh" ? "zh-CN" : "en"}" data-style="${escapeHtml(style)}" data-kind="${escapeHtml(slide.kind)}">
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    ${CSS}
  </style>
</head>
<body>
  <article class="slide" data-style="${escapeHtml(style)}" data-kind="${escapeHtml(slide.kind)}" data-lang="${escapeHtml(lang)}">
    ${decor(style, slide, n)}
    <header class="top">
      <span class="series">${escapeHtml(plan.series || plan.title)}</span>
      <span class="kicker">${escapeHtml(slide.kind === "title" ? plan.kicker || labelFor(slide.kind, lang) : labelFor(slide.kind, lang))}</span>
    </header>
    <div class="fit">
      ${bodyFor(slide, plan, n)}
    </div>
    <footer class="bottom">
      <span class="author">${escapeHtml(plan.author || "")}</span>
      <span class="page">${n} / ${of}</span>
    </footer>
  </article>
  <script>${fitScript()}</script>
</body>
</html>`;
}

export function renderDeckHtml({ plan, style, slidesHtml }) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    ${CSS}
    @page { size: 1920px 1080px; margin: 0; }
    html, body { margin: 0 !important; padding: 0 !important; width: auto !important; height: auto !important; overflow: visible !important; background: #fff; }
    .print-page { width: 1920px; height: 1080px; page-break-after: always; break-after: page; overflow: hidden; }
    .print-page:last-child { page-break-after: auto; break-after: auto; }
  </style>
</head>
<body>
  ${slidesHtml
    .map(
      (item) =>
        `<section class="print-page" data-style="${escapeHtml(style)}" style="${escapeHtml(item.rootStyle || "")}">${extractSlide(item.html || item)}</section>`
    )
    .join("\n")}
  <script>
    document.fonts.ready.then(() => { document.documentElement.dataset.ready = "1"; });
  </script>
</body>
</html>`;
}

export function renderContactHtml({ title, images }) {
  const cols = images.length <= 6 ? 3 : 4;
  const thumbW = 420;
  const thumbH = 236;
  const gap = 20;
  const pad = 36;
  const width = pad * 2 + cols * thumbW + (cols - 1) * gap;
  const rows = Math.ceil(images.length / cols);
  const height = 92 + pad + rows * (thumbH + 28) + (rows - 1) * gap;
  const cards = images
    .map((file, index) => {
      const src = pathToFileUrl(file);
      return `<figure><img src="${src}" alt=""><figcaption>${String(index + 1).padStart(2, "0")}</figcaption></figure>`;
    })
    .join("");
  return {
    width,
    height,
    html: `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    html, body { margin: 0; background: #161616; color: #f3f0e8; font-family: "Outfit", "Noto Sans SC", sans-serif; }
    .sheet { width: ${width}px; min-height: ${height}px; padding: 28px ${pad}px ${pad}px; box-sizing: border-box; }
    h1 { margin: 0 0 18px; font-size: 22px; font-weight: 600; letter-spacing: 0.04em; }
    .grid { display: grid; grid-template-columns: repeat(${cols}, ${thumbW}px); gap: ${gap}px; }
    figure { margin: 0; }
    img { width: ${thumbW}px; height: ${thumbH}px; object-fit: cover; display: block; background: #000; }
    figcaption { margin-top: 6px; font-size: 13px; opacity: 0.7; }
  </style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(title)}</h1>
    <div class="grid">${cards}</div>
  </div>
  <script>document.fonts.ready.then(() => { document.documentElement.dataset.ready = "1"; });</script>
</body>
</html>`,
  };
}

export function renderHeroHtml(rows) {
  const cells = rows
    .map((row) => {
      const slides = row.images
        .map((file) => `<img src="${pathToFileUrl(file)}" alt="">`)
        .join("");
      const cols = row.images.length === 4 ? 4 : 3;
      return `<section>
        <h2>${escapeHtml(row.label)}</h2>
        <div class="row" style="grid-template-columns: repeat(${cols}, 1fr)">${slides}</div>
      </section>`;
    })
    .join("");
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${fontFaceCss()}
    html, body { margin: 0; background: #111214; color: #f4f0e6; font-family: "Outfit", "Noto Sans SC", sans-serif; }
    .hero { width: 1920px; padding: 36px 36px 40px; box-sizing: border-box; }
    h1 { margin: 0 0 8px; font-size: 36px; font-weight: 600; }
    p { margin: 0 0 24px; color: #b9b3a6; font-size: 18px; }
    h2 { margin: 0 0 10px; font-size: 15px; letter-spacing: 0.12em; text-transform: uppercase; color: #d7c7a3; }
    section { margin-bottom: 22px; }
    .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; background: #000; }
  </style>
</head>
<body>
  <div class="hero">
    <h1>deck-skill</h1>
    <p>16:9 presentation slides for talks, classes, and product walkthroughs</p>
    ${cells}
  </div>
  <script>document.fonts.ready.then(() => { document.documentElement.dataset.ready = "1"; });</script>
</body>
</html>`;
}

function extractSlide(html) {
  const match = /<article[\s\S]*<\/article>/.exec(html);
  return match ? match[0] : "";
}

function bodyFor(slide, plan, n) {
  switch (slide.kind) {
    case "title":
      return `<div class="title-block">
        <aside class="title-side">
          <p class="eyebrow">${escapeHtml(plan.kicker || (plan.lang === "zh" ? "演示文稿" : "Presentation"))}</p>
          <p class="title-index">${n}</p>
          <p class="byline">${escapeHtml([plan.author, plan.series].filter(Boolean).join("  ·  "))}</p>
        </aside>
        <div class="title-main">
          <p class="title-kicker">${escapeHtml(plan.kicker || (plan.lang === "zh" ? "演示文稿" : "Presentation"))}</p>
          <h1>${inlineHtml(slide.title)}</h1>
          ${slide.subtitle ? `<p class="subtitle">${inlineHtml(slide.subtitle)}</p>` : ""}
        </div>
      </div>`;
    case "section":
      return `<div class="section-block">
        <p class="index">${n}</p>
        <div class="section-main">
          <h1>${inlineHtml(slide.title)}</h1>
          ${slide.subtitle ? `<p class="subtitle">${inlineHtml(slide.subtitle)}</p>` : ""}
        </div>
      </div>`;
    case "agenda":
      return `<div class="agenda-block">
        <h2>${inlineHtml(slide.title)}</h2>
        <ol class="agenda">${agendaItems(slide)}</ol>
      </div>`;
    case "stats":
      return `<div class="stats-block">
        <h2>${inlineHtml(slide.title)}</h2>
        ${paragraphs(slide.blocks)}
        <div class="stats">${(slide.stats || [])
          .map(
            (stat) => `<div class="stat"><b>${inlineHtml(stat.value)}</b><span>${inlineHtml(stat.label)}</span></div>`
          )
          .join("")}</div>
      </div>`;
    case "quote":
      return `<div class="quote-block">
        <p class="mark">“</p>
        <blockquote>${inlineHtml(slide.quote)}</blockquote>
        ${slide.cite ? `<p class="cite">${inlineHtml(slide.cite)}</p>` : ""}
      </div>`;
    case "compare":
    case "twocol":
      return `<div class="split-block">
        <h2>${inlineHtml(slide.title)}</h2>
        <div class="cols">
          <section class="col left">${columnHtml(slide.left, "01")}</section>
          <section class="col right">${columnHtml(slide.right, "02")}</section>
        </div>
      </div>`;
    case "closing":
      return `<div class="close-block">
        <h1>${inlineHtml(slide.title)}</h1>
        ${slide.subtitle ? `<p class="subtitle">${inlineHtml(slide.subtitle)}</p>` : ""}
        ${blocksHtml(slide.blocks)}
      </div>`;
    default:
      return `<div class="content-block">
        <h2>${inlineHtml(slide.title)}</h2>
        ${blocksHtml(slide.blocks)}
      </div>`;
  }
}

function agendaItems(slide) {
  const items = [];
  for (const block of slide.blocks || []) {
    if (block.items) items.push(...block.items);
    else if (block.text) items.push(block.text);
  }
  return items
    .slice(0, 6)
    .map((item, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><b>${inlineHtml(item)}</b></li>`)
    .join("");
}

function columnHtml(column, index) {
  return `<div class="col-head"><span class="col-index">${index}</span><h3>${inlineHtml(column?.name || "")}</h3></div><div class="col-body">${blocksHtml(column?.blocks || [])}</div>`;
}

function paragraphs(blocks) {
  return (blocks || [])
    .filter((block) => block.type === "p")
    .map((block) => `<p>${inlineHtml(block.text)}</p>`)
    .join("");
}

function blocksHtml(blocks) {
  return (blocks || [])
    .map((block) => {
      if (block.type === "p") return `<p>${inlineHtml(block.text)}</p>`;
      if (block.type === "quote") {
        return `<blockquote>${inlineHtml(block.text)}${block.cite ? `<cite>${inlineHtml(block.cite)}</cite>` : ""}</blockquote>`;
      }
      if (block.type === "ul" || block.type === "ol") {
        const tag = block.type === "ol" ? "ol" : "ul";
        return `<${tag}>${block.items
          .map((item, index) => `<li><em class="n">${String(index + 1).padStart(2, "0")}</em><div class="copy">${bulletHtml(item)}</div></li>`)
          .join("")}</${tag}>`;
      }
      return "";
    })
    .join("");
}

function bulletHtml(item) {
  const pair = /^(.+?)\s+[—–-]{2}\s+(.+)$/.exec(item) || /^(.+?)\s+[|｜]\s+(.+)$/.exec(item);
  if (pair) return `<strong>${inlineHtml(pair[1])}</strong><span>${inlineHtml(pair[2])}</span>`;
  return inlineHtml(item);
}

function labelFor(kind, lang) {
  const zh = {
    title: "封面",
    section: "章节",
    agenda: "议程",
    content: "内容",
    twocol: "两栏",
    compare: "对照",
    quote: "引用",
    stats: "数字",
    closing: "收束",
  };
  const en = {
    title: "Title",
    section: "Section",
    agenda: "Agenda",
    content: "Content",
    twocol: "Columns",
    compare: "Compare",
    quote: "Quote",
    stats: "Numbers",
    closing: "Close",
  };
  return (lang === "zh" ? zh : en)[kind] || kind;
}

function decor(style, slide, n) {
  return `<div class="decor" aria-hidden="true"><i class="d1"></i><i class="d2"></i><i class="d3"></i><b>${escapeHtml(n)}</b></div>`;
}

function fitScript() {
  return `
    const ready = async () => {
      await document.fonts.ready;
      const slide = document.querySelector(".slide");
      const title = slide.querySelector("h1, h2");
      let fit = 1;
      const overflow = () => {
        if (slide.scrollHeight > slide.clientHeight + 2) return true;
        if (slide.scrollWidth > slide.clientWidth + 2) return true;
        const nodes = slide.querySelectorAll("h1,h2,h3,p,li,blockquote,.stat b,.subtitle");
        for (const node of nodes) {
          if (node.scrollWidth > node.clientWidth + 3) return true;
        }
        const fitBox = slide.querySelector(".fit");
        if (fitBox && fitBox.scrollHeight > fitBox.clientHeight + 3) return true;
        return false;
      };
      while (overflow() && fit > 0.62) {
        fit = Math.round((fit - 0.03) * 100) / 100;
        document.documentElement.style.setProperty("--fit", String(fit));
      }
      if (title) {
        let size = parseFloat(getComputedStyle(title).fontSize);
        while (title.scrollWidth > title.clientWidth + 2 && size > 36) {
          size -= 2;
          title.style.fontSize = size + "px";
        }
      }
      document.documentElement.dataset.fit = String(fit);
      document.documentElement.dataset.overflow = overflow() ? "1" : "0";
      document.documentElement.dataset.ready = "1";
    };
    ready();
  `;
}
