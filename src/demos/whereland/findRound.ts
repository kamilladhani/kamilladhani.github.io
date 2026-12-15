import {
  RULES,
  Rng,
  createCountryIndex,
  createTapIndex,
  hitTest,
  isTap,
  type CountriesFile,
  type Country,
  type Frame,
  type Point,
  type ShapesFile,
  type TapHit,
  type TapIndex,
} from "~/vendor/whereland-engine";

/** public/demos/whereland-europe.json */
export interface DemoData {
  frame: Frame;
  viewBox: [number, number, number, number];
  countries: CountriesFile;
  shapes: ShapesFile;
}

export type FindMode = "map" | "capitals";
export interface FindAnswer { target: string; correct: boolean; hit: TapHit }
export interface FindChoice { id: string; label: string; location?: string }

export interface FindRound {
  taps: TapIndex;
  shapes: ShapesFile;
  targets: string[];
  choices: FindChoice[][];
  index: number;
  answers: FindAnswer[];
  over: boolean;
}

export function givesAwayName(country: Country) {
  return !country.capital || country.capital.includes(country.name);
}

/** Use a bordering country as the clue if a capital would reveal the answer. */
function choicesFor(target: Country, pool: Country[], mode: FindMode, rng: Rng): FindChoice[] {
  if (mode === "map" && givesAwayName(target)) {
    const neighbours = pool.filter((c) => target.neighbors.includes(c.id));
    const border = rng.shuffle(neighbours)[0]!;
    const others = rng.shuffle(pool.filter((c) => c !== target && !target.neighbors.includes(c.id)));
    return rng.shuffle([
      { id: target.id, label: border.name, location: border.id },
      ...others.slice(0, 3).map((c) => ({ id: c.id, label: c.name })),
    ]);
  }
  const others = rng.shuffle(pool.filter((c) => c !== target && !givesAwayName(c))).slice(0, 3);
  return rng.shuffle([target, ...others]).map((c) => ({
    id: c.id,
    label: mode === "capitals" ? c.name : c.capital!,
  }));
}

/** `length` distinct UN-member European countries, in a seeded order. */
export function newFindRound(data: DemoData, seed: number, length = 5, mode: FindMode = "map"): FindRound {
  const index = createCountryIndex(data.countries);
  const taps = createTapIndex(index, data.shapes);
  const pool = index.all.filter((c) => c.status === "un" && (mode === "map" || !givesAwayName(c)));
  if (pool.length < Math.max(length, 4)) throw new Error("Not enough countries");
  const rng = new Rng(seed);
  const selected = rng.shuffle(pool).slice(0, length);
  const targets = selected.map((c) => c.id);
  const choices = selected.map((c) => choicesFor(c, pool, mode, rng));
  return { taps, shapes: data.shapes, targets, choices, index: 0, answers: [], over: false };
}

/** A pointer down/up pair (screen pixels) is a tap, not a scroll or drag, within the engine's slop. */
export function isTapGesture(down: Point, up: Point): boolean {
  return isTap(down, up);
}

/** Microstate dots are drawn this many screen pixels across in radius, whatever the map's size. */
export function markerDotRadius(framePerPx: number): number {
  return 5 * framePerPx;
}

function distanceToRings(rings: readonly (readonly number[])[], [x, y]: Point): number {
  let best = Infinity;
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ax = r[j]!, ay = r[j + 1]!, bx = r[i]!, by = r[i + 1]!;
      const dx = bx - ax, dy = by - ay;
      const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
      best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
    }
  }
  return best;
}

/** Choices identify a specific country and never use the map's touch tolerance. */
export function recordAnswer(r: FindRound, hit: TapHit): FindRound {
  if (r.over) return r;
  const target = r.targets[r.index]!;
  const correct = hit.kind === "country" && hit.id === target;
  const answers = [...r.answers, { target, correct, hit }];
  const index = r.index + 1;
  return { ...r, answers, index, over: index >= r.targets.length };
}

export function answer(
  r: FindRound,
  p: Point,
  markerRadius: number = RULES.markerTapRadiusPx,
  outlineTolerance: number = markerRadius,
): FindRound {
  if (r.over) return r;
  const target = r.targets[r.index]!;
  const shape = r.taps.shapes.get(target)!;
  // At this map's native resolution, Luxembourg spans 13 units and Belgium 44.
  const tinyExtent = 16;
  const extent = Math.max(shape.x1 - shape.x0, shape.y1 - shape.y0);
  const scale = markerRadius / RULES.markerTapRadiusPx;
  // A visible marker wins over a neighbour's expanded target. Limit forgiveness
  // to the nearest marker and to very small outlines like Luxembourg.
  const direct = hitTest(r.taps, p, markerDotRadius(scale));
  if (direct.kind === "country" && r.taps.countries.byId.get(direct.id)?.marker) {
    return recordAnswer(r, direct);
  }
  if (r.taps.countries.byId.get(target)?.marker) {
    const nearest = hitTest(r.taps, p, Math.min(markerRadius, markerDotRadius(scale) + outlineTolerance));
    if (nearest.kind === "country" && nearest.id === target) return recordAnswer(r, nearest);
  } else if (extent <= tinyExtent &&
    distanceToRings(r.shapes[target]!, p) <= Math.min(outlineTolerance, extent / 2)) {
    return recordAnswer(r, { kind: "country", id: target });
  }
  return recordAnswer(r, direct);
}
