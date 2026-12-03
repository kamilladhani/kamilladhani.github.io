import { type Score } from "./scoring";
import type { SessionConfig } from "./session";
import type { Direction } from "./types";
export interface BestEntry {
    score: Score;
    at: number;
}
export interface DailyEntry {
    score: Score;
    correct: number;
    total: number;
    elapsedMs: number;
    marks: boolean[];
    at: number;
}
export interface Records {
    version: 1;
    best: Record<string, BestEntry>;
    daily: Record<string, DailyEntry>;
}
export declare function emptyRecords(): Records;
export declare function bestKeyFor(config: SessionConfig): string | null;
export declare function bestFor(records: Records, key: string): BestEntry | null;
export declare function recordBest(records: Records, key: string, score: Score, at: number): {
    records: Records;
    previous: BestEntry | null;
    isBest: boolean;
};
export declare function dailyResult(records: Records, day: string, direction: Direction): DailyEntry | null;
export declare function recordDaily(records: Records, day: string, direction: Direction, entry: DailyEntry): {
    records: Records;
    isFirst: boolean;
};
export declare function dailyPlayedDays(records: Records): string[];
