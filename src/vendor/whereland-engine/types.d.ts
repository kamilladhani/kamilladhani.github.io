export type Region = "Africa" | "Americas" | "Asia" | "Europe" | "Oceania";
export type RegionFilter = Region | "World";
export type Tier = 1 | 2 | 3 | 4;
export type Difficulty = "all" | Tier;
export type Direction = "name" | "find";
export type Layer = "shape" | "flag" | "capital";
export type Mode = "sprint" | "nameAll" | "practice" | "survival" | "daily";
export type Status = "un" | "observer" | "partial";
export type Point = readonly [x: number, y: number];
export type Box = readonly [number, number, number, number];
export interface LatLng {
    lat: number;
    lng: number;
}
export interface Country {
    id: string;
    name: string;
    aliases: string[];
    match: string[];
    region: Region;
    subregion: string;
    tier: Tier;
    capital: string | null;
    capitalAliases: string[];
    flag: string;
    marker: boolean;
    point: [number, number];
    zoomBox: [number, number, number, number];
    neighbors: string[];
    status: Status;
}
export interface Frame {
    width: number;
    height: number;
    projection: "mercator";
    latTop: number;
    latBottom: number;
}
export interface InertShape {
    id: string;
    name: string;
    kind: "territory" | "disputed";
}
export interface CountriesFile {
    schema: number;
    listVersion: string;
    frame: Frame;
    attribution: string[];
    countries: Country[];
    ambiguous: Record<string, string[]>;
    inert: InertShape[];
}
export type ShapesFile = Record<string, number[][]>;
