import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { distHtmlFiles, readDist } from "./helpers";

test("case study page exists with live link", () => {
  const html = readDist("projects/flipslap/index.html");
  expect(html).toContain("How it's built");
  expect(html).toContain("https://flipslap.com/");
  expect(html).not.toContain("github.com/kamilladhani/ers-remix");
});
test("404 page exists", () => expect(existsSync("dist/404.html")).toBe(true));
test("sitemap exists", () => expect(existsSync("dist/sitemap-index.xml")).toBe(true));
test("favicon and og image ship", () => {
  expect(existsSync("dist/favicon.svg")).toBe(true);
  expect(existsSync("dist/og.png")).toBe(true);
});
test("each page has a title, description, viewport and appropriate indexing metadata", () => {
  for (const f of distHtmlFiles()) {
    const html = readFileSync(f, "utf8");
    expect(html, f).toMatch(/<title>[^<]+<\/title>/);
    expect(html, f).toContain('name="description"');
    if (f.endsWith("404.html")) {
      expect(html).toContain('name="robots" content="noindex"');
      expect(html).not.toMatch(/property="og:|rel="canonical"/);
    } else {
      expect(html, f).toContain('property="og:title"');
      expect(html, f).toContain('rel="canonical"');
    }
    expect(html, f).toContain('name="viewport"');
  }
});

test("no page links to a private project repo", () => {
  const privateRepos = ["secret-santa", "ers-remix", "country-guessing-game", "crewquest", "pickleball-tournament", "EventScheduler", "video-creater"];
  for (const f of distHtmlFiles()) for (const r of privateRepos) expect(readFileSync(f, "utf8"), f).not.toContain(`github.com/kamilladhani/${r}`);
});
test("case study links the App Store", () => expect(readDist("projects/flipslap/index.html")).toContain("https://apps.apple.com/app/id6838099862"));

test("Flipslap shows the current release and responsive architecture", () => {
  const html = readDist("projects/flipslap/index.html");
  expect(html).toContain("Web · iOS · Android");
  expect(html).toContain("https://play.google.com/store/apps/details?id=app.flipslap.android");
  expect(html).not.toContain("store preparation");
  expect(html).toContain('href="/#projects"');
  const diagram = html.match(/<figure\b[\s\S]*?<\/figure>/)?.[0];
  for (const name of ["web (Next.js)", "mobile (Expo)", "client", "protocol", "WebSocket", "server (rooms, bots)", "Postgres", "engine"]) {
    expect(diagram).toContain(name);
  }
  expect(html).not.toContain("<pre");
});

test("discovery points to the live sitemap and branded share cards", () => {
  expect(readDist("robots.txt")).toContain("Sitemap: https://www.kamilladhani.com/sitemap-index.xml");
  for (const [file, image] of [["index.html", "og.png?v=2"], ["projects/flipslap/index.html", "og-flipslap.png"]]) {
    const html = readDist(file);
    expect(html).toContain(`property="og:image" content="https://www.kamilladhani.com/${image}"`);
    expect(html).toContain('rel="sitemap"');
    const png = readFileSync("dist/" + image.split("?")[0]);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  }
});
