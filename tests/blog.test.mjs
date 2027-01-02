import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";

test("Every post writes the same tag in the same way", async () => {
  const spellings = new Map();
  for await (const file of glob("src/content/blog/*.md")) {
    const list = (await readFile(file, "utf8")).match(/^tags: \[(.+)\]$/m);
    assert.ok(list, `${file}: no list of tags in one line`);
    for (const tag of list[1].split(",").map((item) => item.trim().replaceAll('"', ""))) {
      const key = tag.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
      assert.equal(tag, spellings.get(key) ?? tag, file);
      spellings.set(key, tag);
    }
  }
});
