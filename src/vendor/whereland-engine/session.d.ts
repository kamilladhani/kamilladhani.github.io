import { type CountryIndex } from "./countries";
import { type Hint } from "./hints";
import { type OutcomeRecord, type Progress } from "./progress";
import { type Score } from "./scoring";
import { type TapDistance, type TapHit, type TapIndex } from "./tap";
import type { CountriesFile, Difficulty, Direction, Layer, Mode, Point, RegionFilter, ShapesFile } from "./types";
export interface GameData {
    readonly countries: CountryIndex;
    readonly taps: TapIndex | null;
}
export declare function createGameData(countries: CountriesFile, shapes?: ShapesFile): GameData;
export interface SessionConfig {
    mode: Mode;
    direction: Direction;
    region: RegionFilter;
    difficulty: Difficulty;
    layer: Layer;
    includePartial: boolean;
    typos: boolean;
    autocomplete?: boolean;
    seed: number;
    targets?: readonly string[];
    day?: string;
}
export type AnswerOutcome = "correct" | "wrong" | "skipped" | "timeout" | "revealed";
export interface AnswerRecord {
    id: string;
    outcome: AnswerOutcome;
    hints: number;
    typo: boolean;
    typed: string | null;
    named: string | null;
    tapped: TapHit | null;
    distance: TapDistance | null;
    points: number;
    ms: number;
    t: number;
    at: number;
}
export interface Selection {
    point: Point;
    hit: TapHit;
    markerRadius: number;
}
export interface Question {
    id: string;
    shownAt: number;
    hints: number;
    selection: Selection | null;
}
export type EndReason = "time" | "lives" | "completed" | "quit";
export type SessionStatus = "playing" | "feedback" | "paused" | "over";
export type SessionEvent = {
    kind: "start";
} | {
    kind: "correct";
    id: string;
    typo: boolean;
} | {
    kind: "wrong";
    id: string;
    named: string | null;
    typed: string | null;
    tapped: TapHit | null;
    distance: TapDistance | null;
} | {
    kind: "skipped";
    id: string;
} | {
    kind: "revealed";
    id: string;
} | {
    kind: "hint";
    id: string;
    level: number;
    hint: Hint;
} | {
    kind: "selected";
    hit: TapHit;
} | {
    kind: "ocean";
} | {
    kind: "unknown";
    typed: string;
} | {
    kind: "found";
    id: string;
    typo: boolean;
} | {
    kind: "alreadyFound";
    id: string;
} | {
    kind: "notInRegion";
    id: string;
} | {
    kind: "notInGame";
    id: string;
} | {
    kind: "paused";
} | {
    kind: "resumed";
} | {
    kind: "over";
    reason: EndReason;
};
export interface SessionState {
    config: SessionConfig;
    status: SessionStatus;
    endReason: EndReason | null;
    startedAt: number;
    durationMs: number | null;
    penaltyMs: number;
    pausedMs: number;
    pausedAt: number | null;
    pausedFrom: "playing" | "feedback" | null;
    endedActiveMs: number | null;
    rng: number;
    poolIds: string[];
    queue: string[];
    current: Question | null;
    answers: AnswerRecord[];
    requeues: Record<string, number>;
    lives: number | null;
    total: number | null;
    events: SessionEvent[];
    seq: number;
}
export type SessionAction = {
    type: "type";
    text: string;
} | {
    type: "submit";
    text: string;
} | {
    type: "tap";
    point: Point;
    markerRadius: number;
} | {
    type: "confirm";
} | {
    type: "skip";
} | {
    type: "hint";
} | {
    type: "reveal";
} | {
    type: "next";
} | {
    type: "pause";
} | {
    type: "resume";
} | {
    type: "end";
} | {
    type: "tick";
};
export declare function createSession(data: GameData, config: SessionConfig, now: number, opts?: {
    progress?: Progress;
}): SessionState;
export declare function elapsedMs(s: SessionState, now: number): number;
export declare function timeLeftMs(s: SessionState, now: number): number | null;
export declare function remaining(s: SessionState): number;
export declare function foundIds(s: SessionState): string[];
export declare function step(data: GameData, state: SessionState, action: SessionAction, now: number): SessionState;
export type MissReason = "wrong" | "skipped" | "timeout" | "revealed" | "notFound";
export interface MissedItem {
    id: string;
    reason: MissReason;
    typed: string | null;
    named: string | null;
}
export interface SessionSummary {
    mode: Mode;
    direction: Direction;
    endReason: EndReason | null;
    score: Score;
    correct: number;
    attempts: number;
    accuracy: number | null;
    msPerAnswer: number | null;
    points: number;
    elapsedMs: number;
    total: number | null;
    lives: number | null;
    meanCredit: number | null;
    missed: MissedItem[];
    outcomes: OutcomeRecord[];
}
export declare function summarize(state: SessionState, now: number): SessionSummary;
