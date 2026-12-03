import type { Job } from "./types";
import boosted from "~/assets/logos/boosted_technology_logo.jpeg";
import elemy from "~/assets/logos/elemy.png";
import cayenta from "~/assets/logos/cayenta.jpeg";

export const jobs: Job[] = [
  { company: "Boosted", title: "Senior Software Developer", summary: "Product and data solutions for complex problems, at speed.", dates: "2023 – now", logo: boosted },
  { company: "Elemy", title: "Senior Software Engineer, Frontend", summary: "Software for pediatric behavioural healthcare.", dates: "2021 – 2022", logo: elemy },
  { company: "Cayenta", title: "Software Developer, Full-stack", summary: "Modernized web apps for utility customer data.", dates: "2017 – 2021", logo: cayenta },
];

export const earlierJobs = "Karos Health, Grand River Hospital";
