# Product

<!-- impeccable:product-schema 1 -->

> Written headless on 2026-12-27 for the `portfolio-variant-v2` branch. No interview round was possible, so every fact below is taken from the live site content in `index.html` and from facts Usman Akhlaq confirmed in earlier project threads. Nothing is newly invented. Items marked (inferred) are the author's reading and are open to correction.

## Platform

web

## Stack

Existing codebase: static HTML, CSS and ES modules, no build step for the site itself, hosted on GitHub Pages under `/Portfolio/`. Three.js is vendored as one prebuilt file (the incumbent design uses it; the v2 design does not have to).

## Users

Hiring managers, engineering leads, recruiters and prospective clients who are shown the link (from a resume, LinkedIn, a job application form or a cold email) and decide within a couple of minutes whether to reach out. They are technical enough to tell a real shipped product from a template. They arrive on laptops for a deliberate read, and on phones from a LinkedIn or email tap. (inferred)

## Product Purpose

A personal portfolio for Usman Akhlaq, a senior software engineer in Lahore, Pakistan, who builds Flutter apps and the Django REST backends behind them. It exists to get him senior, lead and contract roles in mobile and backend work, remote or hybrid. Success is a visitor who can say, after one scroll, what he built, what his part was, and that it is live in the App Store and Google Play, and who then emails him.

## Positioning

He ships both halves of a product: the mobile app and the API behind it, for healthcare, fintech and emergency response. Real apps with real store listings, a lead role on SkillResy and reUNITEme, 6+ years and 30+ projects delivered (his own count, since Oct 2020).

## Operating Context

The link sits next to a PDF resume and is skimmed in a recruiter's tab among many others. The site must also hold up when a technical interviewer reads it closely: every claim should be one he can defend in conversation.

## Capabilities and Constraints

- Single page, content lives in `index.html`. Sections today: hero, selected work (7 main projects), more work (1 "also shipped" app and 7 side projects), experience (3 jobs), toolbox, certification and education, contact.
- Main projects, in order: SkillResy, reUNITEme, SKYWIREme, Beantown Pals, AIOMEGA, 340B Program Management, AvantGlamp. AIOMEGA, 340B and AvantGlamp are PureLogics main projects and must stay main, not side projects.
- Real screenshots exist for SkillResy, reUNITEme, Beantown Pals and AIOMEGA (WebP in `assets/img/apps/`, 520 px wide, three per app, taken from store listings). AvantGlamp has one screenshot of the public website (`assets/img/sites/`). 340B has no screens. SKYWIREme has no store listing and keeps a code-drawn animated mockup labelled as an illustration.
- The seven side projects (Groundtruth, Rigwatch, Paneflow, Pagerline, Longhaul, Toggleroom, Ledgerloom) are labelled "Not live yet" and must keep that label and carry no production claims. Usman decided to keep all seven.
- Site title stays "Senior Software Engineer". Years: "6+". Project count: "30+". Both are his own words.
- Resume PDF at `assets/Usman_Akhlaq_Resume.pdf`; contact email, LinkedIn and GitHub links already live on the site. No other contact detail goes on the page.
- Unresolved facts not to harden further: "99%+ crash-free" and the other resume percentages (75%, 30%, 20%, 15%, 40%) appear in the Experience copy as written on his resume; dates for Beantown, AIOMEGA, 340B and AvantGlamp are not given; reUNITEme end date differs between sources.
- No invented testimonials, metrics, client names or screenshots.

## Brand Commitments

Name "Usman Akhlaq". First person, plain voice, no AI-sounding filler: he has said the previous site "looks AI-made" and "like an intern made it". Project colours used before (SkillResy orange, reUNITEme teal, SKYWIREme red, Beantown yellow) came from the apps themselves and may be kept or dropped. Phone number never goes on the page.

## Evidence on Hand

- 12 store screenshots in `assets/img/apps/`, one site screenshot in `assets/img/sites/`, an OG image, a GitHub mark.
- Store and product links for SkillResy, reUNITEme, Beantown Pals, AIOMEGA (Google Play), AvantGlamp, 340B (PureLogics page), skywireme.com.
- Detailed bullets per main project and per job, all in the current `index.html`.
- Absent, so not to be fabricated: client quotes, download counts, case-study decision write-ups, SKYWIREme screenshots, 340B screens.

## Product Principles

1. Show the shipped product first: real screens and real links before adjectives.
2. Say what he did on each project in his own plain words, and leave claims he has not confirmed out.
3. One page, scannable in two minutes, readable closely in ten.
4. Work on a phone as well as on a laptop, with no dependency on WebGL for the content to be readable.
5. Fast and light: the page should load quickly from a free static host.

## Accessibility & Inclusion

Content visible without JavaScript, keyboard navigation and visible focus, WCAG AA contrast, `prefers-reduced-motion` respected, images with real alt text. English only.
