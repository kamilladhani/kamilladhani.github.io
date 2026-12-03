import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { distHtmlFiles, readDist } from "./helpers";

test("ships CNAME for the custom domain", () => expect(readDist("CNAME").trim()).toBe("www.kamilladhani.com"));
test("never emits kamukazu-apps", () => expect(existsSync("dist/kamukazu-apps")).toBe(false));
test("simon is gone", () => expect(existsSync("dist/simon")).toBe(false));
test("builds at least one page", () => expect(distHtmlFiles().length).toBeGreaterThan(0));
test("no email anywhere", () => {
  for (const f of distHtmlFiles()) expect(readFileSync(f, "utf8")).not.toMatch(/mailto:|@hotmail|@gmail/);
});
