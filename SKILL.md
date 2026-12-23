---
name: deck-skill
description: Turn a Markdown outline, talk notes, or a short article into a designed 16:9 slide deck. Renders title, section, content, comparison, quote, and closing slides locally as 1920×1080 PNGs, a PDF, and a contact sheet. Use when the user wants presentation slides for a talk, class, or product walkthrough, in Chinese or English.
license: MIT
compatibility: Requires Node.js 18+ and a local Chrome or Chromium. Rendering stays offline and does not call a paid API.
metadata:
  author: Alicmer
  version: "1.0.0"
---

# Deck Skill

Build one horizontal presentation from a single input. The output is a 16:9 slide deck: one PNG per slide at 1920×1080, a PDF of the whole deck, and a contact-sheet PNG.

This is a talk deck, not a Xiaohongshu carousel, a single cover, or a year-in-review page.

The skill root is the directory that contains this `SKILL.md`.

## When to use

Use this skill when the user asks for:

- presentation slides, a slide deck, a keynote, or a 16:9 talk
- class slides, a lecture, or a product walkthrough
- turning an outline, speaker notes, or a short article into designed slides

Do not use this skill for vertical social slides, single covers, recap pages, or README banners.

## Steps

1. Read the user's outline, notes, or article. Keep the original language.
2. Rewrite it into deck Markdown. Follow [references/input-format.md](references/input-format.md).
   - Title slide first.
   - Then an agenda, one or more section slides, content slides, a comparison or quote, and a closing slide.
   - Keep each content slide short: 3 to 5 bullets, or two columns. Prefer `claim —— detail`.
   - Use the slide width: two columns, big numbers, quotes, and agendas.
3. Choose a style from the list below. Match the job: class, keynote, product walkthrough, or essay.
4. Write the Markdown to a file, then render from the skill root:

```bash
npm install
node bin/deck-skill.js render path/to/deck.md --out out/deck --style lecture
```

`npm install` is only needed once. Rendering itself stays local and does not call a network API.

5. Open every PNG, the PDF, and the contact sheet. Fix the Markdown and render again if a slide is sparse, clipped, overflowing, or missing a glyph.
6. Return the slide PNGs, `deck.pdf`, `contact-sheet.png`, and the style you used.

## Styles

- `lecture`: classes and workshops
- `keynote`: dark stage talks
- `swiss`: numbered briefings
- `blueprint`: technical walkthroughs
- `editorial`: essays and magazine talks
- `terminal`: engineering notes
- `ink`: Chinese talks and close readings
- `studio`: product walkthroughs
- `split`: comparisons and before/after stories

Run `node bin/deck-skill.js list` for the same set.

## Rules

- Do not invent a paid image API or download remote images.
- Do not use logos, trademarks, or copyrighted artwork.
- Keep sample or generated copy original.
- If Chrome is missing, ask the user to install Chrome or Chromium, or to set `CHROME_PATH`.
- Chinese and English are both supported. Prefer the bundled fonts; rare characters fall back to installed CJK fonts.
- Slides are 1920×1080. Do not switch to a vertical carousel size.

## Demo

```bash
npm run demo
```

This renders two Chinese decks and two English decks under `out/demo/`.
