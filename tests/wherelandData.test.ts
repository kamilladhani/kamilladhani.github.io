import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { DemoData } from "~/demos/whereland/findRound";

const raw = () => readFileSync("public/demos/whereland-europe.json");
const data = (): DemoData => JSON.parse(raw().toString("utf8"));

test("gzipped demo data is at most 150 KB", () => expect(gzipSync(raw()).length).toBeLessThanOrEqual(150 * 1024));
test("only European countries are playable", () =>
  expect(data().countries.countries.every((c) => c.region === "Europe")).toBe(true));
test("every playable country has a shape", () => {
  const d = data();
  for (const c of d.countries.countries) expect(d.shapes[c.id]?.length, c.id).toBeGreaterThan(0);
});
test("context land is inert", () => {
  const d = data();
  const ids = new Set(d.countries.countries.map((c) => c.id));
  for (const id of Object.keys(d.shapes)) expect(ids.has(id) || id.startsWith("~"), id).toBe(true);
});
test("carries attribution", () => {
  const a = data().countries.attribution.join(" ");
  expect(a).toContain("Natural Earth");
  expect(a).toContain("ODbL");
});
