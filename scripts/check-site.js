// @ts-check
import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const decode = (/** @type {string} */ url) => decodeURIComponent(url.replaceAll("&amp;", "&"));

/**
 * Stops the build when a page links to a missing page, file or section, or when the sitemap lists a page that asks
 * not to be indexed. Declare it after the sitemap integration, which writes the file that this one reads.
 *
 * @returns {import("astro").AstroIntegration}
 */
export default function checkSite() {
  return {
    name: "check-site",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const files = new Set();
        /** @type {Map<string, string>} */
        const pages = new Map();
        /** @type {Set<string>} */
        const listed = new Set();

        for await (const entry of glob("**/*", { cwd: outDir, withFileTypes: true })) {
          if (!entry.isFile()) continue;
          const file = join(entry.parentPath, entry.name);
          const path = `/${file.slice(outDir.length)}`;
          files.add(path);
          if (path.endsWith(".html")) pages.set(path.replace(/index\.html$/, ""), await readFile(file, "utf8"));
          if (/^\/sitemap-\d+\.xml$/.test(path)) {
            for (const [, url = ""] of (await readFile(file, "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)) {
              listed.add(decode(new URL(url).pathname));
            }
          }
        }

        const problems = [];
        let count = 0;
        for (const [page, html] of pages) {
          // Only addresses inside a tag: the articles also show HTML as text.
          for (const [, url = ""] of html.matchAll(/<[a-z][^>]*? (?:href|src)="([/#][^"]*)"/g)) {
            const [path = "", id] = url
              .replace(/\?[^#]*/, "")
              .split("#")
              .map(decode);
            const target = path === "" ? page : path;
            count += 1;
            // A page is only known by its address with the final slash, the one that needs no redirect.
            if (!pages.has(target) && !files.has(target)) problems.push(`${page}: broken link to ${url}`);
            else if (id && !pages.get(target)?.includes(` id="${id}"`)) problems.push(`${page}: no section for ${url}`);
          }

          const indexable = !/<meta name="robots" content="[^"]*noindex/.test(html);
          if (indexable !== listed.has(page)) {
            problems.push(`${page}: ${indexable ? "missing from the sitemap" : "noindex, but the sitemap lists it"}`);
          }
        }

        if (problems.length > 0) throw new Error(`Problems in the generated site:\n${problems.join("\n")}`);
        logger.info(`${count} internal links in ${pages.size} pages`);
      },
    },
  };
}
