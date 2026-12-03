import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { createProjection } from "~/vendor/whereland-engine";
import { answer, newFindRound, type DemoData } from "~/demos/whereland/findRound";

const data: DemoData = JSON.parse(readFileSync("public/demos/whereland-europe.json", "utf8"));
const country = (id: string) => data.countries.countries.find((c) => c.id === id)!;
const withTarget = (id: string) => ({ ...newFindRound(data, 1), targets: [id, "DEU", "ESP", "ITA", "POL"] });

test("roundHasFiveDistinct", () => {
  const r = newFindRound(data, 7);
  expect(r.targets).toHaveLength(5);
  expect(new Set(r.targets).size).toBe(5);
  expect(r.targets.every((id) => country(id)?.status === "un")).toBe(true);
});

test("roundIsDeterministic", () => expect(newFindRound(data, 7).targets).toEqual(newFindRound(data, 7).targets));

test("tapInsideTargetIsCorrect", () => {
  const r = answer(withTarget("FRA"), country("FRA").point);
  expect(r.answers[0]).toMatchObject({ target: "FRA", correct: true });
  expect(r.index).toBe(1);
});

test("oceanTapIsMiss", () => {
  const atlantic = createProjection(data.frame).toFrame({ lat: 45, lng: -20 });
  const r = answer(withTarget("FRA"), atlantic);
  expect(r.answers[0]).toMatchObject({ correct: false, hit: { kind: "ocean" } });
});

test("markerCountryHit", () => {
  const r = answer(withTarget("MLT"), country("MLT").point);
  expect(r.answers[0]!.correct).toBe(true);
});

test("wrongCountryRecordsWhatWasHit", () => {
  const r = answer(withTarget("FRA"), country("ESP").point);
  expect(r.answers[0]).toMatchObject({ correct: false, hit: { kind: "country", id: "ESP" } });
});

test("roundEndsAfterFiveAnswers", () => {
  let r = newFindRound(data, 3);
  for (let i = 0; i < 5; i++) r = answer(r, [0, 0]);
  expect(r.over).toBe(true);
  expect(answer(r, [0, 0])).toBe(r);
});
