import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://www.kamilladhani.com",
  base: "/",
  integrations: [react(), mdx(), sitemap()],
});
