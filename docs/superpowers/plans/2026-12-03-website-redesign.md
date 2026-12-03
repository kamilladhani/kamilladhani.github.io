# kamilladhani.com Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 2017 Bootstrap site with a dark "Product showcase" Astro site that leads with Kamil's 2026 side projects, includes playable Flipslap and Whereland demos, and a Flipslap "how it's built" page.

**Architecture:** Astro static site; all content lives in typed data files rendered by small `.astro` components. The two demos are React islands hydrated only on visitor intent, each running the real game engine vendored from its public repo. GitHub Actions builds and deploys to GitHub Pages on `www.kamilladhani.com`.

**Tech Stack:** Astro (current stable), `@astrojs/react`, `@astrojs/mdx`, `@astrojs/sitemap`, React 19, TypeScript (strict), Vitest, Node 22, npm.

**Spec:** `docs/superpowers/specs/2026-12-03-website-redesign-design.md`

## Global Constraints

- Hosting: GitHub Pages, custom domain `www.kamilladhani.com` (`public/CNAME`), `site: "https://www.kamilladhani.com"`, `base: "/"`.
- Never emit any path under `kamukazu-apps/` (served by the separate `kamilladhani/kamukazu-apps` repo).
- No email address, no `mailto:`, no résumé link anywhere. Contact = LinkedIn `https://www.linkedin.com/in/kamilladhani/` (primary), GitHub `https://github.com/kamilladhani`.
- No GreenShield/Elemy/Boosted-client work; employers only as one-line Experience rows.
- No invented facts in copy (location, metrics, user counts).
- Colours: bg `#0d0f14`, panel `#151821`, line `#262a36`, text `#e8eaf0`, muted `#8b90a0`, soft `#a3a8b8`, accent `#7cf0c4`. Card radius 18px.
- Demo JS and Whereland map data load only on visitor intent (`client:visible` or a Play button), never on initial page load.
- No analytics.
- Whereland demo must show attribution: "Country shapes: Natural Earth (public domain). Country data: mledoze/countries (ODbL 1.0)."
- Layout works at 375px wide with no horizontal scroll.

## Review Focus

- **Phone width (375px):** bento collapses to one column, cards don't overflow, demos fit and are tappable — pinned by the dist check in Task 7 for viewport meta, and a manual 375px browser check in Task 7.
- **Keyboard-only / touch-only player in the Flipslap demo:** Space/Enter and tap both slap; focus is visible — pinned by `slapRound` tests being input-agnostic plus Task 4 Step 6 manual check.
- **Visitor slaps spam-tapping:** repeated slaps on a non-slap pile must cost points, not farm them — pinned by `spamSlapsLoseScore` test in Task 4.
- **Whereland tap on ocean / tiny country:** ocean tap is a miss with no crash; marker countries are tappable — pinned by `oceanTapIsMiss` and `markerCountryHit` tests in Task 6.
- **Stale vendored engine:** sync script records the source commit so drift is visible — pinned by `SOURCE.md` assertion in Task 3.

---

### Task 1: Replace the old site with an Astro skeleton that deploys

**Files:**
- Delete: `index.html`, `css/`, `less/`, `scss/`, `js/`, `vendor/`, `gulpfile.js`, `simon/`, `img/portfolio/`, `img/header.jpg`, `img/mac*.jp*g`, `img/pidgey.png`, `img/mystery-poke.png`, `img/zapdos*.png`, all `.DS_Store`
- Move: `CNAME` → `public/CNAME`; employer logos `img/{boosted_technology_logo.jpeg,cayenta.jpeg,elemy.png,grh.jpeg,karoshealth.png}` → `src/assets/logos/`
- Replace: `package.json`
- Create: `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `.github/workflows/deploy.yml`, `src/pages/index.astro` (placeholder), `vitest.config.ts`, `tests/dist.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `check` (`astro check`), `test` (`vitest run`), `test:dist` (`npm run build && vitest run tests/dist.test.ts`). Helper `readDist(path: string): string` in `tests/helpers.ts` reading from `dist/`.

