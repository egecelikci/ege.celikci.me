import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_GRID, parseCollageOptions } from "./types.ts";

const valid = {
  bgMode: "aura",
  textCase: "none",
  applyGrain: true,
  applyGlass: false,
  darkenBottom: false,
  skipMissing: true,
  showCounts: false,
  showSite: true,
  user: "ege",
  period: "this_week",
  cols: 3,
  rows: 3,
  footer: "",
  fontFamily: "",
};

test("parseCollageOptions returns typed options and coerces optional fields", () => {
  const parsed = parseCollageOptions({
    ...valid,
    applyGrain: "yes",
    user: 123,
  });
  assert.equal(parsed.bgMode, "aura");
  assert.equal(parsed.cols, 3);
  assert.equal(parsed.applyGrain, false);
  assert.equal(parsed.user, "");
});

test("parseCollageOptions rejects invalid grid sizes, modes, and text cases", () => {
  assert.throws(() => parseCollageOptions({ ...valid, cols: 1 }), RangeError);
  assert.throws(
    () => parseCollageOptions({ ...valid, rows: MAX_GRID + 1 }),
    RangeError,
  );
  assert.throws(
    () => parseCollageOptions({ ...valid, cols: Number.NaN }),
    RangeError,
  );
  assert.throws(
    () => parseCollageOptions({ ...valid, bgMode: "neon" }),
    TypeError,
  );
  assert.throws(
    () => parseCollageOptions({ ...valid, textCase: "title" }),
    TypeError,
  );
});
