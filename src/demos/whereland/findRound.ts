import {
  RULES,
  Rng,
  createCountryIndex,
  createTapIndex,
  isTap,
  judgeTap,
  type CountriesFile,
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

export interface FindAnswer { target: string; correct: boolean; hit: TapHit }

export interface FindRound {
  taps: TapIndex;
  shapes: ShapesFile;
  targets: string[];
  index: number;
  answers: FindAnswer[];
  over: boolean;
}

/** `length` distinct UN-member European countries, in a seeded order. */
export function newFindRound(data: DemoData, seed: number, length = 5): FindRound {
  const index = createCountryIndex(data.countries);
  const taps = createTapIndex(index, data.shapes);
  const pool = index.all.filter((c) => c.status === "un").map((c) => c.id);
  const rng = new Rng(seed);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return { taps, shapes: data.shapes, targets: pool.slice(0, length), index: 0, answers: [], over: false };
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

/** Judges a tap (frame coordinates) against the current target with the real engine. A tap within
 *  `outlineTolerance` of the target's outline also counts, so tiny countries are fair on a phone. */
export function answer(
  r: FindRound,
  p: Point,
  markerRadius: number = RULES.markerTapRadiusPx,
  outlineTolerance: number = markerRadius,
): FindRound {
  if (r.over) return r;
  const target = r.targets[r.index]!;
  const judged = judgeTap(r.taps, p, target, markerRadius);
  const near = !judged.correct && distanceToRings(r.shapes[target] ?? [], p) <= outlineTolerance;
  const correct = judged.correct || near;
  const hit: TapHit = near ? { kind: "country", id: target } : judged.hit;
  const answers = [...r.answers, { target, correct, hit }];
  const index = r.index + 1;
  return { ...r, answers, index, over: index >= r.targets.length };
}