- [ ] **Step 1:** Delete the old files listed above with `git rm -r`; move `CNAME` and logos with `git mv`.
- [ ] **Step 2:** Scaffold Astro by hand (not `create astro`, to keep the repo root): `npm i astro @astrojs/react @astrojs/mdx @astrojs/sitemap react react-dom` and `npm i -D vitest typescript @astrojs/check @types/react @types/react-dom`. Config: `site`/`base` per Global Constraints, integrations react, mdx, sitemap; `tsconfig` extends `astro/tsconfigs/strict`.
- [ ] **Step 3:** `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `.superpowers/`, `.DS_Store`.
- [ ] **Step 4: Write the failing dist test** `tests/dist.test.ts`:

```ts
test("ships CNAME for the custom domain", () => expect(readDist("CNAME").trim()).toBe("www.kamilladhani.com"));
test("never emits kamukazu-apps", () => expect(existsSync("dist/kamukazu-apps")).toBe(false));
test("simon is gone", () => expect(existsSync("dist/simon")).toBe(false));
test("no email anywhere", () => {
  for (const f of globSync("dist/**/*.html")) expect(readFileSync(f, "utf8")).not.toMatch(/mailto:|@hotmail|@gmail/);
});
```

- [ ] **Step 5:** Run `npm run test:dist` — expected FAIL (no build yet / missing CNAME), then add `src/pages/index.astro` placeholder and re-run — expected PASS.
- [ ] **Step 6:** `.github/workflows/deploy.yml`: on push to `master` + `workflow_dispatch`; `withastro/action` (node-version 22, package-manager npm) then `actions/deploy-pages`; permissions `pages: write`, `id-token: write`.
- [ ] **Step 7:** Commit `chore: replace legacy site with Astro skeleton`.

> Kamil must switch **Settings → Pages → Source** to "GitHub Actions" before the first deploy. Do not merge to `master` until he has.

### Task 2: Typed content data

**Files:**
- Create: `src/data/types.ts`, `src/data/projects.ts`, `src/data/experience.ts`, `src/data/site.ts`, `tests/data.test.ts`
- Create: `scripts/capture-screenshots.sh`, `src/assets/projects/{flipslap,crewcapade,civic,pickleball}.png`, `src/assets/projects/whereland.png`

**Interfaces:**
- Produces:
```ts
type Status = "live" | "soon";
interface Link { label: string; href: string; }
interface FeaturedProject { slug: "flipslap"|"crewcapade"|"civic"|"whereland"; title: string; blurb: string;
  status: Status; statusLabel: string; stack: string[]; image: ImageMetadata; primary: Link;
  secondary?: Link; layout: "tall"|"normal"|"wide"; demo?: "flipslap"|"whereland"; }
