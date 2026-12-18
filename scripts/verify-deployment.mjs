// Exercise old bookmarks and the HTML visitors receive on the production domain.
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

const canonical = "https://www.kamilladhani.com";
async function verify(origin, path, expectedStatus, content) {
  let url = new URL(path, origin);
  for (let hop = 0; hop < 5; hop++) {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      assert(location, `Redirect missing Location at ${url}`);
      const destination = new URL(location, url);
      assert.equal(destination.origin, canonical, `Unexpected redirect from ${url} to ${destination}`);
      url = destination;
      continue;
    }
    assert.equal(url.href, canonical + path);
    assert.equal(response.status, expectedStatus, url.href);
    const html = await response.text();
    assert.match(html, /<h1\b[^>]*>[^<]+/);
    for (const snippet of content) assert(html.includes(snippet), `Missing ${snippet} at ${url}`);
    console.log(`Verified ${origin}${path} → ${url} (${expectedStatus})`);
    return;
  }
  throw new Error(`Too many redirects for ${origin}${path}`);
}

async function check(...args) {
  // GitHub Pages may take a short time to update its edge caches.
  for (let attempt = 1; ; attempt++) {
    try {
      await verify(...args);
      return;
    } catch (error) {
      if (attempt >= 5) throw error;
      console.warn(error.message);
      await delay(15_000);
    }
  }
}

const home = ["brings people together.", "Explore initiatives", "Stories of service", 'href="https://flipslap.com/"', 'href="https://playwhereland.com/"'];
const article = ["Flipslap", "https://flipslap.com/", "Practice Flipslap"];
await Promise.all([
  check(canonical, "/", 200, home),
  check("http://www.kamilladhani.com", "/", 200, home),
  check("https://kamilladhani.com", "/", 200, home),
  check(canonical, "/projects/flipslap/", 200, article),
  check("https://kamilladhani.github.io", "/projects/flipslap/", 200, article),
  check(canonical, "/missing-portfolio-page/", 404, ["Page not found.", "Back to the home page"]),
]);
