import type { Difficulty, Direction, Layer, Mode, RegionFilter, Tier } from "./types";
export declare function sprintPoints(tier: Tier): number;
export interface Score {
    value: number;
    tiebreak: number;
}
export declare function compareScores(a: Score, b: Score): number;
export interface ScoreKeyParts {
    mode: Exclude<Mode, "practice" | "daily">;
    direction: Direction;
    region: RegionFilter;
    difficulty: Difficulty;
    layer: Layer;
}
export declare function scoreKey(p: ScoreKeyParts): string;
export declare function dailyScoreKey(day: string, direction: Direction): string;
