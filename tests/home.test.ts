import { expect, test } from "vitest";
import { readDist } from "./helpers";

const html = () => readDist("index.html");
const text = () => html().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("hero headline", () => {
  expect(text()).toContain("I build software that brings people together.");
  expect(text()).toContain("Waterloo Computer Science grad and full-stack developer");
  expect(text()).not.toContain("actually use");
});
test("hero serves the portrait locally at responsive sizes", () => {
  const hero = html().match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  const portrait = hero?.match(/<img\b[^>]*alt="Kamil Ladhani"[^>]*>/)?.[0];
  expect(portrait).toContain('src="/_astro/');
  expect(portrait).toMatch(/srcset="[^"]* 88w[^"]* 440w/);
  expect(portrait).toContain('loading="eager"');
});
test("LinkedIn and GitHub buttons carry icons", () => {
  const btns = html().match(/<a[^>]*class="btn[^"]*"[^>]*href="https:\/\/(www\.linkedin|github)\.com[^>]*>[\s\S]*?<\/a>/g) ?? [];
  expect(btns.length).toBe(4);
  for (const b of btns) expect(b).toMatch(/<svg[^>]*aria-hidden="true"/);
});
test("featured titles in order", () => {
  const t = text();
  const idx = ["Flipslap", "Whereland", "Litara", "Santa Sealed", "Crewcapade", "Rallyday", "Ismaili Civic Hub"].map((s) => t.indexOf(s));
  expect(idx.every((i) => i >= 0)).toBe(true);
  expect([...idx].sort((a, b) => a - b)).toEqual(idx);
});
test("App Store buttons carry the Apple icon", () => {
  for (const id of ["6838099862", "6840721476"]) {
    expect(html()).toMatch(new RegExp(`<a[^>]*href="https://apps\\.apple\\.com/app/id${id}"[^>]*>\\s*<svg[^>]*aria-hidden="true"`));
  }
});
test("links the public Civic initiative catalogue", () => expect(html()).toContain("https://the.ismaili/service/ismaili-civic/hub/public/initiatives"));
test("the Civic card and full view show the public homepage", () => {
  const images = html().match(/<img\b[^>]*alt="Ismaili Civic Hub homepage[^"]*Roots for Change[^"]*"[^>]*>/g) ?? [];
  expect(images).toHaveLength(2);
  expect(images[0]).toContain('srcset="/_astro/civic-homepage.');
  expect(images[1]).toContain('data-src="/_astro/civic-homepage.');
});
test("links LinkedIn", () => expect(html()).toContain("https://www.linkedin.com/in/kamilladhani/"));
test("links Flipslap case study", () => expect(html()).toContain("/projects/flipslap/"));
test("has archive", () => expect(text()).toContain("Archive"));
test("no résumé", () => expect(text().toLowerCase()).not.toContain("résumé"));
test("has viewport meta", () => expect(html()).toContain('<meta name="viewport"'));
test("contact anchor", () => expect(html()).toContain('id="contact"'));
test("Projects is the first hero link and Experience stays in the navigation", () => {
  const hero = html().match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  expect(hero?.match(/<a [^>]*>/)?.[0]).toMatch(/class="btn btn-primary" href="#projects"/);
  expect(html().match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0]).toContain('href="/#experience"');
});

test("only playable cards render a demo, before their external actions", () => {
  const cards = html().match(/<article\b[^>]*>[\s\S]*?<\/article>/g) ?? [];
  expect(cards).toHaveLength(7);
  const demos = cards.filter(card => card.includes('class="demo"'));
  expect(demos).toHaveLength(2);
  for (const [index, slug] of ["flipslap", "whereland"].entries()) {
    expect(demos[index]).toContain(`id="play-${slug}"`);
    expect(demos[index]).toMatch(/<button[^>]*>Start a round<\/button>[\s\S]*class="actions"/);
  }
  for (const card of cards) {
    expect(card).toMatch(/class="actions"[^>]*><a [^>]*href=/);
    if (!demos.includes(card)) {
      expect(card).toContain('<img');
      expect(card).not.toMatch(/sign-in|Start a round/i);
    }
  }
});

test("project actions use both public Civic collections and direct game links", () => {
  expect(html()).toContain('href="https://the.ismaili/service/ismaili-civic/hub/public/events"');
  expect(html()).toContain('href="https://flipslap.com/"');
  expect(html()).toContain('href="https://playwhereland.com/"');
  expect(html()).not.toContain("flipslap.pages.dev");
  expect(html()).not.toMatch(/civic\.the\.ismaili|workers\.dev/);
  expect(html().match(/aria-label="App Store for /g)).toHaveLength(4);
  expect(html().match(/aria-label="View full image of /g)).toHaveLength(5);
});

test("the static page hides game controls until the loader is ready", () => {
  expect(html().match(/class="controls" hidden/g)).toHaveLength(2);
  expect(html()).not.toMatch(/<astro-island|whereland-europe\.json/);
  for (const mode of ["timed", "practice", "map", "capitals"]) {
    expect(html()).toContain(`data-mode="${mode}"`);
  }
});

test("each mobile project links to its own public listings", () => {
  const page = html();
  const listings = [
    ["Flipslap", "app.flipslap.android", "6838099862"],
    ["Whereland", "com.whereland.daily", "6840721476"],
    ["Litara", "com.litara.books", "6788576490"],
    ["Santa Sealed", "com.mistlemark.app", "6848317964"],
    ["Crewcapade", "com.crewcapade.app", null],
  ];
  expect(page.match(/aria-label="Google Play for /g)).toHaveLength(5);
  for (const [title, android, ios] of listings) {
    const card = page.match(/<article\b[^>]*>[\s\S]*?<\/article>/g)?.find(item => item.includes(`>${title}</h3>`));
    expect(card).toContain(`href="https://play.google.com/store/apps/details?id=${android}" aria-label="Google Play for ${title}"`);
    if (ios) expect(card).toContain(`href="https://apps.apple.com/app/id${ios}" aria-label="App Store for ${title}"`);
    else expect(card).not.toContain("apps.apple.com");
  }
});

test("project links open the public experiences", () => {
  expect(html()).toContain('href="https://mistlemark.pages.dev/"');
  expect(html()).toContain('href="https://crewcapade.com/about"');
  expect(html()).toContain('href="https://pickleball-tournament-preview.pages.dev/t/demo/courts"');
  expect(html()).not.toContain("pickleball-tournament-naig.pages.dev");
});
