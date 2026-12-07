import type { ImageMetadata } from "astro";

export type Status = "live" | "soon";
export interface Link { label: string; href: string }
export interface FeaturedProject {
  slug: "flipslap" | "crewcapade" | "civic" | "litara" | "whereland";
  title: string;
  blurb: string;
  status: Status;
  statusLabel: string;
  stack: string[];
  image: ImageMetadata;
  imageAlt: string;
  primary: Link;
  secondary?: Link;
  /** App Store listing; omitted until the app is public there. */
  appStore?: string;
  layout: "tall" | "normal" | "wide";
  demo?: "flipslap" | "whereland";
}
export interface MinorProject { title: string; blurb: string; meta: string; href?: string }
export interface Job { company: string; title: string; summary: string; dates: string; logo?: ImageMetadata }
