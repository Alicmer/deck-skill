![deck-skill gallery of finished 16:9 slides](docs/gallery/hero.png)

# deck-skill

Turn a Markdown outline, talk notes, or a short article into a designed 16:9 slide deck. Each slide is a 1920×1080 PNG. The same command also writes a PDF of the whole deck and a contact-sheet PNG.

deck-skill is an Agent Skill plus a local renderer. It is built for talks, classes, and product walkthroughs: a title slide, section slides, content slides, a comparison or quote layout, and a closing slide. Rendering uses HTML, CSS, bundled fonts, and headless Chrome or Chromium. There is no paid API, and render time stays offline.

## Install

Install the agent skill:

```bash
npx skills add Alicmer/deck-skill
```

Clone the renderer and install its local dependency:

```bash
git clone https://github.com/Alicmer/deck-skill.git
cd deck-skill
npm install
```

Rendering needs Node.js 18+ and a local Chrome or Chromium. If the browser is not on the default path, set `CHROME_PATH`.

## Usage

Render one input:

```bash
node bin/deck-skill.js render examples/en-talk-outline.md --out out/en-talk --style keynote
node bin/deck-skill.js render examples/zh-class-notes.md --out out/zh-class --style lecture
```

Each output folder contains the slide PNGs, `deck.pdf`, `contact-sheet.png`, and `manifest.json`.

List styles:

```bash
node bin/deck-skill.js list
```

Generate the example decks:

```bash
npm run demo
```

Check that the examples render at the expected slide counts and PNG size:

```bash
npm test
npm run check
```

Rebuild the README gallery:

```bash
npm run gallery
```

## What you get

A finished deck is one horizontal series: shared margins, a recurring header, page numbers, and a reading order that can include:

- a title slide
- an agenda that uses the slide width
- section slides
- content slides, including two-column layouts
- big-number slides
- a comparison or quote slide
- a closing slide

Nine styles are included: `lecture`, `keynote`, `swiss`, `blueprint`, `editorial`, `terminal`, `ink`, `studio`, and `split`. They change layout, type, and chrome, not just color.

Chinese and English both render with bundled OFL fonts. The Chinese files are subsets covering GB2312, with system CJK fonts as fallback. License texts are in `fonts/licenses/`.

## Input

Write frontmatter plus `##` slides. See [references/input-format.md](references/input-format.md).

```markdown
---
title: Ship the decision, not the transcript
subtitle: A 15-minute team talk
style: keynote
lang: en
---

# Ship the decision, not the transcript

## Agenda
- Why meeting notes fail
- The one-page decision

## Compare: transcript and decision
::: left
Transcript
- Sorted by who spoke
:::
::: right
Decision page
- One sentence at the top
:::

## Thank you
Rewrite one meeting before Friday.
```

If the file has no `##` headings, the planner groups paragraphs into slides and still adds a title slide and a closing slide.

## Agent skill

`SKILL.md` tells Claude Code, Codex, Cursor, and other Agent Skills clients when to use the skill and how to render a deck.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — vertical Xiaohongshu slide sets from an outline or short article.
- [recap-skill](https://github.com/Alicmer/recap-skill) — year-in-review pages, long share images, and social cards.
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README banners, social preview cards, and launch drafts.

## License

Code is MIT. Fonts stay under the SIL Open Font License 1.1.

---

![deck-skill 完成幻灯片画廊](docs/gallery/hero.png)

# deck-skill

把一份 Markdown 提纲、演讲笔记或短文，生成一套设计过的 16:9 幻灯片。每页导出为 1920×1080 的 PNG。同一条命令还会写出整套 PDF，以及一张包含全部页面的联系表。

deck-skill 是 Agent Skill 加本地渲染器，面向演讲、课堂和产品走查：封面、章节页、内容页、对照或引用页，以及收束页。渲染使用 HTML、CSS、内置字体和本机 Chrome 或 Chromium。不调用付费 API，渲染时也不访问网络。

## 安装

安装 Agent Skill：

```bash
npx skills add Alicmer/deck-skill
```

克隆渲染器并安装本地依赖：

```bash
git clone https://github.com/Alicmer/deck-skill.git
cd deck-skill
npm install
```

渲染需要 Node.js 18+，以及本机的 Chrome 或 Chromium。如果浏览器不在默认路径，请设置 `CHROME_PATH`。

## 用法

渲染单个输入：

```bash
node bin/deck-skill.js render examples/zh-class-notes.md --out out/zh-class --style lecture
node bin/deck-skill.js render examples/en-talk-outline.md --out out/en-talk --style keynote
```

每个输出目录包含幻灯片 PNG、`deck.pdf`、`contact-sheet.png` 和 `manifest.json`。

列出风格：

```bash
node bin/deck-skill.js list
```

生成示例幻灯片：

```bash
npm run demo
```

检查示例的页数和 PNG 尺寸：

```bash
npm test
npm run check
```

重新生成 README 画廊：

```bash
npm run gallery
```

## 你会得到什么

一套完成的幻灯片是同一系列：统一边距、重复页眉、页码，阅读顺序可以包括封面、横向议程、章节页、两栏内容、大数字、对照或引用，以及收束页。

内置九种风格：`lecture`、`keynote`、`swiss`、`blueprint`、`editorial`、`terminal`、`ink`、`studio`、`split`。它们改变的是版式、字体和页眉页脚，而不只是换色。

中文和英文都使用可再分发的 OFL 字体。中文字体是覆盖 GB2312 的子集，缺字时回退到系统中文字体。许可证在 `fonts/licenses/`。

## 输入

使用 frontmatter 和 `##` 分页。详见 [references/input-format.md](references/input-format.md)。

如果文件没有 `##` 标题，规划器会把段落编成幻灯片，并补上封面和收束页。

## Agent Skill

`SKILL.md` 告诉 Claude Code、Codex、Cursor 以及其他 Agent Skills 客户端何时使用这个技能，以及如何渲染整套幻灯片。

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 小红书、抖音、B 站和微信的单张中文封面与海报。
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — 把提纲或短文做成竖版小红书图文。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 年度回顾页面、长图和社交卡片。
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README 横幅、社交预览卡片和发布草稿。

## 许可证

代码使用 MIT。字体仍遵循 SIL Open Font License 1.1。
