import { expect, test } from "vitest";
import type { Card, Rank, Suit } from "~/vendor/flipslap-engine";
import { rulesFromPreset } from "~/vendor/flipslap-engine";
import { SLAP_RULES, flip, newRound, slap, stop, type RoundState } from "~/demos/flipslap/slapRound";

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
  expect(s.lastResult).toEqual({ kind: "hit", pattern: "double" });
});

test("slapOnNothingIsBad", () => {
  const s = slap(state({ pile: [c("2"), c("9")], score: 0 }));
  expect(s.score).toBe(0);
  expect(s.lastResult).toEqual({ kind: "bad" });
});

test("spamSlapsLoseScore", () => {
  let s = state({ pile: [c("2"), c("9")], score: 3, streak: 2 });
  s = slap(slap(slap(s)));
  expect(s.score).toBe(0);
  expect(s.streak).toBe(0);
});

test("streakBonusFromThirdHit", () => {
  const s = slap(state({ pile: [c("5"), c("5", "H")], score: 2, streak: 2 }));
  expect(s.streak).toBe(3);
  expect(s.score).toBe(4);
});

test("flippingPastSlapIsMiss", () => {
  const s = flip(state({ pile: [c("K"), c("K", "D")], streak: 2, deck: [c("3")] }));
  expect(s.lastResult).toEqual({ kind: "miss" });
  expect(s.streak).toBe(0);
  expect(s.pile).toHaveLength(3);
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
