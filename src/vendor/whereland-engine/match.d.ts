declare function normalizeName(input: string): string;
import { type CountryIndex } from "./countries";
export { normalizeName };
export declare function withinOneEdit(a: string, b: string): boolean;
export interface MatchOptions {
    typos: boolean;
}
export type Identification = {
    kind: "empty";
} | {
    kind: "country";
    id: string;
    typo: boolean;
} | {
    kind: "ambiguous";
    options: readonly string[];
    typo: boolean;
} | {
    kind: "unknown";
};
export declare function identify(index: CountryIndex, input: string, opts: MatchOptions): Identification;
export type Judgement = {
    kind: "empty";
} | {
    kind: "correct";
    typo: boolean;
} | {
    kind: "wrong";
    named: string | null;
    typo: boolean;
};
export declare function judgeAnswer(index: CountryIndex, input: string, targetId: string, opts: MatchOptions): Judgement;
export declare function autoAccept(index: CountryIndex, input: string, candidates: ReadonlySet<string>): string | null;
export declare function suggest(index: CountryIndex, input: string, limit?: number): string[];
