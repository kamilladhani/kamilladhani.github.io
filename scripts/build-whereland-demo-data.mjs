#!/usr/bin/env node
// Builds public/demos/whereland-europe.json for the "find this country" demo:
// European countries (playable) plus neighbouring land (inert, ids "~..."),
// clipped to a Europe window, simplified and rounded to stay small.
// Usage: WHERELAND_REPO=../country-guessing-game node scripts/build-whereland-demo-data.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const repo = process.env.WHERELAND_REPO ?? "../country-guessing-game";
const countries = JSON.parse(readFileSync(resolve(repo, "packages/data/dist/countries.json"), "utf8"));
const shapes = JSON.parse(readFileSync(resolve(repo, "packages/data/dist/shapes.json"), "utf8"));

// Same Mercator as the engine's createProjection.
const { frame } = countries;
const s = frame.width / (2 * Math.PI);
const RAD = Math.PI / 180;
const ty = s * Math.log(Math.tan(Math.PI / 4 + (frame.latTop * RAD) / 2));
const toFrame = (lat, lng) => [frame.width / 2 + s * lng * RAD, ty - s * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2))];

const [x0, y0] = toFrame(72, -25);
const [x1, y1] = toFrame(34, 45);
const viewBox = [x0, y0, x1 - x0, y1 - y0].map((v) => Math.round(v * 10) / 10);
const TOLERANCE = 0.4; // frame px; the window is ~800 px wide, so sub-pixel at typical sizes
const MIN_RING_AREA = 6; // frame px²

// Sutherland–Hodgman clip of a flat [x, y, ...] ring to the window.
function clip(ring) {
  let pts = [];
  for (let i = 0; i < ring.length; i += 2) pts.push([ring[i], ring[i + 1]]);
  const edges = [
    (p) => p[0] >= x0, (p) => p[0] <= x1, (p) => p[1] >= y0, (p) => p[1] <= y1,
  ];
  const cut = [
    (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])],
    (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])],
    (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0],
    (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1],
  ];
  for (let e = 0; e < 4 && pts.length; e++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i], prev = pts[(i + pts.length - 1) % pts.length];
      const inCur = edges[e](cur), inPrev = edges[e](prev);
      if (inCur) {
        if (!inPrev) out.push(cut[e](prev, cur));
        out.push(cur);
      } else if (inPrev) out.push(cut[e](prev, cur));
    }
    pts = out;
  }
  return pts;
}

// Radial-distance then Douglas–Peucker simplification.
function simplify(pts) {
  if (pts.length <= 4) return pts;
  const sqSeg = (p, a, b) => {
    let [x, y] = a, dx = b[0] - x, dy = b[1] - y;
    if (dx || dy) {
      const t = Math.max(0, Math.min(1, ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy)));
      x += dx * t; y += dy * t;
    }
    return (p[0] - x) ** 2 + (p[1] - y) ** 2;
  };
  const tol2 = TOLERANCE * TOLERANCE;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = sqSeg(pts[i], pts[a], pts[b]);
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > tol2) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

const area = (pts) => Math.abs(pts.reduce((acc, p, i) => {
  const q = pts[(i + 1) % pts.length];
  return acc + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2;

function prepare(rings) {
  const out = [];
  for (const ring of rings) {
    const pts = simplify(clip(ring));
    if (pts.length < 3 || area(pts) < MIN_RING_AREA) continue;
    out.push(pts.flatMap(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]));
  }
  return out;
}

const europe = countries.countries.filter((c) => c.region === "Europe");
const europeIds = new Set(europe.map((c) => c.id));
const outShapes = {};
for (const [id, rings] of Object.entries(shapes)) {
  const prepared = prepare(rings);
  if (!prepared.length) continue;
  if (europeIds.has(id)) outShapes[id] = prepared;
  else outShapes[id.startsWith("~") ? id : `~${id}`] = prepared;
}
// Tiny states (marker countries) may have no ring left after simplifying; the engine judges them by point.
const missing = europe.filter((c) => !outShapes[c.id]?.length && !c.marker).map((c) => c.id);
if (missing.length) throw new Error(`No shape left for: ${missing.join(", ")}`);
// Marker countries without a ring get a tiny square at their point so the data test holds and the map shows a dot.
for (const c of europe) {
  if (outShapes[c.id]?.length) continue;
  const [px, py] = c.point, d = 0.6;
  outShapes[c.id] = [[px - d, py - d, px + d, py - d, px + d, py + d, px - d, py + d].map((v) => Math.round(v * 10) / 10)];
}

const out = {
  frame,
  viewBox,
  countries: {
    ...countries,
    countries: europe,
    ambiguous: Object.fromEntries(Object.entries(countries.ambiguous).filter(([, ids]) => ids.every((i) => europeIds.has(i)))),
    inert: countries.inert.filter((x) => outShapes[x.id]),
  },
  shapes: outShapes,
};

mkdirSync("public/demos", { recursive: true });
const json = JSON.stringify(out);
writeFileSync("public/demos/whereland-europe.json", json);
console.log(`whereland-europe.json: ${europe.length} countries, ${Object.keys(outShapes).length} shapes, ${(json.length / 1024).toFixed(0)} KB raw, ${(gzipSync(json).length / 1024).toFixed(0)} KB gzip`);
