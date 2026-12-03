import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { distHtmlFiles, readDist } from "./helpers";

test("case study page exists with live link", () => {
  const html = readDist("projects/flipslap/index.html");
  expect(html).toContain("How it's built");
  expect(html).toContain("https://flipslap-web.litara-app.workers.dev/");
  expect(html).not.toContain("github.com/kamilladhani/ers-remix");
});
test("404 page exists", () => expect(existsSync("dist/404.html")).toBe(true));
test("sitemap exists", () => expect(existsSync("dist/sitemap-index.xml")).toBe(true));
test("favicon and og image ship", () => {
  expect(existsSync("dist/favicon.svg")).toBe(true);
  expect(existsSync("dist/og.png")).toBe(true);
});
test("every page has title, description, og:title and viewport", () => {
  for (const f of distHtmlFiles()) {
    const html = readFileSync(f, "utf8");
    expect(html, f).toMatch(/<title>[^<]+<\/title>/);
    expect(html, f).toContain('name="description"');
    expect(html, f).toContain('property="og:title"');
    expect(html, f).toContain('name="viewport"');
  }
});

test("no page links to a private project repo", () => {
  const privateRepos = ["ers-remix", "country-guessing-game", "crewquest", "pickleball-tournament", "EventScheduler", "video-creater"];
  for (const f of distHtmlFiles()) for (const r of privateRepos) expect(readFileSync(f, "utf8"), f).not.toContain(`github.com/kamilladhani/${r}`);
});
test("case study links the App Store", () => expect(readDist("projects/flipslap/index.html")).toContain("https://apps.apple.com/app/id6838099862"));
