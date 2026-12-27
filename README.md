# Usman Akhlaq · Portfolio (variant v2)

Personal site for Usman Akhlaq, Senior Software Engineer (Flutter + Django REST), Lahore.

This is the **v2 redesign**, kept on the `portfolio-variant-v2` branch. The previous animated Three.js design is untouched on `main`.

A static page with no build step: HTML, CSS and a little JavaScript, served as written. It runs as-is on GitHub Pages, Netlify or Vercel. Fonts are self-hosted, nothing loads from a third party.

## The idea

The page takes on the color of the app it is showing.

- **Opening.** A fan of real store screens. Pick an app and the prints re-fan, the opening turns a pale tint of that app, and the caption link jumps to its section.
- **Each project.** One flat field of color, chosen so the real store screens sit against it: cobalt for SkillResy (orange screens), orange-red for reUNITEme (white screens), night for SKYWIREme, yellow for Beantown Pals. The scale changes from project to project: a row with the middle screen raised, a cropped strip rising from the bottom, the SKYWIREme mockup, a descending staircase.
- **Everything else** is quiet paper and white for reading: the PureLogics projects, side projects, experience, toolbox.

No WebGL, no scroll-jacking. The only motion is the fan on load and when you pick an app, a short rise-in for the screens as they scroll into view, and press and hover feedback on controls. `prefers-reduced-motion` keeps the fades and drops the movement.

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
assets/js/main.js          Opening picker, scroll reveals, nav marker, Lahore clock
assets/js/fan.js           <taste-fan> element: the fan of prints
assets/js/menu.js          Folds the nav links into a menu on narrow screens
assets/js/demos.js         Choreography for the SKYWIREme mockup
assets/js/icons.js         Icons used inside the mockup
assets/fonts/              Familjen Grotesk (display) and Figtree (text), SIL OFL, licences included
assets/img/apps/           Store screenshots (WebP), used in the opening fan and the project sections
assets/img/sites/          Screenshot of a public website, used where a project has no app screens
assets/img/og.png          Link-preview image (1200x630)
assets/Usman_Akhlaq_Resume.pdf
PRODUCT.md, DESIGN.md      Product facts and the design system, for anyone (or any tool) editing the site
```

## Editing

- **Text** lives in `index.html`. Each project is one `<article class="project project--a|b|c|d">` with `--bg`, `--fg`, `--soft` and `--rule` set inline.
- **A new project with screenshots:** copy a project article, drop WebP screenshots into `assets/img/apps/`, pick a field color that contrasts with the screens' own background.
- **Opening picker:** each `<img>` in `<taste-fan>` needs a matching `<button>` in `.other`, in the same order, carrying `data-tint`, `data-name`, `data-role` and `data-href`. At most five.
- **Colors and type:** custom properties at the top of `site.css`.

## Notes

SkillResy, reUNITEme, Beantown Pals and AIOMEGA show real screens from their store listings. AvantGlamp shows a screenshot of the resort's public website, and 340B Program Management has no screens, so its row uses the project name set large. SKYWIREme has no store listing, so it keeps an animated mockup (an illustration, labelled as one). The side projects are not live yet and are labelled that way.
