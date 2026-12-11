import type { ImageMetadata } from "astro";

export type Status = "live" | "soon";
export interface Link { label: string; href: string }
export type FeaturedProject = {
  title: string;
  blurb: string;
  status: Status;
  statusLabel: string;
  stack: string[];
  primary: Link;
  secondary?: Link;
  /** App Store listing; omitted until the app is public there. */
  appStore?: string;
} & (
  | { slug: "flipslap" | "whereland" }
  | { slug: "litara" | "crewcapade" | "civic"; image: ImageMetadata; imageAlt: string }
);
export interface MinorProject { title: string; blurb: string; meta: string; href?: string }
export interface Job { company: string; title: string; summary: string; dates: string; logo?: ImageMetadata }
