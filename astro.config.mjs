import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import optimizeImages from "./scripts/optimize-images.js";

export default defineConfig({
  site: "https://inode64.com",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
    build: {
      // External modules avoid ClientRouter's data: script fallback, which the CSP blocks.
      assetsInlineLimit: 0,
    },
  },

  integrations: [
    optimizeImages(),
    sitemap({
      filter: (page) => !page.endsWith("/blog/") && !page.endsWith("/contact/success/"),
    }),
  ],
});