interface MinorProject { title: string; blurb: string; meta: string; href?: string; }
interface Job { company: string; title: string; summary: string; dates: string; logo?: ImageMetadata; }
export const featured: FeaturedProject[]; export const more: MinorProject[]; export const archive: string[];
export const jobs: Job[]; export const earlierJobs: string; // "Karos Health, Grand River Hospital"
export const site: { name: "Kamil Ladhani"; role: "Senior Software Developer at Boosted"; linkedin: string; github: string; };
```

- [ ] **Step 1: Write failing tests** `tests/data.test.ts`:

```ts
test("featured order", () => expect(featured.map(p => p.slug)).toEqual(["flipslap","crewcapade","civic","whereland"]));
test("civic links to new home", () => expect(featured.find(p=>p.slug==="civic")!.primary.href).toBe("https://civic.the.ismaili/"));
test("links are https or site-relative", () => {
  const hrefs = [...featured.flatMap(p => [p.primary.href, p.secondary?.href]), ...more.map(p => p.href)].filter(Boolean);
  for (const h of hrefs) expect(h).toMatch(/^(https:\/\/|\/|#)/);
});
test("flipslap links to case study", () => expect(featured[0].secondary!.href).toBe("/projects/flipslap/"));
test("whereland is coming soon", () => expect(featured[3].status).toBe("soon"));
test("archive names", () => expect(archive).toEqual(["Quadris","Snake","JSketch","Slots","Notes","Odds","KLTennis","Retropie","Cognitive Tennis","Personal Website 1.0","Personal Website 2.0"]));
test("jobs newest first", () => expect(jobs.map(j=>j.company)).toEqual(["Boosted","Elemy","Cayenta"]));
```

- [ ] **Step 2:** Run `npx vitest run tests/data.test.ts` — FAIL.
- [ ] **Step 3:** Write the data. Values from spec "Facts settled during review" and "Page: Home": Flipslap primary `https://flipslap-web.litara-app.workers.dev/` ("Play now"), Crewcapade `https://crewcapade.com/`, Civic `https://civic.the.ismaili/`, Whereland primary is the in-page demo anchor `#play-whereland` ("Try it"). `more`: Pickleball (href `https://pickleball-tournament-naig.pages.dev/`, meta "React · Cloudflare · 2026"), EventScheduler ("React · Firebase · 2023", no href), Video Creator ("Python · Mac app · 2026", no href). Stack chips from each repo's README/package.json. Jobs per spec dates, displayed as `2023 – now`, `2021 – 2022`, `2017 – 2021`.
- [ ] **Step 4:** `scripts/capture-screenshots.sh` — headless Chrome `--window-size=1280,800 --virtual-time-budget=8000 --screenshot=` for the four live URLs; copy Whereland's `apps/mobile/store/graphics/feature-graphic.png` from `${WHERELAND_REPO:-../country-guessing-game}`. Run it; eyeball each PNG.
- [ ] **Step 5:** Run tests — PASS. Commit `feat: add typed site content and project screenshots`.

### Task 3: Vendor the two game engines

**Files:**
- Create: `scripts/sync-engines.mjs`, `src/vendor/flipslap-engine/` (copy of `ers-remix/packages/engine/src/*.ts`), `src/vendor/whereland-engine/` (copy of `country-guessing-game/packages/engine/src/*.ts`), each with `SOURCE.md`; `tests/vendor.test.ts`

**Interfaces:**
- Produces: `import { findSlap, makeDeck, shuffle, mulberry32, rulesFromPreset, type Card, type SlapPattern } from "~/vendor/flipslap-engine"` and `import { createCountryIndex, createTapIndex, judgeTap, getCountry, type CountriesFile, type ShapesFile, type Point } from "~/vendor/whereland-engine"`. Add `"~/*": ["src/*"]` path alias.

- [ ] **Step 1: Failing test** `tests/vendor.test.ts`:

```ts
test("flipslap SOURCE.md records repo and commit", () => expect(read("src/vendor/flipslap-engine/SOURCE.md")).toMatch(/kamilladhani\/ers-remix@[0-9a-f]{7,40}/));
test("whereland SOURCE.md records repo and commit", () => expect(read("src/vendor/whereland-engine/SOURCE.md")).toMatch(/kamilladhani\/country-guessing-game@[0-9a-f]{7,40}/));
test("flipslap engine finds a double", () => {
  const pile = [{id:1,kind:"standard",rank:"7",suit:"S"},{id:2,kind:"standard",rank:"7",suit:"H"}] as const;
  expect(findSlap(pile, rulesFromPreset("classic").slaps)).toBe("double");
});
```

- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** `scripts/sync-engines.mjs` — reads `FLIPSLAP_REPO` (default `../ers-remix`) and `WHERELAND_REPO` (default `../country-guessing-game`), copies `packages/engine/src/*.ts` excluding `*.test.ts`, writes `SOURCE.md` with `kamilladhani/<repo>@<git rev-parse HEAD>` and the date. Run it (from the main checkout, the repos are at `/Users/kamilladhani/Documents/github/`).
- [ ] **Step 4:** Run tests and `npm run check` — PASS (fix only type-config issues, never edit vendored code). Commit `feat: vendor Flipslap and Whereland engines`.

### Task 4: Flipslap "slap trainer" demo

A 30-second solo round: cards from a seeded, shuffled single deck flip onto the pile every 900 ms; the visitor slaps when the pile shows a Classic-preset slap. Judged by the real `findSlap`.

**Files:**
- Create: `src/demos/flipslap/slapRound.ts`, `src/demos/flipslap/SlapTrainer.tsx`, `src/demos/flipslap/slapTrainer.css`, `tests/slapRound.test.ts`

**Interfaces:**
- Consumes: Task 3 Flipslap exports.
- Produces:
```ts
interface RoundState { pile: Card[]; deck: Card[]; score: number; streak: number; lastResult: null | { kind: "hit"; pattern: SlapPattern } | { kind: "miss" } | { kind: "bad" }; over: boolean; }
function newRound(seed: number): RoundState;
function flip(s: RoundState): RoundState;   // moves deck[0] onto pile; missed open slap => lastResult "miss", streak 0; deck empty => over
function slap(s: RoundState): RoundState;   // findSlap(pile, classic) ? +1 (+1 bonus if streak≥3), clear pile : score-1 (min 0), "bad"
export const FLIP_MS = 900; export const ROUND_MS = 30_000;
<SlapTrainer client:visible /> // default export
```

- [ ] **Step 1: Failing tests** `tests/slapRound.test.ts`: `newRoundIsDeterministic` (same seed → same deck order), `slapOnDoubleScores` (pile 7♠,7♥ → score 1, pile cleared, lastResult hit "double"), `slapOnNothingIsBad` (score floors at 0), `spamSlapsLoseScore` (score 3, three slaps on non-slap pile → 0), `flippingPastSlapIsMiss` (streak resets), `roundEndsWhenDeckEmpty`.
- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement `slapRound.ts` (pure, no timers). **Step 4:** Run — PASS.
- [ ] **Step 5:** `SlapTrainer.tsx`: idle screen with "Play a 30-second round" button (game state created only on click); `setInterval(FLIP_MS)` calls `flip`, `setTimeout(ROUND_MS)` ends; slap on pointerdown of a big SLAP button, Space or Enter; shows top three cards, score, last result with pattern name, final score + "Play again" + "Play the real game →" link. Respect `prefers-reduced-motion`. Styles use Global Constraints colours.
- [ ] **Step 6:** Mount on a scratch page, play with mouse, keyboard only, and at 375px; remove scratch page. Commit `feat: Flipslap slap trainer demo`.

### Task 5: Home page

**Files:**
- Create: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/{Nav,Hero,FeaturedGrid,ProjectCard,MoreProjects,Experience,Footer}.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/home.test.ts`

**Interfaces:**
- Consumes: Task 2 data; `SlapTrainer` (Task 4); `FindCountry` (Task 6) once it exists.
- Produces: `Base.astro` props `{ title: string; description: string; ogImage?: string }`, used by every page.

- [ ] **Step 1: Failing tests** `tests/home.test.ts` against `dist/index.html`: contains "I build products" and "actually use."; contains the four featured titles in order; contains `https://civic.the.ismaili/` and `https://www.linkedin.com/in/kamilladhani/`; contains `/projects/flipslap/`; contains "Archive"; does not contain "Résumé" or "résumé"; has `<meta name="viewport"`.
- [ ] **Step 2:** `npm run test:dist` — FAIL.
- [ ] **Step 3:** Build the components matching the reference mockup and spec "Page: Home" sections 1–6 (nav links Projects · Experience; "Get in touch" → `#contact`; hero buttons LinkedIn primary, GitHub; bento `grid-template-columns: 1.35fr 1fr`, Flipslap `tall`, Whereland `wide`, single column below 760px; screenshots via `astro:assets` `<Image>`; archive in `<details>`; Experience ends "Full history on LinkedIn →"; footer `id="contact"` "Let's talk."). Flipslap tile embeds `<SlapTrainer client:visible />` below its text.
- [ ] **Step 4:** `npm run test:dist` — PASS. Check in the browser at desktop and 375px. Commit `feat: showcase home page`.

### Task 6: Whereland "find this country" demo (lower priority — may be cut)

A 5-question round on Europe: show a country name, visitor taps it on an SVG map; judged by the real `judgeTap`.

**Files:**
- Create: `scripts/build-whereland-demo-data.mjs`, `public/demos/whereland-europe.json`, `src/demos/whereland/findRound.ts`, `src/demos/whereland/FindCountry.tsx`, `tests/findRound.test.ts`, `tests/wherelandData.test.ts`
- Modify: `src/components/FeaturedGrid.astro` (mount on Whereland tile, `id="play-whereland"`)

**Interfaces:**
- Consumes: Task 3 Whereland exports.
- Produces:
```ts
interface DemoData { frame: Frame; viewBox: [number,number,number,number]; countries: CountriesFile; shapes: ShapesFile; }
function newFindRound(data: DemoData, seed: number, length?: 5): FindRound; // picks `length` distinct in-game Europe countries (inGame(c, false))
function answer(r: FindRound, p: Point): FindRound; // judgeTap with RULES marker radius; records correct / hit
<FindCountry client:visible /> // fetches /demos/whereland-europe.json only after "Play"
```

- [ ] **Step 1: Failing tests:** `wherelandData.test.ts` — gzip size of `public/demos/whereland-europe.json` ≤ 150 KB; only `region === "Europe"` countries; every country id has a shape; `attribution` field present. `findRound.test.ts` — `oceanTapIsMiss` (point in Atlantic → incorrect, hit kind "ocean"), `markerCountryHit` (tap at a marker country's `point` → correct), `tapInsideTargetIsCorrect` (country's `point` for a non-marker), `roundHasFiveDistinct`.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Data script: read `packages/data/dist/{countries,shapes}.json` from `WHERELAND_REPO`, keep Europe, round coordinates to 1 decimal, drop rings under ~4 px² area, compute `viewBox` from Europe zoomBoxes plus margin, keep `frame` and `attribution`. Run it.
- [ ] **Step 4:** Implement `findRound.ts`; run tests — PASS. If the size test cannot pass, stop and replace the Whereland demo with the static feature graphic and "Coming soon" (spec allows), and tell Kamil.
- [ ] **Step 5:** `FindCountry.tsx`: "Try it" button → fetch data → SVG `<path>` per country in the Europe `viewBox`; convert pointer to frame coords via `getScreenCTM().inverse()`; flash correct country green / tapped country orange; 5 prompts then score + "Coming to iOS & Android". Attribution line under the map.
- [ ] **Step 6:** Check mouse, touch emulation, 375px. Commit `feat: Whereland find-the-country demo`.

### Task 7: Flipslap case study, metadata, 404, final checks

**Files:**
- Create: `src/pages/projects/flipslap.mdx`, `src/pages/404.astro`, `public/favicon.svg`, `public/og.png`
- Test: `tests/pages.test.ts`

- [ ] **Step 1: Failing tests** `tests/pages.test.ts`: `dist/projects/flipslap/index.html` exists, contains "How it's built" and the live Flipslap URL; `dist/404.html` exists; every `dist/**/*.html` has `<title>`, `meta name="description"`, `og:title`, viewport meta; `dist/sitemap-index.xml` exists.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Case study MDX using `Base.astro`: sections *What it is*, *The hard part* (real-time slap timing across web and native), *Architecture* (deterministic engine shared by server, bots and clients; protocol package; web on Cloudflare Workers, game server on Render, Postgres on Neon), *Decisions worth noting*, *What's next*; embeds `<SlapTrainer client:visible />`; links to play and to `https://github.com/kamilladhani/ers-remix`. Source every claim from `ers-remix/README.md` and `ers-remix/docs/` — no invented numbers. Mark the page draft-for-Kamil's-review in the PR description.
- [ ] **Step 4:** 404 page in site style with link home; favicon (`k.` wordmark in accent); OG image 1200×630 of the hero.
- [ ] **Step 5:** Run `npm run check && npm test && npm run test:dist` — all PASS.
- [ ] **Step 6:** `npm run preview`; click every link on both pages; play both demos; check at 375px; confirm network panel shows no demo chunk or `whereland-europe.json` before interacting. Commit `feat: Flipslap case study, metadata and 404`.
