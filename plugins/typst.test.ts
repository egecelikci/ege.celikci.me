import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTypstInputs, TypstEngine } from "./typst.ts";

test("buildTypstInputs stringifies numbers and skips unsupported values", () => {
  const inputs = buildTypstInputs("svg", {
    title: "Hello",
    order: 42,
    badNumber: Number.NaN,
    flag: true,
    nested: { a: 1 },
    missing: undefined,
  });

  assert.deepEqual(inputs, {
    "x-target": "svg",
    title: "Hello",
    order: "42",
  });
});

test("TypstEngine renders SVG when numeric data fields are passed", async () => {
  const engine = new TypstEngine({});
  const result = await engine.render('= Hello #sys.inputs.at("n")', {
    url: "/sample.svg",
    n: 42,
  });
  const svg =
    typeof result === "string"
      ? result
      : new TextDecoder().decode(result as Uint8Array);

  assert.ok(svg.trimStart().startsWith("<svg"));
});
