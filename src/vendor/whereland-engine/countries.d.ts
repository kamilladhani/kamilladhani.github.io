import type { CountriesFile, Country, Difficulty, RegionFilter } from "./types";
export interface CountryIndex {
    readonly file: CountriesFile;
    readonly all: readonly Country[];
    readonly byId: ReadonlyMap<string, Country>;
    readonly keyOwner: ReadonlyMap<string, string>;
    readonly ambiguous: ReadonlyMap<string, readonly string[]>;
    readonly keys: ReadonlyArray<{
        key: string;
        id: string;
    }>;
}
export declare const SUPPORTED_SCHEMA = 1;
export declare function createCountryIndex(file: CountriesFile): CountryIndex;
export declare function getCountry(index: CountryIndex, id: string): Country;
export interface PoolFilter {
    region: RegionFilter;
    difficulty: Difficulty;
    includePartial: boolean;
}
export declare function inGame(c: Country, includePartial: boolean): boolean;
export declare function inPool(c: Country, f: PoolFilter): boolean;
export declare function pool(index: CountryIndex, f: PoolFilter): Country[];
export declare function poolSize(index: CountryIndex, f: PoolFilter): number;
export declare function defaultList(index: CountryIndex): Country[];
