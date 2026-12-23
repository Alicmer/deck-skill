---
title: 这是一个用来检查长标题会不会溢出裁切或互相重叠的中文演示文稿标题而且还故意写得很长
subtitle: English subtitle that is also long enough to wrap across more than one line without colliding with the footer or the byline.
kicker: Overflow check
author: Deck Skill
style: swiss
lang: zh
---

# 这是一个用来检查长标题会不会溢出裁切或互相重叠的中文演示文稿标题而且还故意写得很长

## Agenda for a deliberately long English heading that must wrap cleanly
- First item with a long supporting clause that should stay inside the slide
- Second item that keeps going so the renderer has to fit the type
- Third item

## Content that still has to stay inside the frame
- A long Chinese bullet 这一条故意写得很长用来确认中文不会画出幻灯片边界或者压到页脚
- Internationalization and other long English words should wrap instead of clipping
- The footer and page number must remain visible

## Compare two long labels without letting either column clip
::: left
A very long left-hand label about the previous process
- Keep every line inside the panel
- Do not let the last bullet fall through the footer
:::
::: right
A very long right-hand label about the next process
- The comparison still has to use the full slide width
- Long English words such as internationalization should wrap
:::

## Thank you
The long-title check is only useful if every line remains visible.
