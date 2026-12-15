import { cardLabel, findSlap, makeDeck, mulberry32, rulesFromPreset, shuffle, type Card, type SlapPattern } from "~/vendor/flipslap-engine";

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

export type SlapResult =
  | { kind: "hit"; pattern: SlapPattern; delta: number }
  | { kind: "miss"; pattern: SlapPattern }
  | { kind: "bad"; delta: number };

export function resultText(result: SlapResult | null): string {
  if (!result) return "";
  if (result.kind === "bad") return result.delta ? `No slap there −${-result.delta}` : "No slap there";
  const label = SLAP_RULES.find((rule) => rule.pattern === result.pattern)?.label ?? result.pattern;
  return result.kind === "hit" ? `${label}! +${result.delta}` : `Missed one · ${label}`;
}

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

/** Begin practice with the same sandwich shown before play, keeping each card unique. */
export function newPracticeRound(seed: number): RoundState {
  const round = newRound(seed);
  const pile = ["7♠", "K♦", "7♥"].map((label) => round.deck.find((card) => cardLabel(card) === label)!);
  return { ...round, pile, deck: round.deck.filter((card) => !pile.includes(card)) };
}

/** Flips the next card. Flipping over an unclaimed slap counts as a miss; an empty deck ends the round. */
export function flip(s: RoundState): RoundState {
  if (s.over) return s;
  const [next, ...rest] = s.deck;
  if (!next) return { ...s, over: true };
  const missed = findSlap(s.pile, CLASSIC);
  return {
    ...s,
    pile: [...s.pile, next],
    deck: rest,
    streak: missed ? 0 : s.streak,
    lastResult: missed ? { kind: "miss", pattern: missed } : null,
  };
}

/** A correct slap clears the pile and scores (bonus from a streak of 3); a wrong one costs a point. */
export function slap(s: RoundState): RoundState {
  if (s.over) return s;
  const pattern = findSlap(s.pile, CLASSIC);
  if (!pattern) {
    const score = Math.max(0, s.score - 1);
    return { ...s, score, streak: 0, lastResult: { kind: "bad", delta: score - s.score } };
  }
  const streak = s.streak + 1;
  const delta = streak >= 3 ? 2 : 1;
  return { ...s, pile: [], score: s.score + delta, streak, lastResult: { kind: "hit", pattern, delta } };
}

/** Ends the round early; the score stands. */
export function stop(s: RoundState): RoundState {
  return s.over ? s : { ...s, over: true };
}
