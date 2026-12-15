import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { createProjection, RULES } from "~/vendor/whereland-engine";
import { answer, isTapGesture, markerDotRadius, newFindRound, recordAnswer, type DemoData } from "~/demos/whereland/findRound";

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

test("dragIsNotATap", () => {
  expect(isTapGesture([100, 100], [130, 100])).toBe(false);
  expect(isTapGesture([100, 100], [103, 102])).toBe(true);
});

const lux = () => {
  const ring = data.shapes.LUX![0]!;
  const xs = ring.filter((_, i) => i % 2 === 0), ys = ring.filter((_, i) => i % 2 === 1);
  return { x1: Math.max(...xs), cy: (Math.min(...ys) + Math.max(...ys)) / 2 };
};

test("nearMissOnTinyCountryCounts", () => {
  const { x1, cy } = lux();
  const r = answer(withTarget("LUX"), [x1 + 3, cy], 8);
  expect(r.answers[0]!.correct).toBe(true);
});

test("farMissOnTinyCountryIsWrong", () => {
  const { x1, cy } = lux();
  const r = answer(withTarget("LUX"), [x1 + 30, cy], 8);
  expect(r.answers[0]!.correct).toBe(false);
});

test("markerDotRadiusIsFiveScreenPixels", () => expect(markerDotRadius(2.5)).toBe(12.5));

test.each([258, 328, 467])("a direct hit wins over a neighbouring country's tolerance on a %i px map", (width) => {
  const scale = data.viewBox[2] / width;
  for (const [tapped, target] of [["NLD", "BEL"], ["VAT", "SMR"], ["BEL", "FRA"], ["BEL", "LUX"], ["LIE", "MCO"], ["FRA", "AND"]] as const) {
    const r = answer(withTarget(target), country(tapped).point, RULES.markerTapRadiusPx * scale, 8 * scale);
    expect(r.answers[0]).toEqual({ target, correct: false, hit: { kind: "country", id: tapped } });
  }
});

test("a near miss off the coast of Malta can still hit its marker", () => {
  const [x, y] = country("MLT").point;
  expect(answer(withTarget("MLT"), [x + 9, y], 22, 8).answers[0]?.correct).toBe(true);
});

test("each map prompt has four distinct clues with exactly one correct answer", () => {
  const count = data.countries.countries.filter((c) => c.status === "un").length;
  const r = newFindRound(data, 5, count);
  for (const [i, target] of r.targets.entries()) {
    const c = country(target);
    const options = r.choices[i]!;
    expect(new Set(options.map((o) => o.label)).size).toBe(4);
    expect(options.filter((o) => o.id === target)).toHaveLength(1);
    if (c.capital?.includes(c.name)) {
      const borders = c.neighbors.map((id) => country(id)?.name);
      expect(options.filter((o) => borders.includes(o.label)).map((o) => o.id)).toEqual([target]);
    } else {
      expect(options.find((o) => o.id === target)?.label).toBe(c.capital);
    }
  }
});

test("a capitals round can be completed without tapping a location", () => {
  let r = newFindRound(data, 17, 5, "capitals");
  for (const [i, id] of r.targets.entries()) {
    const target = country(id);
    expect(target.capital).not.toContain(target.name);
    const options = r.choices[i]!;
    expect(new Set(options.map((o) => o.label)).size).toBe(4);
    const choice = options.find((o) => o.label === target.name)!;
    r = recordAnswer(r, { kind: "country", id: choice.id });
  }
  expect(r.over).toBe(true);
  expect(r.answers.filter((a) => a.correct)).toHaveLength(5);
  expect(recordAnswer(r, { kind: "country", id: "DEU" })).toBe(r);
});
