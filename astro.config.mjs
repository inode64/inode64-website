// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import checkSite from "./scripts/check-site.js";
import optimizeImages from "./scripts/optimize-images.js";

// These pages ask search engines not to index them, so the sitemap must not list them.
const noindexPages = ["/accessibility/", "/blog/", "/contact/success/", "/cookies/", "/privacy/", "/terms/"];

export default defineConfig({
  site: "https://inode64.com",
  // Apache redirects a page requested without the slash, so links that lack it cost an extra request.
  trailingSlash: "always",
  compressHTML: true,
  // The SVG covers belong to this repository; social networks need them as JPEG.
  image: { dangerouslyProcessSVG: true },
  markdown: {
    // The default theme, github-dark, shows comments with a contrast of 3:1; WCAG AA requires 4.5:1.
    shikiConfig: { theme: "github-dark-dimmed" },
  },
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
      filter: (page) => !noindexPages.includes(new URL(page).pathname),
    }),
    checkSite(),
  ],
});
