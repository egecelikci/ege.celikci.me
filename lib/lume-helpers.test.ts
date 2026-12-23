import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bindLumeHelpers, lumeHelper } from "./lume-helpers.ts";

describe("lumeHelper", () => {
  it("throws when a helper is not registered", () => {
    bindLumeHelpers({ renderer: { helpers: new Map() } } as Pick<
      Lume.Site,
      "renderer"
    >);
    assert.throws(
      () => lumeHelper("spriteIcon"),
      /helper "spriteIcon" is not registered/,
    );
  });

  it("returns helpers from the bound registry", () => {
    const fakeSprite = (key: string, catalog: string) =>
      `/sprite.svg#${catalog}-${key}`;
    const helpers = new Map([
      ["spriteIcon", [fakeSprite, { type: "filter", async: false }]],
    ]);
    bindLumeHelpers({ renderer: { helpers } } as unknown as Pick<
      Lume.Site,
      "renderer"
    >);
    assert.equal(
      lumeHelper("spriteIcon")("tag", "lucide"),
      "/sprite.svg#lucide-tag",
    );
  });
});
