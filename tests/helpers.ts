import { readFileSync, globSync } from "node:fs";

export const readDist = (path: string): string => readFileSync(`dist/${path}`, "utf8");
export const read = (path: string): string => readFileSync(path, "utf8");
export const distHtmlFiles = (): string[] => globSync("dist/**/*.html");
export const distCss = (): string =>
  [...globSync("dist/**/*.css"), ...distHtmlFiles()].map((f) => readFileSync(f, "utf8")).join("\n");
