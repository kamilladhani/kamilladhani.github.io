import { type CountryIndex } from "./countries";
import { type Compass, type Projection } from "./geo";
import type { Point, ShapesFile } from "./types";
interface Ring {
    pts: readonly number[];
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}
interface Shape {
    id: string;
    rings: Ring[];
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}
export interface TapIndex {
    readonly countries: CountryIndex;
    readonly projection: Projection;
    readonly shapes: ReadonlyMap<string, Shape>;
    readonly inert: readonly Shape[];
    readonly markers: ReadonlyArray<{
        id: string;
        x: number;
        y: number;
    }>;
}
export declare function createTapIndex(countries: CountryIndex, shapes: ShapesFile): TapIndex;
export declare function insideCountry(taps: TapIndex, id: string, [x, y]: Point): boolean;
export type TapHit = {
    kind: "country";
    id: string;
} | {
    kind: "inert";
    id: string;
} | {
    kind: "ocean";
};
export declare function hitTest(taps: TapIndex, [x, y]: Point, markerRadius: number): TapHit;
export declare function tapCounts(taps: TapIndex, p: Point, targetId: string, markerRadius: number): boolean;
export interface TapJudgement {
    correct: boolean;
    hit: TapHit;
}
export declare function judgeTap(taps: TapIndex, p: Point, targetId: string, markerRadius: number): TapJudgement;
export interface TapDistance {
    km: number;
    compass: Compass | null;
    credit: number;
}
export declare function partialCredit(km: number): number;
export declare function tapDistance(taps: TapIndex, p: Point, targetId: string): TapDistance;
export declare function isTap(down: Point, up: Point, slopPx?: number): boolean;
export {};
