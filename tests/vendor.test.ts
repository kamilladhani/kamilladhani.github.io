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
