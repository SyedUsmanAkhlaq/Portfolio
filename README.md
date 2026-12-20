# Usman Akhlaq · Portfolio

Personal site for Usman Akhlaq, Senior Software Engineer (Flutter + Django REST), Lahore.

A single static page with no build step and no dependencies, so it runs as-is on GitHub Pages, Netlify or Vercel.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy on GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)`.
The site goes live at `https://syedusmanakhlaq.github.io/Portfolio/`.

## Structure

```
index.html            All content: hero, projects, experience, skills, contact
assets/css/site.css   Page layout and type (tokens at the top)
assets/css/demos.css  The animated product mockups, scoped under .stage
assets/js/demos.js    Mockup choreography: one script of beats per demo
assets/js/icons.js    Icon set (Lucide outlines) and the iOS status bar
assets/img/github.svg GitHub mark
assets/img/og.png     Link-preview image (1200x630) used by the og:image tag
assets/img/apps/      App Store screenshots (WebP) used in the hero and the project cards
assets/Usman_Akhlaq_Resume.pdf  Resume, linked from the hero and the contact section
```

## Editing

- **Text** lives in `index.html`. Each project is one `<article class="project">`.
- **A new project:** copy an `<article>`. A mockup is optional; without one, drop the `project__demo` block.
- **Colors:** `--accent` and the other tokens at the top of `site.css`.
- **Mockups:** each `.stage` has a fixed design size (`data-w`, `data-h`) and is scaled to its column. Window demos also have a compact design for phones (`data-cw`, `data-ch`, styled under `.is-compact`). A demo's script in `demos.js` has `reset`, `poster` (the frame shown with reduced motion) and `run`.

SkillResy, reUNITEme and Beantown Pals show real screens from their store listings. SKYWIREme has no store listing, so it keeps an animated mockup that follows the [Stageshow](https://github.com/benjitaylor/skills) method. It is an illustration, not a screenshot.
