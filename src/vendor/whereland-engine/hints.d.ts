import type { Country, Direction, Region } from "./types";
export type Hint = {
    kind: "firstLetter";
    letter: string;
} | {
    kind: "region";
    region: Region;
} | {
    kind: "neighbors";
    ids: readonly string[];
} | {
    kind: "capital";
    name: string | null;
};
export declare function hintFor(country: Country, direction: Direction, level: number): Hint;
