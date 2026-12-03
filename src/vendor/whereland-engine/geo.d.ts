import type { Frame, LatLng, Point } from "./types";
export interface Projection {
    readonly frame: Frame;
    toFrame(ll: LatLng): Point;
    toLatLng(p: Point): LatLng;
}
export declare function createProjection(frame: Frame): Projection;
export declare function haversineKm(a: LatLng, b: LatLng): number;
export declare function nearestOnRings(proj: Projection, rings: readonly (readonly number[])[], from: LatLng): {
    point: LatLng;
    km: number;
} | null;
export declare function bearingDeg(a: LatLng, b: LatLng): number;
export type Compass = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";
export declare function compass(deg: number): Compass;
