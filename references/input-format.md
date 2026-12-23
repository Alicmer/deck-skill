# Input format

The renderer accepts a Markdown outline, talk notes, or a short article. Frontmatter is optional.

```markdown
---
title: Ship the decision, not the transcript
subtitle: A 15-minute team talk
kicker: Team practice
author: Maya Chen
series: Studio talk
style: keynote
lang: en
---

# Ship the decision, not the transcript

## Agenda
- Why meeting notes fail
- The one-page decision

## Section: The leak
Notes keep the conversation. They rarely keep the choice.

## Three places a meeting leaks
- The decision hides in paragraph four —— people leave with different memories
- Risks have no owner —— the same issue returns next Tuesday

## Compare: transcript and decision
::: left
Transcript
- Sorted by who spoke
:::
::: right
Decision page
- One sentence at the top
:::

## Three numbers
- 42 min | Average time to reread last week's notes
- 6 min | Time to present one decision page

## Quote
> If the room cannot say the decision in one sentence, the meeting is not over.
> — Studio notes

## Thank you
Rewrite one meeting before Friday.
```

## How slides are built

- Frontmatter `title`, or the first `#` heading, becomes the title slide.
- Each `##` heading becomes one slide.
- If the file has no `##` headings, paragraphs are grouped into slides.
- If the deck has no agenda slide, the planner inserts one from the later slide titles.
- If the last slide is not a closing slide, the planner adds one.

## Slide kinds

| Kind | How to ask for it |
| --- | --- |
| Title | Frontmatter or `#` |
| Agenda | `## Agenda`, `## 议程`, `## 目录` |
| Section | `## Section: …`, `## 章节：…` |
| Content | Any other `##` heading with bullets or paragraphs |
| Two columns | `::: left` and `::: right`, or `## Two columns` |
| Compare | A compare/对比/对照 heading plus two columns |
| Numbers | `## Numbers` / `## 数字`, or bullets like `42% \| label` |
| Quote | A slide whose body is a `>` quote |
| Closing | `## Thank you`, `## 谢谢`, `## Closing` |

## Inline marks

- `**bold**`
- `*italic*`
- `` `code` ``
- `-` or `*` for bullets
- `1.` for steps
- `claim —— detail` or `claim | detail` inside a bullet
- `>` for a quote; a trailing `— attribution` becomes the cite

## Frontmatter

| Key | Meaning |
| --- | --- |
| `title` | Title-slide heading |
| `subtitle` | Title-slide deck |
| `kicker` | Small label above the title |
| `series` | Recurring header |
| `author` | Name on the title slide and footer |
| `style` | One of the style ids |
| `lang` | `zh` or `en` |

## Styles

`lecture`, `keynote`, `swiss`, `blueprint`, `editorial`, `terminal`, `ink`, `studio`, `split`.
