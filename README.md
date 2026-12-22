# Usman Akhlaq · Portfolio

Personal site for Usman Akhlaq, Senior Software Engineer (Flutter + Django REST), Lahore.

A static page with no build step for the site itself. HTML, CSS and ES modules are served as written, so it runs as-is on GitHub Pages, Netlify or Vercel. Three.js is vendored as one prebuilt file (see "Three.js bundle").

## What it does

- **One WebGL layer behind the whole page** (`scene.js`). A shader draws a dot grid and "signal" rings tinted per project. Particles drift with scroll parallax.
- **Three floating panels show the real App Store screenshots.** They do not sit in one place. Every frame the scene reads where the active `[data-stage]` element is on screen and flies the panels there, flipping to that project's screens. Because positions come from the DOM, the layout stays in sync on any screen size.
- **Motion** (`main.js`): masked word reveals, a marquee that speeds up with scroll, a timeline that fills as you scroll, magnetic buttons, a pointer-following light on the skill cards.
- **Fallbacks:** no WebGL means the page shows the HTML screenshots and a CSS glow. `prefers-reduced-motion` renders the scene once per scroll with no ambient motion. No JS means the content is simply visible.

## Run locally

ES modules need a server (they will not load from `file://`):

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy on GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)`.
The site goes live at `https://syedusmanakhlaq.github.io/Portfolio/`.

## Structure

```
index.html              All content: hero, projects, more work, experience, skills, contact
assets/css/site.css     Layout, type, motion styles (tokens at the top)
assets/css/demos.css    The one animated mockup (SKYWIREme), scoped under .stage
assets/js/main.js       Page behaviour and the single animation loop
assets/js/scene.js      The Three.js scene (backdrop shader, particles, panels)
assets/js/demos.js      Choreography for the SKYWIREme mockup
assets/js/icons.js      Icon set (Lucide outlines)
assets/js/vendor/       three.bundle.js, the tree-shaken Three.js build
assets/img/apps/        App Store and Google Play screenshots (WebP) used by the panels and the HTML fallback
assets/img/sites/       Screenshot of a public website, used where a project has no app screens
assets/img/og.png       Link-preview image (1200x630)
assets/Usman_Akhlaq_Resume.pdf
scripts/                Dev-only: rebuilds the Three.js bundle
```

## Editing

- **Text** lives in `index.html`. Each project is one `<article class="project">`.
- **A new project with screenshots:** copy an article, drop three WebP screenshots (520×1127) into `assets/img/apps/`, and set the stage's `data-cards` to the three file names without `.webp` and `data-tint` to the project color. The panels pick them up on their own.
- **A project without screenshots:** set `data-cards="none"`. The panels step aside and the stage shows whatever HTML you put in it, as SKYWIREme does with its mockup.
- **Colors:** `--accent` and the other tokens at the top of `site.css`. Per-project colors are `--tint` on the article and `data-tint` on the stage.
- **Feel of the 3D:** the constants at the top of `scene.js` (`FAN` is where each panel sits in the trio).

## Three.js bundle

`assets/js/vendor/three.bundle.js` is built from `scripts/three-entry.js`, which lists the only Three.js exports the site uses. esbuild tree-shakes the rest, which cuts it to about 570 KB (146 KB gzipped).

```sh
scripts/build-three.sh            # rebuilds with the pinned version
scripts/build-three.sh 0.188.0    # or pick a version
```

If `scene.js` needs another Three.js export, add it to `scripts/three-entry.js` and rebuild.

## Notes

SkillResy, reUNITEme, Beantown Pals and AIOMEGA show real screens from their store listings. AvantGlamp shows a screenshot of the resort's public website, and 340B Program Management has no screens, so its card uses a large "340B" instead. The "More work" section lists other shipped apps and side projects that are not live yet. SKYWIREme has no store listing, so it keeps an animated mockup that follows the [Stageshow](https://github.com/benjitaylor/skills) method. It is an illustration, not a screenshot.
