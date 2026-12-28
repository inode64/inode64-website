import assert from "node:assert/strict";
import test from "node:test";
import { Formatter } from "../src/utils/formatter.ts";

test("Post dates do not depend on the time zone of the build", () => {
  process.env.TZ = "America/New_York";
  assert.equal(Formatter.formatDate(new Date("2026-03-11")), "11 de marzo de 2026");
});
