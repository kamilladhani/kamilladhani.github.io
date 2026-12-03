export declare function hashString(s: string): number;
export declare function nextRandom(state: number): [value: number, next: number];
export declare class Rng {
    state: number;
    constructor(seed: number);
    next(): number;
    int(min: number, max: number): number;
    shuffle<T>(items: readonly T[]): T[];
    weightedIndex(weights: readonly number[]): number;
}
