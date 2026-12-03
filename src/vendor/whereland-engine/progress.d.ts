import type { Country, Direction, Region } from "./types";
export type Outcome = "correct" | "assisted" | "miss";
export interface Card {
    box: number;
    lastSeen: number;
    lastPromotedDay: string | null;
    seen: number;
    correct: number;
}
export interface RecentAnswer {
    direction: Direction;
    outcome: Outcome;
    at: number;
}
export interface Progress {
    version: 1;
    cards: Record<Direction, Record<string, Card>>;
    confusions: Record<Direction, Record<string, number>>;
    recent: Record<string, RecentAnswer[]>;
}
export interface OutcomeRecord {
    id: string;
    direction: Direction;
    outcome: Outcome;
    at: number;
    chosen?: string | null;
}
export declare function emptyProgress(): Progress;
export declare function boxOf(progress: Progress, direction: Direction, id: string): number;
export declare function isMastered(progress: Progress, direction: Direction, id: string): boolean;
export declare function applyOutcomes(progress: Progress, records: readonly OutcomeRecord[], day: string): {
    progress: Progress;
    promotions: number;
};
export interface MixUp {
    a: string;
    b: string;
    total: number;
    name: number;
    find: number;
}
export declare function mixUps(progress: Progress, filterId?: string): MixUp[];
export interface MasterySummary {
    mastered: number;
    learning: number;
    notSeen: number;
    byRegion: Record<Region, {
        mastered: number;
        total: number;
    }>;
}
export declare function masterySummary(progress: Progress, direction: Direction, countries: readonly Country[]): MasterySummary;
