import type { FeaturedProject, MinorProject } from "./types";
import flipslap from "~/assets/projects/flipslap.png";
import crewcapade from "~/assets/projects/crewcapade.png";
import civic from "~/assets/projects/civic.png";
import whereland from "~/assets/projects/whereland.png";
import litara from "~/assets/projects/litara.png";

export const featured: FeaturedProject[] = [
  {
    slug: "flipslap",
    title: "Flipslap",
    blurb:
      "Real-time multiplayer Egyptian Rat Slap. Play friends online, practise against bots, or pass one device around. One deterministic rules engine drives the server, the bots, and the web and native apps.",
    status: "live",
    statusLabel: "Live on web & iOS",
    stack: ["TypeScript", "WebSockets", "Expo", "Postgres"],
    image: flipslap,
    imageAlt: "Flipslap home screen: 'Flip. Spot it. Slap it.' beside a pile of cards on a green table",
    primary: { label: "Play now", href: "https://flipslap-web.litara-app.workers.dev/" },
    secondary: { label: "How it's built", href: "/projects/flipslap/" },
    appStore: "https://apps.apple.com/app/id6838099862",
    layout: "tall",
    demo: "flipslap",
  },
  {
    slug: "crewcapade",
    title: "Crewcapade",
    blurb: "Turn everyday adventures into team challenges with your friends. Collect points, chase the top spot.",
    status: "live",
    statusLabel: "Live",
    stack: ["React Native", "Expo", "Supabase"],
    image: crewcapade,
    imageAlt: "Crewcapade sign-in screen: 'Make plans. Make memories.'",
    primary: { label: "Visit crewcapade.com", href: "https://crewcapade.com/" },
    layout: "normal",
  },
  {
    slug: "civic",
    title: "Ismaili Civic Hub",
    blurb: "A trusted record of a global community's civic events, initiatives, partnerships and impact.",
    status: "live",
    statusLabel: "Live",
    stack: ["React", "TypeScript", "Supabase"],
    image: civic,
    imageAlt: "Ismaili Civic Hub sign-in: 'Civic engagement, recorded with care.'",
    primary: { label: "Visit civic.the.ismaili", href: "https://civic.the.ismaili/" },
    layout: "normal",
  },
  {
    slug: "whereland",
    title: "Whereland",
    blurb: "Learn every country in the world. Name the highlighted country, or find the named one on the map.",
    status: "live",
    statusLabel: "Live on iOS",
    stack: ["Expo", "TypeScript", "SVG maps"],
    image: whereland,
    imageAlt: "Whereland: 'Learn every country in the world' beside a globe with Chad highlighted",
    primary: { label: "App Store", href: "https://apps.apple.com/app/id6840721476" },
    appStore: "https://apps.apple.com/app/id6840721476",
    layout: "wide",
    demo: "whereland",
  },
  {
    slug: "litara",
    title: "Litara",
    blurb: "Track your reading, decorate your Reading Nook, and pick your next book together with your club.",
    status: "live",
    statusLabel: "Live on web & iOS",
    stack: ["React", "Expo", "Supabase"],
    image: litara,
    imageAlt: "Litara’s book-and-flame icon over library shelves",
    primary: { label: "Open Litara", href: "https://www.litara.app/" },
    appStore: "https://apps.apple.com/app/id6788576490",
    layout: "wide",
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
