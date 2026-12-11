import { expect, test } from "vitest";
import { readDist } from "./helpers";

const html = () => readDist("index.html");
const text = () => html().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("hero headline", () => {
  expect(text()).toContain("I build software that brings people together.");
  expect(text()).toContain("help communities organize and friends play together");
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
  const idx = ["Flipslap", "Whereland", "Litara", "Crewcapade", "Ismaili Civic Hub"].map((s) => t.indexOf(s));
  expect(idx.every((i) => i >= 0)).toBe(true);
  expect([...idx].sort((a, b) => a - b)).toEqual(idx);
});
test("App Store buttons carry the Apple icon", () => {
  for (const id of ["6838099862", "6840721476"]) {
    expect(html()).toMatch(new RegExp(`<a[^>]*href="https://apps\\.apple\\.com/app/id${id}"[^>]*>\\s*<svg[^>]*aria-hidden="true"`));
  }
});
test("links civic new home", () => expect(html()).toContain("https://civic.the.ismaili/"));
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
  expect(cards).toHaveLength(5);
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
