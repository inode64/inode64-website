import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import checkSite from "../scripts/check-site.js";

async function check(t, files) {
  const outDir = await mkdtemp(join(tmpdir(), "check-site-test-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(outDir, path)), { recursive: true });
    await writeFile(join(outDir, path), content);
  }
  await checkSite().hooks["astro:build:done"]({ dir: pathToFileURL(outDir + "/"), logger: { info() {} } });
}

const noindex = '<meta name="robots" content="noindex, follow" />';
const site = {
  "index.html":
    '<a href="/año/#uso">Año</a> <a href="/año/?q=a#uso">Año</a> <img src="/logo.png" /> <code>&lt;a href="/example"&gt;</code>',
  "año/index.html": '<h2 id="uso">Uso</h2> <a class="b" href="#uso">Uso</a> <a href="https://example.test/x">Fuera</a>',
  "404.html": noindex,
  "logo.png": "",
  "sitemap-0.xml": "<loc>https://example.test/</loc><loc>https://example.test/a%C3%B1o/</loc>",
};

test("A site whose links and sitemap are right passes", (t) => check(t, site));

test("The build stops and names each page with a wrong link", async (t) => {
  for (const [link, message] of [
    ["/missing/", "/404.html: broken link to /missing/"],
    ["/a%C3%B1o", "/404.html: broken link to /a%C3%B1o"],
    ["/a%C3%B1o/#other", "/404.html: no section for /a%C3%B1o/#other"],
    ["/missing/?q=a", "/404.html: broken link to /missing/?q=a"],
    ["#top", "/404.html: no section for #top"],
  ]) {
    await assert.rejects(check(t, { ...site, "404.html": `${noindex}<a href="${link}">x</a>` }), ({ message: text }) =>
      text.endsWith(`site:\n${message}`),
    );
  }
});

test("The sitemap lists the pages that can be indexed, and only those", async (t) => {
  await assert.rejects(check(t, { ...site, "new/index.html": "" }), /\/new\/: missing from the sitemap/);
  await assert.rejects(check(t, { ...site, "index.html": noindex }), /\/: noindex, but the sitemap lists it/);
});
