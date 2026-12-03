import type { Progress } from "./progress";
import type { Rng } from "./random";
import type { Direction } from "./types";
export declare function practiceWeight(progress: Progress, direction: Direction, id: string, now: number): number;
export declare function pickPractice(poolIds: readonly string[], progress: Progress, direction: Direction, now: number, rng: Rng, size?: number): string[];
