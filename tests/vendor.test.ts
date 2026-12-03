import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { read } from "./helpers";
import { findSlap, rulesFromPreset, type Card } from "~/vendor/flipslap-engine";
import { createCountryIndex, type CountriesFile } from "~/vendor/whereland-engine";

test("flipslap SOURCE.md records repo and commit", () =>
  expect(read("src/vendor/flipslap-engine/SOURCE.md")).toMatch(/kamilladhani\/ers-remix@[0-9a-f]{7,40}/));
test("whereland SOURCE.md records repo and commit", () =>
  expect(read("src/vendor/whereland-engine/SOURCE.md")).toMatch(/kamilladhani\/country-guessing-game@[0-9a-f]{7,40}/));
test("flipslap engine finds a double", () => {
  const pile: Card[] = [
    { id: 1, kind: "standard", rank: "7", suit: "S" },
    { id: 2, kind: "standard", rank: "7", suit: "H" },
  ];
  expect(findSlap(pile, rulesFromPreset("classic").slaps)).toBe("double");
});
test("whereland engine is importable", () => expect(typeof createCountryIndex).toBe("function"));
// type-only use keeps CountriesFile export checked by astro check
export type _C = CountriesFile;

// The engines' repos are private: only a minified bundle and comment-free type declarations may ship here.
const vendorFiles = (dir: string) => readdirSync(`src/vendor/${dir}`);
for (const dir of ["flipslap-engine", "whereland-engine"]) {
  test(`${dir} ships no TypeScript source`, () => {
    const sources = vendorFiles(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"));
    expect(sources).toEqual([]);
  });
  test(`${dir} bundle is a single minified file without comments`, () => {
    const js = read(`src/vendor/${dir}/index.js`);
    expect(js).not.toMatch(/\/\*\*|^\s*\/\/ /m);
    expect(js.split("\n").length).toBeLessThan(5);
  });
  test(`${dir} type declarations carry no comments`, () => {
    for (const f of vendorFiles(dir).filter((f) => f.endsWith(".d.ts"))) expect(read(`src/vendor/${dir}/${f}`), f).not.toMatch(/\/\*\*|\/\/ /);
  });
}
