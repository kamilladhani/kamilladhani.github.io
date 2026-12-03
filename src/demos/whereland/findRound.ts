import {
  RULES,
  Rng,
  createCountryIndex,
  createTapIndex,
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
  return { taps, targets: pool.slice(0, length), index: 0, answers: [], over: false };
}

/** Judges a tap (frame coordinates) against the current target with the real engine. */
export function answer(r: FindRound, p: Point, markerRadius: number = RULES.markerTapRadiusPx): FindRound {
  if (r.over) return r;
  const target = r.targets[r.index]!;
  const { correct, hit } = judgeTap(r.taps, p, target, markerRadius);
  const answers = [...r.answers, { target, correct, hit }];
  const index = r.index + 1;
  return { ...r, answers, index, over: index >= r.targets.length };
}
