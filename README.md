# Usman Akhlaq · Portfolio (variant v2)

Personal site for Usman Akhlaq, Senior Software Engineer (Flutter + Django REST), Lahore.

This is the **v2 redesign**, kept on the `portfolio-variant-v2` branch. The previous animated Three.js design is untouched on `main`.

A static page with no build step: HTML, CSS and a little JavaScript, served as written. It runs as-is on GitHub Pages, Netlify or Vercel. Fonts are self-hosted, nothing loads from a third party.

## The idea

Two things hold the page together.

- **It takes on the color of the app it is showing.** The opening tints to the app in front, each project is one flat field, and the bar (and the phone browser's own bar) follows whatever section is underneath.
- **Every app has two sides.** The headline says "I build the app, and the backend behind it", so the cards turn over: the app on the front, its backend on the back.

What moves, and why:

| Where | Motion | Runs |
| --- | --- | --- |
| Opening | Cards turn from app to backend, then the next app comes forward. The headline underlines the half being shown | Until someone clicks; waits under the pointer; pause button |
| "Two jobs" | One tap travels through Django REST, Stripe, PostgreSQL and a WebSocket, and the phone unlocks | Once on arrival, then on request |
| SkillResy | A pinned phone pushes to the next screen with each step, and turns over on the last one | With the scroll |
| reUNITEme | Four phones rise out of the field in the order an emergency runs; rings leave the alert | With the scroll, three rings per visit |
| Beantown Pals | Beans drop and pile up; the pointer or a tap scatters them | Sleeps once they settle |
| 340B, AIOMEGA, AvantGlamp, Experience | Data feed, a spread of phones, a slow pan, a line that fills | Three rounds, or with the scroll |
| Toolbox | Highlights what went into SkillResy or reUNITEme | On click |

Scroll-linked movement uses CSS scroll-driven animations. Where a browser lacks them, everything simply sits in its final place. `prefers-reduced-motion` stops the autoplay and every loop, and turns become short fades. With JavaScript off the content is all there.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

```
index.html                 All content
assets/css/site.css        Tokens, layout and motion (tokens at the top)
assets/css/demos.css       The SKYWIREme mockup, scoped under .stage
assets/css/menu.css        Folding nav (phone menu), from the taste skill
assets/js/opening.js       The opening: turning cards, tint, autoplay, pointer lean
assets/js/main.js          Bar color, nav marker, request demo, SkillResy steps, toolbox, copy, clock
assets/js/beans.js         The Beantown Pals beans (a small canvas simulation)
assets/js/fan.js           <taste-fan> element: swaps the cards in the fan, from the taste skill
assets/js/menu.js          Folds the nav links into a menu on narrow screens
assets/js/demos.js         Choreography for the SKYWIREme mockup
assets/js/icons.js         Icons used inside the mockup
assets/fonts/              Familjen Grotesk (display) and Figtree (text), SIL OFL, licences included
assets/img/screens/        App screens, 640x1231 WebP, cropped out of the store listing images
assets/img/sites/          Screenshot of a public website, used where a project has no app screens
assets/img/pagerline/      Screenshots of Pagerline's own web app (my side project), taken from the running app on sample data
assets/img/og.png          Link-preview image (1200x630)
assets/Usman_Akhlaq_Resume.pdf
DESIGN.md                  The design system, for anyone (or any tool) editing the site
```

## Editing

- **Text** lives in `index.html`. Each project is one `<article class="project project--a|b|c|d">` with `--bg`, `--fg`, `--soft` and `--rule` set inline.
- **New screens:** crop to the app itself (no store headline, no phone frame), 640x1231, into `assets/img/screens/`. The bezel is drawn by `.phone`.
- **Opening:** each `.card` in `<taste-fan>` needs a matching `<button>` in `.other`, in the same order, carrying `data-tint`, `data-accent`, `data-name`, `data-role` and `data-href`. At most five. `FRONT` and `BACK` in `opening.js` set how long each side shows.
- **Toolbox highlights:** the `USED` list in `main.js`. Only name tools the project's own section already mentions.
- **Colors and type:** custom properties at the top of `site.css`.

## Notes

SkillResy, reUNITEme, Beantown Pals and AIOMEGA show real screens, cropped from their store listings. AvantGlamp shows a screenshot of the resort's public website, and 340B Program Management has no screens, so its row uses a small diagram of the data flow. The subscription flow under the opening is a simplified example, labelled as one. SKYWIREme has no store listing, so it keeps an animated mockup (an illustration, labelled as one). The side projects are not live yet and are labelled that way. The Pagerline panel is my own side project, not client work: its images are screenshots of the running app on sample data, and it links to the source on GitHub.
