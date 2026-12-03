# kamilladhani.com redesign — design

Date: 2026-12-03 · Status: ready for Kamil's approval

## Intent

The current site (2017 Bootstrap "Creative" template) presents Kamil as a developer through
university-era projects (Quadris, Snake, JSketch…) last meaningfully updated around 2018. It
undersells what he builds now.

The new site is a **reference of Kamil and his work** for people who arrive from a recruiter
message, LinkedIn, or a Google search. In under a minute they should know who he is, what he's
doing now, and see recent things he has shipped — then be able to reach him on LinkedIn.

## Goals

- Lead with recent side projects (2026), shown with real screenshots and live links.
- Read as "this person ships real products" — Direction B, *Product showcase*, chosen from three
  mockups.
- Let visitors *play* with the two games directly on the site (Flipslap, Whereland).
- One in-depth "how it's built" write-up, for Flipslap only.
- Fast, static, easy to add a project to later (edit data, not markup).

## Non-goals

- No work from GreenShield, Elemy, Boosted clients, or any employer project. Employers appear only
  as one-line entries in Experience.
- No blog, no CMS, no contact form/backend.
- No case-study pages for projects other than Flipslap.
- No embedding of the live apps (they send `frame-ancestors 'none'` / `X-Frame-Options: DENY`).

## Anti-goals (failure even if it "works")

- Shadowing `https://www.kamilladhani.com/kamukazu-apps/…`, which is served by Kamil's **separate**
  `kamilladhani/kamukazu-apps` GitHub Pages project repo (Whereland privacy/support pages live
  there and are linked from app-store listings). The new site must never emit a `kamukazu-apps/`
  path.
- A heavy page: the home page must not ship the game demos' JavaScript or Whereland's map data
  until a visitor chooses to play.
- Publishing a personal email address at all (see Contact below).
- Invented facts in copy (location, metrics, user counts) — only what Kamil confirms.

## Constraints

- Hosting stays GitHub Pages on this repo, custom domain `www.kamilladhani.com` (`CNAME`).
- Default branch `master`. Old site files are removed, not kept alongside.
- Projects' source lives in other repos on Kamil's machine / GitHub:
  - Flipslap: `kamilladhani/ers-remix`, engine at `packages/engine` — ~840 lines of dependency-free,
    deterministic TypeScript (`cards, game, patterns, rng, rules, stats, view`).
  - Whereland: `kamilladhani/country-guessing-game`, engine at `packages/engine` (plain TS) and
    built data at `packages/data/dist` (`countries.json` 116 KB, `shapes.json` 840 KB uncompressed).

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | **Astro static site + React islands**, deployed by GitHub Actions | Components + Markdown + projects-as-data; static HTML by default; JS only for the demo islands. Cost: a build step and a deploy workflow. |
| B | Hand-written HTML/CSS, no build | Zero tooling, but duplicated nav/footer/styles across pages and content buried in markup; interactive demos would be hand-rolled. |
| C | Next.js / Vite + React SPA | Familiar, but ships a JS app for a mostly static page. |

Kamil picked A after asking whether interactive demos needed React: they don't require it, but
React islands were chosen because it's his strongest framework.

## What was decided

### Visual direction — "Product showcase" (dark)

Reference mockup: `.superpowers/brainstorm/*/content/showcase-full-page.html` (not committed; the
key points are captured here).

- Dark background `#0d0f14`, panels `#151821`, hairlines `#262a36`, text `#e8eaf0`, muted
  `#8b90a0`, single accent mint `#7cf0c4`. Bold, tight sans-serif headings (Inter or system).
- Rounded (18px) cards with real screenshots on top, a status pill (`● Live` / `◐ Coming soon`),
  title, one-line description, stack chips, and links.

### Page: Home (`/`)

1. **Nav** — wordmark `kamil.` (accent dot); links Projects · Experience; pill CTA
   "Get in touch" (jumps to the footer).
2. **Hero** — "now" pill: *Senior Software Developer at Boosted*. Headline: *I build products
   people actually use.* Lede: Waterloo CS grad, full-stack developer, ships games and community
   apps to web, iOS and Android from one codebase. Buttons: **LinkedIn** (primary) · GitHub.
3. **Featured projects** (bento grid):
   - **Flipslap** — tall tile. Live. Links: *Play now* (live site) and *How it's built*
     (case study). Contains or opens the playable demo.
   - **Crewcapade** — Live, `crewcapade.com`.
   - **Ismaili Civic Hub** — Live, link to **`https://civic.the.ismaili/`** (the old
     `ismailicivichub.org` now shows a "We've moved" page).
   - **Whereland** — wide tile, "Coming to iOS & Android", with its playable demo.
4. **More things I've made** — compact rows: Pickleball Tournament, EventScheduler, Video Creator.
   Then a collapsed *Archive (2014–2018)* listing the old university projects by name.
5. **Experience** — compact list: Boosted (2023–now), Elemy (2021–2022), Cayenta (2017–2021),
   Earlier (Karos Health, Grand River Hospital). Link: "Full history on LinkedIn →".
6. **Footer** — "Let's talk." with LinkedIn (primary) · GitHub; © current year.

### Contact

- LinkedIn `https://www.linkedin.com/in/kamilladhani/` is the primary contact; GitHub
  `https://github.com/kamilladhani` secondary.
- **No email address and no résumé download at launch** — Kamil has no current résumé, and the
  audience (recruiters, LinkedIn visitors) already contacts through LinkedIn. Adding either later
  is a one-line change.

