import { expect, test } from "vitest";
import type { Card, Rank, Suit } from "~/vendor/flipslap-engine";
import { cardName, rulesFromPreset } from "~/vendor/flipslap-engine";
import { SLAP_RULES, flip, newPracticeRound, newRound, resultText, slap, stop, type RoundState } from "~/demos/flipslap/slapRound";

let nextId = 1000;
const c = (rank: Rank, suit: Suit = "S"): Card => ({ id: nextId++, kind: "standard", rank, suit });
const state = (over: Partial<RoundState>): RoundState => ({ ...newRound(1), ...over });

test("newRoundIsDeterministic", () => {
  const ids = (s: RoundState) => s.deck.map((x) => x.id);
  expect(ids(newRound(42))).toEqual(ids(newRound(42)));
  expect(ids(newRound(42))).not.toEqual(ids(newRound(43)));
  expect(newRound(42).deck).toHaveLength(52);
  expect(newRound(42).pile).toEqual([]);
});

test("slapOnDoubleScores", () => {
  const s = slap(state({ pile: [c("7", "S"), c("7", "H")] }));
  expect(s.score).toBe(1);
  expect(s.pile).toEqual([]);
  expect(s.lastResult).toEqual({ kind: "hit", pattern: "double", delta: 1 });
  expect(resultText(s.lastResult)).toBe("Double! +1");
});

test("slapOnNothingIsBad", () => {
  const s = slap(state({ pile: [c("2"), c("9")], score: 0 }));
  expect(s.score).toBe(0);
  expect(s.lastResult).toEqual({ kind: "bad", delta: 0 });
  expect(resultText(s.lastResult)).toBe("No slap there");
});

test("wrongSlapShowsOnlyAnActualPenalty", () => {
  const s = slap(state({ pile: [c("2"), c("9")], score: 1 }));
  expect(s.score).toBe(0);
  expect(resultText(s.lastResult)).toBe("No slap there −1");
  expect(resultText(slap(s).lastResult)).toBe("No slap there");
});

test("spamSlapsLoseScore", () => {
  let s = state({ pile: [c("2"), c("9")], score: 3, streak: 2 });
  s = slap(slap(slap(s)));
  expect(s.score).toBe(0);
  expect(s.streak).toBe(0);
});

test("streakBonusFromThirdHit", () => {
  let s = newRound(1);
  for (const total of [1, 2, 4]) {
    const before = s.score;
    s = slap({ ...s, pile: [c("5"), c("5", "H")] });
    expect(s.score).toBe(total);
    expect(resultText(s.lastResult)).toBe(`Double! +${total - before}`);
  }
  expect(s.streak).toBe(3);
});

test("flippingPastSlapIsMiss", () => {
  const s = flip(state({ pile: [c("K"), c("K", "D")], streak: 2, deck: [c("3")] }));
  expect(s.lastResult).toEqual({ kind: "miss", pattern: "double" });
  expect(resultText(s.lastResult)).toBe("Missed one · Double");
  expect(s.streak).toBe(0);
  expect(s.pile).toHaveLength(3);
});

test("ordinaryFlipClearsOldHitMissAndPenaltyMessages", () => {
  const ready = state({ pile: [c("7"), c("7", "D")], deck: [c("2"), c("4")] });
  const hit = slap(ready);
  const miss = flip(ready);
  const bad = slap(miss);
  for (const s of [hit, miss, bad]) {
    expect(resultText(s.lastResult)).not.toBe("");
    expect(resultText(flip(s).lastResult)).toBe("");
  }
});

test("practiceStartsWithThePreviewSandwichAndOneCompleteDeck", () => {
  const s = newPracticeRound(42);
  expect(s.pile.map(cardName)).toEqual(["Seven of spades", "King of diamonds", "Seven of hearts"]);
  expect(resultText(slap(s).lastResult)).toBe("Sandwich! +1");
  expect(s.deck).toHaveLength(49);
  expect(new Set([...s.pile, ...s.deck].map((card) => card.id)).size).toBe(52);
  expect(s.deck).toEqual(newPracticeRound(42).deck);
  expect(s.deck).not.toEqual(newPracticeRound(43).deck);
});

test("flipMovesTopOfDeckOntoPile", () => {
  const top = c("4");
  const s = flip(state({ pile: [], deck: [top, c("8")] }));
  expect(s.pile).toEqual([top]);
  expect(s.deck).toHaveLength(1);
});

test("roundEndsWhenDeckEmpty", () => {
  const s = flip(state({ pile: [c("2")], deck: [] }));
  expect(s.over).toBe(true);
  expect(slap(s)).toBe(s);
});

test("stopEndsTheRoundKeepingTheScore", () => {
  const s = stop(state({ score: 4 }));
  expect(s.over).toBe(true);
  expect(s.score).toBe(4);
  expect(flip(s)).toBe(s);
});

test("slapRulesLegendMatchesClassicRules", () => {
  const on = Object.entries(rulesFromPreset("classic").slaps).filter(([, enabled]) => enabled).map(([p]) => p);
  expect(SLAP_RULES.map((r) => r.pattern).sort()).toEqual(on.sort());
});
