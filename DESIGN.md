---
name: Usman Akhlaq portfolio, variant v2
description: One page, one field of color per app, and every app has two sides.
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
    fontSize: "clamp(2.6rem, 6.1vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.034em"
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
  phone: "13.5% / 7.02%"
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
    backgroundColor: "the --bg of the section underneath"
    height: "3.5rem"
---

# Design System: Usman Akhlaq portfolio, variant v2

## Overview

**Creative North Star: "The page takes the app's color, and every app has two sides."**

The artwork is fourteen real app screens. Each app gets its own field: the opening tints to the app in front, every main project is one flat color chosen so its screens sit against it, and the bar follows. The headline, "I build the app, and the backend behind it", is acted out: cards and phones turn over to show the backend. Between projects, quiet paper and white carry the reading.

Rejected on purpose, and what the previous design (on `main`) did: dark ground with a single amber accent, a WebGL backdrop, glow, grain, a marquee, kickers and numbered sections, chip walls, a bento grid. Also rejected, from the first pass of this one: store listing images used whole (they are ads, with headlines and dead buttons in them), and the same facts-bullets-three-screens layout for every project.

**Key Characteristics:**
- Color is a state of the page, not an accent.
- The turn is the signature. It appears in the opening and at the end of SkillResy, nowhere else.
- Each project moves in its own way, for a reason that comes from the product.
- Hairline rules only where a list needs rows. No cards.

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

One column of full-bleed bands, content inside a 1360px wrap with `--space` side padding.

- **Opening:** headline, context and actions left; the fan, four story-style tabs and the App / Behind it switch right. Under 900px the fan comes straight after the headline.
- **A, SkillResy:** a fact strip, then steps scrolling past one pinned phone.
- **B, reUNITEme:** two text columns, then four phones cropped by the bottom of the field.
- **C, SKYWIREme:** facts left, the code-drawn mockup right.
- **D, Beantown Pals:** three tilted phones, facts right, beans along the floor.
- Side projects run in two columns: the first sentence shows, the rest opens under "More".

Under 900px, sets of phones become a strip you swipe, with the next screen showing at the edge.

## Elevation & Depth

Phones only: `0 1px 2px rgba(13,17,23,.25), 0 26px 44px -18px rgba(13,17,23,.6)`. Nothing else has a shadow. The bar is a flat color, no blur.

## Shapes

`.phone` is a drawn ink bezel at 52:100 with a 13.5% corner; screens fill it. Buttons are 8px. The 340B block is 16px.

## Components

### Phone and back
`.turn` holds a `.phone` and a `.back` on the same footprint. `.is-turned` flips it in 640ms on `--ease-in-out`. The back is ink, with a title and a wire of three to five stops, and only names things the page already says about that app.

### Opening tabs
A line over each name fills while that app is up and stops when someone takes over. The caption is `aria-live` only after that.

### Request demo
Four stops on a wire, 460ms per segment, then a return line to the phone. Labelled as a simplified, typical flow.

### Facts and bullets
A definition list (Role, When, Built with) between hairlines, or a three-column strip for SkillResy, with first-person bullets.

## Motion

- Curves: `--ease-out` cubic-bezier(.23,1,.32,1) for arrivals, `--ease-in-out` cubic-bezier(.77,0,.175,1) for turns, `--ease-push` cubic-bezier(.32,.72,0,1) for the screen push. Controls stay under 260ms.
- Scroll-linked movement is CSS `view()` timelines on transform and clip-path, behind `@supports`.
- Anything that loops runs three rounds per visit or sleeps when settled. Only the opening repeats, and it has a pause button.
- Reading text never fades in. Only screens, project names and the headline move.

## Do's and Don'ts

### Do:
- **Do** choose a project's field by holding the real screenshots against it.
- **Do** keep every claim as written in `index.html`, on the backs and in the toolbox highlights too.
- **Do** give a new animation a reason from the product before a curve.

### Don't:
- **Don't** add kickers, eyebrows, section numbers, chip walls, glow, grain, gradients on text, or hard offset shadows.
- **Don't** use a shared accent across projects; the field is the accent.
- **Don't** add fade-and-rise to a section because it is still. Stillness between the moving parts is the pacing.
- **Don't** animate the fan when an app is picked from the keyboard.
- **Don't** put a phone number or any contact detail beyond email, LinkedIn and GitHub on the page.
