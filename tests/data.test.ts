import { expect, test } from "vitest";
import { archive, featured, more } from "~/data/projects";
import { jobs } from "~/data/experience";

test("featured order", () => expect(featured.map((p) => p.slug)).toEqual(["flipslap", "whereland", "litara", "santa-sealed", "crewcapade", "rallyday", "civic"]));
test("civic links to the initiative catalogue", () => expect(featured.find((p) => p.slug === "civic")!.primary.href).toBe("https://the.ismaili/service/ismaili-civic/hub/public/initiatives"));
test("links are https or site-relative", () => {
  const hrefs = [...featured.flatMap((p) => [p.primary.href, p.secondary?.href, p.appStore, p.googlePlay]), ...more.map((p) => p.href)].filter(Boolean);
  for (const h of hrefs) expect(h).toMatch(/^(https:\/\/|\/|#)/);
});
test("flipslap links to case study", () => expect(featured[0].secondary!.href).toBe("/projects/flipslap/"));
test("whereland is live on web, iOS and Android", () => {
  expect(featured[1].status).toBe("live");
  expect(featured[1].statusLabel).toBe("Web · iOS · Android");
});
test("App Store links for Flipslap and Whereland", () => {
  expect(featured[0].appStore).toBe("https://apps.apple.com/app/id6838099862");
  expect(featured[1].appStore).toBe("https://apps.apple.com/app/id6840721476");
});
test("archive names", () =>
  expect(archive).toEqual(["Quadris", "Snake", "JSketch", "Slots", "Notes", "Odds", "KLTennis", "Retropie", "Cognitive Tennis", "Personal Website 1.0", "Personal Website 2.0"]));
test("jobs newest first", () => expect(jobs.map((j) => j.company)).toEqual(["Boosted", "Elemy", "Cayenta"]));

test("Litara links to the live web, iOS and Android releases", () => {
  const card = featured.find((p) => p.slug === "litara")!;
  expect(card.statusLabel).toBe("Web · iOS · Android");
  expect(card.primary.href).toBe("https://www.litara.app/");
  expect(card.appStore).toBe("https://apps.apple.com/app/id6788576490");
});
