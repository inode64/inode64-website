import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import optimizeImages from "../scripts/optimize-images.js";

test("The build publishes smaller PNG files and keeps the originals", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "optimize-images-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const publicDir = join(root, "public");
  const outDir = join(root, "dist");
  const large = await readFile("public/open-source/images/sermo.png");
  // A 1 x 1 PNG without optional chunks, which sharp cannot make smaller.
  const minimal = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==",
    "base64",
  );
  await mkdir(join(publicDir, "nested"), { recursive: true });
  await writeFile(join(publicDir, "nested/large.png"), large);
  await writeFile(join(publicDir, "minimal.png"), minimal);
  await cp(publicDir, outDir, { recursive: true });

  const { hooks } = optimizeImages();
  hooks["astro:config:done"]({ config: { publicDir: pathToFileURL(publicDir + "/") } });
  await hooks["astro:build:done"]({ dir: pathToFileURL(outDir + "/"), logger: { info() {} } });

  assert.deepEqual(await readFile(join(publicDir, "nested/large.png")), large);
  assert.deepEqual(await readFile(join(publicDir, "minimal.png")), minimal);
  assert.deepEqual(await readFile(join(outDir, "minimal.png")), minimal);

  const published = await readFile(join(outDir, "nested/large.png"));
  assert.ok(published.length < large.length);
  const { format, width, height } = await sharp(published).metadata();
  assert.deepEqual({ format, width, height }, { format: "png", width: 1280, height: 640 });
});
