import { expect, test } from "vitest";
import { read } from "./helpers";

test("deploy workflow runs unit and dist tests before publishing", () => {
  const wf = read(".github/workflows/deploy.yml");
  expect(wf).toMatch(/build-cmd:.*npm test/);
  expect(wf).toMatch(/build-cmd:.*npm run test:dist/);
});
