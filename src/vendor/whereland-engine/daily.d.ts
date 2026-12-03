import { type CountryIndex } from "./countries";
import type { Direction } from "./types";
export declare function dayKey(now: number, utcOffsetMinutes: number): string;
export declare function localUtcOffsetMinutes(now: number): number;
export declare function addDays(day: string, n: number): string;
export declare function dailyCountries(index: CountryIndex, day: string): string[];
export declare function dailyDirection(day: string): Direction;
export declare function dailyStreak(playedDays: Iterable<string>, today: string): number;
