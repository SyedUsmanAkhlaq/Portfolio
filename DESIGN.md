---
name: Usman Akhlaq portfolio, variant v2
description: One page, one field of color per app, real store screens as the artwork.
colors:
  ink: "#0d1117"
  ink-soft: "#394150"
  paper: "#eef1f6"
  white: "#ffffff"
  cobalt: "#2549d9"
  ember: "#ff5a36"
  night: "#0e1322"
  butter: "#ffc933"
  tint-skillresy: "#ffe0c8"
  tint-reuniteme: "#bfe7ef"
  tint-beantown: "#ffd873"
  tint-aiomega: "#c4d8f2"
  mint: "#c6efe6"
typography:
  display:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.3rem, 5.4vw + .3rem, 5.5rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  project-name:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.7rem, 7.2vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Familjen Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 3.4vw + .4rem, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.022em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  button: "8px"
  print: "clamp(10px, 1.7vw, 24px)"
  block: "16px"
spacing:
  page: "clamp(1.25rem, 4.2vw, 5rem)"
  section: "clamp(3.5rem, 8vw, 7.5rem)"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "3.1rem"
    padding: "0 1.5rem"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    height: "3.1rem"
  bar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    height: "3.5rem"
---

# Design System: Usman Akhlaq portfolio, variant v2

## Overview

**Creative North Star: "The page takes the app's color."**

The artwork is twelve real store screens. The design stays out of their way and gives each app its own field: the opening tints to whichever app is picked, and every project section is one flat color chosen so the screens sit against it (orange screens on cobalt, white screens on orange-red). Between projects, quiet paper and white carry the reading.

Rejected on purpose, and what the previous design (on `main`) did: dark ground with a single amber accent, a WebGL backdrop, glow, grain, a marquee, kickers and numbered sections, chip walls, a bento grid.

**Key Characteristics:**
- Color is a state of the page, not an accent: opening tint = selected app, section field = project.
- Display type is one grotesk, set tight and large; text is a friendly geometric sans.
- Hairline rules only where a list needs rows (facts, rows, jobs). No cards.
- Motion is small and once: the fan on load and on pick, a rise-in for screens, press feedback.

## Colors

Four saturated fields, two quiet neutrals, four pale tints.

### Fields (project grounds)
- **Cobalt** (#2549d9): SkillResy field and the closing contact field. White text, 6.9:1.
- **Ember** (#ff5a36): reUNITEme field. Ink text, 6.2:1.
- **Night** (#0e1322): SKYWIREme field, behind the dark mockup window. White text.
- **Butter** (#ffc933): Beantown Pals field. Ink text.

### Neutrals
- **Ink** (#0d1117): text, the sticky bar, primary buttons, the footer.
- **Ink soft** (#394150): secondary text on paper and white.
- **Paper** (#eef1f6) and **White** (#ffffff): reading grounds, alternated so adjacent sections separate without rules.

### Tints (opening ground, one per fan print)
SkillResy #ffe0c8, reUNITEme #bfe7ef, Beantown Pals #ffd873, AIOMEGA #c4d8f2. Set from JS onto `--tint` on the opening; the ground transitions in 380ms.

### Named Rules
**The Contrast Rule.** A print never sits on a field that matches its own background. Pick the field after looking at the screenshots.
**The One Ink Rule.** All text is ink or white. Secondary text is the same hue at about 78% (`--soft`), never gray.

## Typography

**Display:** Familjen Grotesk 700, self-hosted. **Text:** Figtree, variable 300 to 900, self-hosted. Both SIL OFL, licences in `assets/fonts/`.

### Hierarchy
- **Display** (700, up to 5.5rem, 1.02, -0.03em): the opening line only.
- **Project name** (700, up to 6rem, 0.96, -0.035em): one per project, never repeated elsewhere.
- **Headline** (700, up to 3.4rem, 1.06, -0.022em): section titles, balanced, max 19em.
- **Row title** (700, up to 2.2rem): PureLogics rows, jobs, side projects.
- **Body** (400, 1.0625rem, 1.55): measure 58 to 72ch.
- **Labels** (Figtree 650, .92rem, sentence case): fact labels. No uppercase, no mono labels.

## Layout

One column of full-bleed bands, content inside a 1360px wrap with `--space` side padding. Projects use four distinct arrangements so the scale changes as you scroll: **A** facts and bullets left, three prints right with the middle one raised; **B** two text columns, then three large prints cropped by the bottom of the field; **C** facts left, the SKYWIREme mockup right; **D** prints stepping down on the left, facts right. Below 900px every layout is one column, prints after the text where the text is the point.

## Elevation & Depth

Prints only. `0 1px 2px rgba(0,0,0,.2), 0 28px 48px -16px rgba(0,0,0,.5)` on colored fields; a lighter version on white. Nothing else has a shadow. The sticky bar is solid ink, no blur.

## Shapes

Prints are rounded to roughly a phone's corner (10 to 24px, scaling with width). Buttons are 8px. The 340B block is 16px. No pills, no circles.

## Components

### Bar
Solid ink, 3.5rem, sticky. Name left, section links right, "Email me" as an outlined button that fills on hover. Folds into a Menu popover on phones (menu.js).

### Opening picker
Thumbnail buttons in a column; pressed = ink fill with white text. Choosing one calls `taste-fan`, which swaps the upright print, and main.js sets the tint, role and link. The caption is `aria-live`.

### Print
Real store screenshot, rounded, shadowed. Rises in once on scroll (`data-reveal`, 70ms stagger). Hover lifts 6px, gated to fine pointers.

### Facts and bullets
A three-row definition list (Role, When, Built with) between hairlines, then a bulleted list in first person. Same shape for every project: the variation is in the arrangement, not the content structure.

### Slim row (side projects)
Name and kind left, one paragraph right, the stack folded under a "Stack +" disclosure.

## Do's and Don'ts

### Do:
- **Do** choose a project's field by holding the real screenshots against it.
- **Do** keep every claim as written in `index.html`; PRODUCT.md lists what is confirmed and what is not.
- **Do** keep the reveal stagger at 70ms and the fan at 640ms with `cubic-bezier(0.23, 1, 0.32, 1)`.

### Don't:
- **Don't** add kickers, eyebrows, section numbers, chip walls, glow, grain, gradients on text, or hard offset shadows.
- **Don't** use a shared accent across projects; the field is the accent.
- **Don't** animate on a keyboard action or on anything people use dozens of times (nav, thumbnails use a 120ms press only).
- **Don't** put a phone number or any contact detail beyond email, LinkedIn and GitHub on the page.
