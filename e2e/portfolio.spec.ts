import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const startMap = (page: Page) => button(page, "Start a round of Whereland");
const options = (page: Page) => page.getByRole("group", { name: /\/5 ·/ }).getByRole("button");

test("a whole Whereland round, replay and exit work from the keyboard", async ({ page }, info) => {
  const requests: string[] = [];
  page.on("request", request => requests.push(request.url()));
  await page.goto("/");
  const start = startMap(page);
  await expect(start).toBeVisible();
  expect(requests.filter(url => /FindCountry\.|SlapTrainer\.|whereland-europe\.json/.test(url))).toEqual([]);
  await start.press("Enter");
  await expect(start).toBeHidden();
  const choices = options(page);
  for (let i = 1; i <= 5; i++) {
    await expect(choices).toHaveCount(4);
    await expect(choices.first()).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(choices.nth(1)).toBeFocused();
    if (i === 1) await page.locator(".fc").screenshot({ path: info.outputPath("map.png") });
    await page.keyboard.press("Enter");
    await expect(button(page, "Next")).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByText(/You found \d\/5/)).toBeVisible();
  await expect(button(page, "Play again")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(choices.first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(button(page, "Stop")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(start).toBeFocused();
  await button(page, "Capitals quiz for Whereland").press("Enter");
  await expect(choices.first()).toBeFocused();
  await expect(page.getByText(/Which country has/)).toBeVisible();
  await expect(page.getByRole("img", { name: "Map of Europe" })).toHaveCount(0);
  expect(requests.some(url => url.includes("SlapTrainer."))).toBe(false);
});

test("the map recovers from a failed request and accepts a tap", async ({ page }) => {
  await page.route("**/demos/whereland-europe.json", route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto("/");
  await startMap(page).click();
  await expect(button(page, "Retry")).toBeFocused();
  await button(page, "Retry").press("Enter");
  await expect(options(page).first()).toBeFocused();
  await page.getByRole("img", { name: "Map of Europe" }).click();
  await expect(button(page, "Next")).toBeFocused();
});

for (const path of ["/", "/projects/flipslap/"]) {
  test("practice accepts mouse and keyboard on " + path, async ({ page }, info) => {
    await page.goto(path);
    await button(page, "Practice Flipslap").click();
    const slap = button(page, "SLAP");
    await expect(slap).toBeFocused();
    const cards = page.locator(".st-card");
    await expect(cards).toHaveText(["7♠", "K♦", "7♥"]);
    await slap.click();
    await expect(page.getByText("Sandwich! +1", { exact: true })).toBeVisible();
    await expect(slap).toBeDisabled();
    await expect(cards).toHaveText(["7♠", "K♦", "7♥"]);
    await page.locator(".st").screenshot({ path: info.outputPath("practice.png") });
    await button(page, "Next card").click();
    await expect(cards).toHaveCount(1);
    await slap.press("Space");
    await expect(page.getByText("No slap there −1", { exact: true })).toBeVisible();
    await button(page, "Stop").click();
    await expect(button(page, "Play again")).toBeFocused();
    await button(page, "Back").click();
    await expect(button(page, "Practice Flipslap")).toBeFocused();
  });
}

test("Flipslap timeout leaves the map and its controls in place", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await button(page, "Start a round of Flipslap").click();
  await expect(button(page, "SLAP")).toBeFocused();
  await startMap(page).click();
  const choice = options(page).first();
  await expect(choice).toBeFocused();
  const map = page.getByRole("img", { name: "Map of Europe" });
  const before = await map.boundingBox();
  await page.clock.fastForward(31_000);
  await expect(button(page, "Play again")).toBeVisible();
  await expect(choice).toBeFocused();
  expect(await map.boundingBox()).toEqual(before);
});

test("mobile Civic preview zooms and returns focus, with both public routes", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  const civic = page.getByRole("article", { name: "Ismaili Civic Hub" });
  const base = "https://the.ismaili/service/ismaili-civic/hub/public/";
  await expect(civic.getByRole("link", { name: "Explore initiatives" })).toHaveAttribute("href", base + "initiatives");
  await expect(civic.getByRole("link", { name: "Stories of service" })).toHaveAttribute("href", base + "events");
  const open = civic.getByRole("link", { name: /View full image/ });
  await open.scrollIntoViewIfNeeded();
  const preview = open.locator("img");
  await expect.poll(() => preview.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(preview).toHaveCSS("object-fit", "cover");
  expect(await preview.evaluate(img => img.clientWidth === img.parentElement!.clientWidth)).toBe(true);
  await civic.screenshot({ path: info.outputPath("civic.png") });
  await open.press("Enter");
  await expect(button(page, "Close")).toBeFocused();
  const viewer = page.getByRole("dialog", { name: "Ismaili Civic Hub" });
  const full = viewer.getByRole("img", { name: /Roots for Change/ });
  await expect.poll(() => full.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(1200);
  await viewer.screenshot({ path: info.outputPath("civic-full.png") });
  await button(page, "Zoom").click();
  await expect(button(page, "Zoom")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  for (const path of ["/", "/projects/flipslap/", "/404.html"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test.describe("static fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("previews only offer working links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /Start a round|Practice|Capitals/ })).toHaveCount(0);
    await expect(page.locator("#play-flipslap a[href='https://flipslap.com/']")).toBeVisible();
    await expect(page.locator("#play-whereland a[href='https://playwhereland.com/']")).toBeVisible();
    await expect(page.getByRole("link", { name: "App Store for Whereland" })).toBeVisible();
  });
});