### Page: Flipslap case study (`/projects/flipslap/`)

A Markdown/MDX page in the same visual style: what it is, the problem (real-time slap timing
across web + native), architecture (shared deterministic engine used by server, bots and clients;
protocol package; Cloudflare-hosted web), notable decisions, and what's next. Includes the
playable demo and a link to play the full game.

### Interactive demos (React islands)

- **Flipslap mini-round** — a short single-player "slap the pile" round against one bot, running
  the **real engine** in the browser. Must work on touch and keyboard.
- **Whereland mini-game** — "find this country" on a small map using Whereland's engine and data.
  **Lower priority**: it can be cut or replaced by a recording if it turns out heavy.
- Both load on visitor intent (`client:visible` or a "Play" button), never on initial page load.
- Other projects (Crewcapade, Civic Hub, Pickleball) use **static screenshots** at launch;
  short looping screen recordings may replace them later.

### Content kept/removed

- Keep: `CNAME`, the employer logos in `img/` if used.
- **Remove `simon/`** and its images (`pidgey`, `zapdos`, `zapdos-r`, `mystery-poke`) — Kamil's
  decision; it stays in git history.
- Remove: Bootstrap, jQuery, Font Awesome, magnific-popup, scrollreveal, LESS/SCSS, Gulp, old
  portfolio images, old `index.html`, `js/analytics.js` (Universal Analytics `UA-…` stopped
  collecting data in 2024, so it's dead code).
- Add `.superpowers/` to `.gitignore`.

## Calls Claude made (Kamil can override)

- **Engine sharing:** `scripts/sync-engines.mjs` builds each private engine into
  `src/vendor/<engine>/` as a minified ES module plus `.d.ts` types and a `SOURCE.md` recording the
  source commit. Reason: the site must build in CI without access to the private repos.
- **Whereland data:** ship a trimmed/simplified shape set for the demo and lazy-load it only when
  the demo starts.
- **Deploy:** GitHub Actions workflow (`withastro/action` + `actions/deploy-pages`) on push to
  `master`; Pages source switches from "branch" to "GitHub Actions" (a repo setting Kamil changes).
- **Analytics:** none at launch.
- **Status pill copy, stack chips:** taken from each repo's README/config; Kamil to correct.

## Facts settled during review

- **Source repos are private** (`ers-remix`, `country-guessing-game`, `crewquest`,
  `pickleball-tournament`, `EventScheduler`, `video-creater`); only `kamukazu-apps` and this site repo
  are public. (An earlier check wrongly said public; it had used saved git credentials.) Kamil chose
  to keep them private, so this repo ships only a **minified bundle and comment-free type
  declarations** of each engine — never their TypeScript source — and no page links to those repos. Whereland
  shapes are Natural Earth (public domain) and country data is mledoze/countries (ODbL 1.0); credit
  both on the demo.
- **Flipslap hosting:** web on Cloudflare Workers (`https://flipslap-web.litara-app.workers.dev/`),
  game server on Render, database on Neon. Case study may describe engine, protocol, server and
  deploy at the level of its README and docs (Kamil's own project; no source code or links to the private repo).
- **Live URLs:** Crewcapade `https://crewcapade.com/`; Civic Hub `https://civic.the.ismaili/`;
  Pickleball demo `https://pickleball-tournament-naig.pages.dev/`. EventScheduler and Video Creator
  have no public deployment — no link (Claude's call), or a GitHub link if Kamil wants.
- **Screenshots:** captured at 1280×800 from the live sites during brainstorming (Flipslap,
  Crewcapade, Civic Hub, Pickleball); Whereland uses its store feature graphic
  (`country-guessing-game/apps/mobile/store/graphics/feature-graphic.png`). Builder re-captures
  with headless Chrome at build-plan time and commits them under `src/assets/projects/`.
- **Experience dates/titles:** from the current `index.html` — Boosted, Senior Software Developer,
  Sept 2023–present; Elemy, Senior Software Engineer (Frontend), Oct 2021–Dec 2022; Cayenta,
  Software Developer (Full-stack), May 2017–Sept 2021; Karos Health, Software Developer,
  Jan–Apr 2016; Grand River Hospital, Computer Programmer, May–Aug 2015.
- **Archive:** names only, no links: Quadris, Snake, JSketch, Slots, Notes, Odds, KLTennis,
  Retropie, Cognitive Tennis, Personal Website 1.0/2.0 (Claude's call).
- **Whereland demo budget (Claude's call):** plain SVG with the engine's `geo.ts`, no map library;
  demo data ≤150 KB gzipped (simplify/trim shapes, e.g. a regional subset). Over budget → ship a
  recording instead.
- **Deploy details (Claude's call):** `site: https://www.kamilladhani.com`, `base: /`, Node 22,
  npm, `@astrojs/sitemap` included. `CNAME` moves to `public/`.
- **GitHub URL:** `https://github.com/kamilladhani`.

## Left to the builder

- Astro project layout, component breakdown, CSS approach (plain CSS / CSS modules), font loading.
- Responsive behaviour of the bento (stacks to one column on phones; no horizontal scroll).
- Exact demo game rules/length, as long as they use the real engine and are short (≈30–60s).
- Image optimisation (Astro `<Image>`), meta/OG tags, favicon, 404 page.
- Accessibility basics: contrast on dark theme, focus states, reduced-motion respect.
