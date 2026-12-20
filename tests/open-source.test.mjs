import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const projects = JSON.parse(await readFile("src/data/open-source.json", "utf8"));

test("Open source projects have distinct routes and bilingual copy", () => {
  const routes = new Set(["en", "images"]);
  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!routes.has(project.slug), project.slug);
    routes.add(project.slug);
    assert.match(project.repo, /^[a-zA-Z0-9_-]+$/);
    assert.ok(project.name.trim() && project.guide.trim());
    for (const lang of ["es", "en"]) {
      assert.ok(project[lang].summary.trim() && project[lang].example.trim(), project.slug);
    }
  }
});

test("Every project has a 1280 × 640 social preview", async () => {
  for (const { slug } of projects) {
    const png = await readFile(`public/open-source/images/${slug}.png`);
    assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a", slug);
    assert.equal(png.readUInt32BE(16), 1280, slug);
    assert.equal(png.readUInt32BE(20), 640, slug);
  }
});
