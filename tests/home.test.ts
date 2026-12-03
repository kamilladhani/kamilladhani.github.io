import { expect, test } from "vitest";
import { readDist } from "./helpers";

const html = () => readDist("index.html");
const text = () => html().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("hero headline", () => {
  expect(text()).toContain("I build products");
  expect(text()).toContain("actually use.");
});
test("featured titles in order", () => {
  const t = text();
  const idx = ["Flipslap", "Crewcapade", "Ismaili Civic Hub", "Whereland"].map((s) => t.indexOf(s));
  expect(idx.every((i) => i >= 0)).toBe(true);
  expect([...idx].sort((a, b) => a - b)).toEqual(idx);
});
test("links civic new home", () => expect(html()).toContain("https://civic.the.ismaili/"));
test("links LinkedIn", () => expect(html()).toContain("https://www.linkedin.com/in/kamilladhani/"));
test("links Flipslap case study", () => expect(html()).toContain("/projects/flipslap/"));
test("has archive", () => expect(text()).toContain("Archive"));
test("no résumé", () => expect(text().toLowerCase()).not.toContain("résumé"));
test("has viewport meta", () => expect(html()).toContain('<meta name="viewport"'));
test("contact anchor", () => expect(html()).toContain('id="contact"'));
