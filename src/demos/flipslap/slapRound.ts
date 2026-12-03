import { findSlap, makeDeck, mulberry32, rulesFromPreset, shuffle, type Card, type SlapPattern } from "~/vendor/flipslap-engine";

export const FLIP_MS = 900;
export const ROUND_MS = 30_000;

const CLASSIC = rulesFromPreset("classic").slaps;

/** The Classic table's slaps, with an example of each, for the legend shown while playing. */
export const SLAP_RULES: readonly { pattern: SlapPattern; label: string; example: string }[] = [
  { pattern: "double", label: "Double", example: "7 7" },
  { pattern: "sandwich", label: "Sandwich", example: "7 x 7" },
  { pattern: "run", label: "Run", example: "5 6 7" },
  { pattern: "divorce", label: "Divorce", example: "K x Q" },
  { pattern: "sandwichTen", label: "Sandwich 10", example: "3 x 7" },
];

export type SlapResult = { kind: "hit"; pattern: SlapPattern } | { kind: "miss" } | { kind: "bad" };

export interface RoundState {
  pile: Card[];
  deck: Card[];
  score: number;
  streak: number;
  lastResult: SlapResult | null;
  over: boolean;
}

/** A fresh solo round: one shuffled 52-card deck, same seed gives the same order. */
export function newRound(seed: number): RoundState {
  return {
    pile: [],
    deck: shuffle(makeDeck({ decks: 1, jokers: false }), mulberry32(seed)),
    score: 0,
    streak: 0,
    lastResult: null,
    over: false,
  };
}

/** Flips the next card. Flipping over an unclaimed slap counts as a miss; an empty deck ends the round. */
export function flip(s: RoundState): RoundState {
  if (s.over) return s;
  const [next, ...rest] = s.deck;
  if (!next) return { ...s, over: true };
  const missed = findSlap(s.pile, CLASSIC) !== null;
  return {
    ...s,
    pile: [...s.pile, next],
    deck: rest,
    streak: missed ? 0 : s.streak,
    lastResult: missed ? { kind: "miss" } : s.lastResult,
  };
}

/** A correct slap clears the pile and scores (bonus from a streak of 3); a wrong one costs a point. */
export function slap(s: RoundState): RoundState {
  if (s.over) return s;
  const pattern = findSlap(s.pile, CLASSIC);
  if (!pattern) return { ...s, score: Math.max(0, s.score - 1), streak: 0, lastResult: { kind: "bad" } };
  const streak = s.streak + 1;
  return { ...s, pile: [], score: s.score + 1 + (streak >= 3 ? 1 : 0), streak, lastResult: { kind: "hit", pattern } };
}

/** Ends the round early; the score stands. */
export function stop(s: RoundState): RoundState {
  return s.over ? s : { ...s, over: true };
}
