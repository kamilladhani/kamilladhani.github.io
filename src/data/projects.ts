import type { FeaturedProject, MinorProject } from "./types";
import crewcapade from "~/assets/projects/crewcapade.png";
import santa from "~/assets/projects/santa-sealed.png";
import rallyday from "~/assets/projects/rallyday.png";
import civic from "~/assets/projects/civic-homepage.jpg";
import litara from "~/assets/projects/litara.png";

export const featured: FeaturedProject[] = [
  {
    slug: "flipslap",
    title: "Flipslap",
    blurb:
      "Real-time multiplayer Egyptian Rat Slap. Play friends online, practise against bots, or pass one device around.",
    status: "live",
    statusLabel: "Web · iOS · Android",
    stack: ["TypeScript", "WebSockets", "Expo", "Postgres"],
    primary: { label: "Play now", href: "https://flipslap.com/" },
    secondary: { label: "How it's built", href: "/projects/flipslap/" },
    appStore: "https://apps.apple.com/app/id6838099862",
    googlePlay: "https://play.google.com/store/apps/details?id=app.flipslap.android",
  },
  {
    slug: "whereland",
    title: "Whereland",
    blurb: "Learn every country in the world. Name the highlighted country, or find the named one on the map.",
    status: "live",
    statusLabel: "Web · iOS · Android",
    stack: ["Expo", "TypeScript", "SVG maps"],
    primary: { label: "Play now", href: "https://playwhereland.com/" },
    appStore: "https://apps.apple.com/app/id6840721476",
    googlePlay: "https://play.google.com/store/apps/details?id=com.whereland.daily",
  },
  {
    slug: "litara",
    title: "Litara",
    blurb: "Track your reading, decorate your Reading Nook, and pick your next book together with your club.",
    status: "live",
    statusLabel: "Web · iOS · Android",
    stack: ["React", "Expo", "Supabase"],
    image: litara,
    imageAlt: "Pip in the Reading Nook",
    primary: { label: "Open Litara", href: "https://www.litara.app/" },
    appStore: "https://apps.apple.com/app/id6788576490",
    googlePlay: "https://play.google.com/store/apps/details?id=com.litara.books",
  },
  {
    slug: "santa-sealed",
    title: "Santa Sealed",
    blurb: "Draw names, share wishlists, and keep every match a secret.",
    status: "live",
    statusLabel: "Web · iOS · Android",
    stack: ["React Native", "Expo", "Supabase"],
    image: santa,
    imageAlt: "Santa Sealed. A letter waits in a red mailbox above a snowy village.",
    primary: { label: "Open Santa Sealed", href: "https://mistlemark.pages.dev/" },
    appStore: "https://apps.apple.com/app/id6848317964",
    googlePlay: "https://play.google.com/store/apps/details?id=com.mistlemark.app",
  },
  {
    slug: "crewcapade",
    title: "Crewcapade",
    blurb: "Turn everyday adventures into team challenges with your friends. Collect points, chase the top spot.",
    status: "live",
    statusLabel: "Web · Android",
    stack: ["React Native", "Expo", "Supabase"],
    image: crewcapade,
    imageAlt: "Season scores and the Five-song story challenge",
    primary: { label: "About Crewcapade", href: "https://crewcapade.com/about" },
    googlePlay: "https://play.google.com/store/apps/details?id=com.crewcapade.app",
  },
  {
    slug: "rallyday",
    title: "Rallyday",
    blurb: "Shared courts, pools, seeded knockouts and account-free public scoreboards for pickleball tournaments.",
    status: "live",
    statusLabel: "Public demo",
    stack: ["React", "TypeScript", "Cloudflare"],
    image: rallyday,
    imageAlt: "Rallyday tournament desk showing court assignments and a singles match",
    primary: { label: "View demo courts", href: "https://pickleball-tournament-preview.pages.dev/t/demo/courts" },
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
  { title: "EventScheduler", blurb: "Sign-ups for weekly community drop-ins and events.", meta: "React · Firebase · 2023" },
  { title: "Video Creator", blurb: "A Mac studio for storyboarding and exporting narrated, illustrated episodes.", meta: "Python · Mac app · 2026" },
];

export const archive: string[] = [
  "Quadris", "Snake", "JSketch", "Slots", "Notes", "Odds", "KLTennis", "Retropie",
  "Cognitive Tennis", "Personal Website 1.0", "Personal Website 2.0",
];
