import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome } from "./chrome.js";
import { pathToFileUrl } from "./fonts.js";
import { renderContactHtml, renderDeckHtml, renderHeroHtml, renderSlideHtml } from "./html.js";
import { parseInput } from "./parse.js";
import { planDeck } from "./plan.js";
import { resolveStyle } from "./styles.js";

export const SLIDE_SIZE = { width: 1920, height: 1080 };

export async function renderDeck(options) {
  const raw = options.text ?? fs.readFileSync(options.input, "utf8");
  const doc = parseInput(raw);
  const plan = planDeck(doc);
  const style = resolveStyle(options.style || doc.meta.style || defaultStyle(plan.lang));
  const outDir = path.resolve(options.out || path.join("out", slug(plan.title)));
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deck-skill-"));
  const browser = await launchBrowser();
  const files = [];
  const fitted = [];
  const warnings = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ ...SLIDE_SIZE, deviceScaleFactor: 1 });

    for (let i = 0; i < plan.slides.length; i++) {
      const slide = plan.slides[i];
      const html = renderSlideHtml({
        plan,
        slide,
        index: i,
        total: plan.slides.length,
        style,
      });
      const htmlPath = path.join(tmp, `${String(i + 1).padStart(2, "0")}.html`);
      fs.writeFileSync(htmlPath, html);
      await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
      await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.dataset.overflow,
        fit: document.documentElement.dataset.fit,
        html: document.querySelector(".slide").outerHTML,
        rootStyle: document.documentElement.getAttribute("style") || "",
      }));
      if (state.overflow === "1") {
        warnings.push(`Slide ${i + 1} still overflows after fitting.`);
      }
      fitted.push(state);
      const filename = slideFilename(slide, i);
      const pngPath = path.join(outDir, filename);
      await page.screenshot({
        path: pngPath,
        type: "png",
        clip: { x: 0, y: 0, width: SLIDE_SIZE.width, height: SLIDE_SIZE.height },
      });
      files.push(pngPath);
    }

    let pdfPath = null;
    if (options.pdf !== false) {
      pdfPath = path.join(outDir, "deck.pdf");
      await writePdf(page, { plan, style, fitted, pdfPath, tmp });
    }

    let contactSheet = null;
    if (options.contact !== false) {
      contactSheet = path.join(outDir, "contact-sheet.png");
      await writeContactSheet(page, {
        title: `${plan.title}  ·  ${style}`,
        images: files,
        outPath: contactSheet,
      });
    }

    const manifest = {
      title: plan.title,
      style,
      lang: plan.lang,
      width: SLIDE_SIZE.width,
      height: SLIDE_SIZE.height,
      slides: plan.slides.map((slide, index) => ({
        index: index + 1,
        kind: slide.kind,
        title: slide.title,
        file: path.basename(files[index]),
      })),
      warnings,
    };
    fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    if (warnings.length && options.strict) {
      throw new Error(warnings.join(" "));
    }
    return { outDir, files, contactSheet, pdf: pdfPath, manifest, plan, style };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export async function writeHero(rows, outPath) {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    const html = renderHeroHtml(rows);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const htmlPath = path.join(path.dirname(outPath), ".hero.html");
    fs.writeFileSync(htmlPath, html);
    await page.setViewport({ width: 1920, height: 1600, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
    const height = await page.evaluate(() => Math.ceil(document.querySelector(".hero").getBoundingClientRect().height));
    await page.setViewport({ width: 1920, height, deviceScaleFactor: 1 });
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: 1920, height } });
    fs.rmSync(htmlPath, { force: true });
  } finally {
    await browser.close();
  }
}

async function writePdf(page, { plan, style, fitted, pdfPath, tmp }) {
  const slidesHtml = fitted.map((state) => ({
    html: `<article-wrap>${state.html}</article-wrap>`,
    rootStyle: state.rootStyle,
  }));
  const html = renderDeckHtml({ plan, style, slidesHtml });
  const htmlPath = path.join(tmp, "deck-print.html");
  fs.writeFileSync(htmlPath, html);
  await page.setViewport({ ...SLIDE_SIZE, deviceScaleFactor: 1 });
  await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
  await page.pdf({
    path: pdfPath,
    width: "1920px",
    height: "1080px",
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    preferCSSPageSize: true,
  });
}

async function writeContactSheet(page, { title, images, outPath }) {
  const sheet = renderContactHtml({ title, images });
  const htmlPath = path.join(path.dirname(outPath), ".contact.html");
  fs.writeFileSync(htmlPath, sheet.html);
  await page.setViewport({ width: sheet.width, height: sheet.height, deviceScaleFactor: 1 });
  await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
  await page.screenshot({
    path: outPath,
    type: "png",
    clip: { x: 0, y: 0, width: sheet.width, height: sheet.height },
  });
  fs.rmSync(htmlPath, { force: true });
}

async function launchBrowser() {
  return puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--font-render-hinting=none",
      "--allow-file-access-from-files",
    ],
  });
}

function slideFilename(slide, index) {
  const n = String(index + 1).padStart(2, "0");
  if (slide.kind === "title") return `${n}-title.png`;
  if (slide.kind === "closing") return `${n}-close.png`;
  return `${n}-${slide.kind}.png`;
}

function defaultStyle(lang) {
  return lang === "zh" ? "ink" : "lecture";
}

function slug(title) {
  return (
    String(title)
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "deck"
  );
}
