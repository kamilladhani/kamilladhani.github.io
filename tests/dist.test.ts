import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { distCss, distHtmlFiles, readDist } from "./helpers";

test("ships CNAME for the custom domain", () => expect(readDist("CNAME").trim()).toBe("www.kamilladhani.com"));
test("never emits kamukazu-apps", () => expect(existsSync("dist/kamukazu-apps")).toBe(false));
test("simon is gone", () => expect(existsSync("dist/simon")).toBe(false));
test("builds at least one page", () => expect(distHtmlFiles().length).toBeGreaterThan(0));
test("no email anywhere", () => {
  for (const f of distHtmlFiles()) expect(readFileSync(f, "utf8")).not.toMatch(/mailto:|@hotmail|@gmail/);
});
test("sections keep the .wrap side padding", () => {
  const css = distCss();
  expect(css).not.toMatch(/\.section\{[^}]*padding:\s*40px 0[;}]/);
});
test("on phones, grouped buttons stretch to fill their row", () => {
  // The minifier writes "(max-width: 600px)" as "(width<=600px)" and "flex: 1 1 auto" as "flex:auto".
  expect(distCss()).toMatch(/@media \((?:max-width:\s*|width<=)600px\)\s*\{[^@]*\.btn-row\s*>\s*\.btn[^{]*\{[^}]*flex:\s*(?:1 1 )?auto/);
});
