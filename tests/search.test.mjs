import assert from "node:assert/strict";
import test from "node:test";
import { matches, searchable } from "../src/utils/search.ts";

test("A search finds the start of each word, in any order and without accents or capitals", () => {
  const text = searchable("Migración de máquinas KVM: copia con llama.cpp en Vila-real");
  for (const query of [
    "",
    "  ",
    "kvm",
    "migracion",
    "MÁQUINAS",
    "copia kvm",
    "maqui",
    "llama.cpp",
    "vila-real",
    "¿kvm?",
  ]) {
    assert.ok(matches(text, query), query);
  }
  for (const query of ["ia", "quinas", "kvm windows"]) assert.ok(!matches(text, query), query);
});
