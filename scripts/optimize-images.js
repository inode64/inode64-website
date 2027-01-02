// @ts-check
import { glob, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Compression is lossy: always read the original from public/ and write only to the build output,
// so the originals are kept and repeated builds do not degrade the images.
/** @returns {import("astro").AstroIntegration} */
export default function optimizeImages() {
  let publicDir = "";

  return {
    name: "optimize-images",
    hooks: {
      "astro:config:done": ({ config }) => {
        publicDir = fileURLToPath(config.publicDir);
      },
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        let count = 0;
        let originalBytes = 0;
        let publishedBytes = 0;

        for await (const file of glob("**/*.png", { cwd: publicDir })) {
          const source = join(publicDir, file);
          const { size } = await stat(source);
          const optimized = await sharp(source).png({ quality: 85, effort: 10, compressionLevel: 9 }).toBuffer();

          if (optimized.length < size) await writeFile(join(outDir, file), optimized);
          count += 1;
          originalBytes += size;
          publishedBytes += Math.min(size, optimized.length);
        }

        logger.info(`${count} PNG: ${Math.round(originalBytes / 1024)} kB -> ${Math.round(publishedBytes / 1024)} kB`);
      },
    },
  };
}
