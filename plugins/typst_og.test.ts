import assert from "node:assert/strict";
import { test } from "node:test";
import { renderOgSvg } from "./typst_og.ts";

test("renderOgSvg compiles Typst source with string inputs to plain SVG", () => {
  const svg = renderOgSvg('= Hello #sys.inputs.at("og-title")', {
    "og-title": "world",
  });

  assert.ok(svg.trimStart().startsWith("<svg"));
});
