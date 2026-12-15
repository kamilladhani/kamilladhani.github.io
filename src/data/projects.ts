import type { FeaturedProject, MinorProject } from "./types";
import crewcapade from "~/assets/projects/crewcapade.png";
import civic from "~/assets/projects/civic-homepage.jpg";
import litara from "~/assets/projects/litara.png";

export const featured: FeaturedProject[] = [
  {
    slug: "flipslap",
    title: "Flipslap",
    blurb:
      "Real-time multiplayer Egyptian Rat Slap. Play friends online, practise against bots, or pass one device around.",
    status: "live",
    statusLabel: "Live on web & iOS",
    stack: ["TypeScript", "WebSockets", "Expo", "Postgres"],
    primary: { label: "Play now", href: "https://flipslap.pages.dev/" },
    secondary: { label: "How it's built", href: "/projects/flipslap/" },
    appStore: "https://apps.apple.com/app/id6838099862",
  },
  {
    slug: "whereland",
    title: "Whereland",
    blurb: "Learn every country in the world. Name the highlighted country, or find the named one on the map.",
    status: "live",
    statusLabel: "Live on iOS",
    stack: ["Expo", "TypeScript", "SVG maps"],
    primary: { label: "App Store", href: "https://apps.apple.com/app/id6840721476" },
    appStore: "https://apps.apple.com/app/id6840721476",
  },
  {
    slug: "litara",
    title: "Litara",
    blurb: "Track your reading, decorate your Reading Nook, and pick your next book together with your club.",
    status: "live",
    statusLabel: "Live on web & iOS",
    stack: ["React", "Expo", "Supabase"],
    image: litara,
    imageAlt: "Pip in the Reading Nook",
    primary: { label: "Open Litara", href: "https://www.litara.app/" },
    appStore: "https://apps.apple.com/app/id6788576490",
  },
  {
    slug: "crewcapade",
    title: "Crewcapade",
    blurb: "Turn everyday adventures into team challenges with your friends. Collect points, chase the top spot.",
    status: "live",
    statusLabel: "Live",
    stack: ["React Native", "Expo", "Supabase"],
    image: crewcapade,
    imageAlt: "Season scores and the Five-song story challenge",
    primary: { label: "Sign in to Crewcapade", href: "https://crewcapade.com/" },
  },
  {
    slug: "civic",
    title: "Ismaili Civic Hub",
    blurb: "A trusted record of a global community's civic events, initiatives, partnerships and impact.",
    status: "live",
    statusLabel: "Live",
    stack: ["React", "TypeScript", "Supabase"],
    image: civic,
    imageAlt: "Ismaili Civic Hub homepage featuring Roots for Change and community contributions",
    primary: { label: "Explore initiatives", href: "https://the.ismaili/service/ismaili-civic/hub/public/initiatives" },
    secondary: { label: "Stories of service", href: "https://the.ismaili/service/ismaili-civic/hub/public/events" },
  },
];

export const more: MinorProject[] = [
  {
    title: "Pickleball Tournament",
    blurb: "A tournament desk: shared courts, pools, seeded knockouts and account-free public scoreboards.",
    meta: "React · Cloudflare · 2026",
    href: "https://pickleball-tournament-naig.pages.dev/",
  },
  { title: "EventScheduler", blurb: "Sign-ups for weekly community drop-ins and events.", meta: "React · Firebase · 2023" },
  { title: "Video Creator", blurb: "A Mac studio for storyboarding and exporting narrated, illustrated episodes.", meta: "Python · Mac app · 2026" },
];

export const archive: string[] = [
  "Quadris", "Snake", "JSketch", "Slots", "Notes", "Odds", "KLTennis", "Retropie",
  "Cognitive Tennis", "Personal Website 1.0", "Personal Website 2.0",
];
