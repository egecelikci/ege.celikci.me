import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  QR_PIXEL_SIZE,
  QR_THEMES,
  qrAssetPaths,
  renderDottedQrSvg,
} from "./qr.ts";

describe("qrAssetPaths", () => {
  it("returns deterministic hashed paths under /assets/qr/", () => {
    const a = qrAssetPaths("https://ege.celikci.me/");
    const b = qrAssetPaths("https://ege.celikci.me/");
    const c = qrAssetPaths("https://ege.celikci.me/colophon/");

    assert.deepEqual(a, b);
    assert.notEqual(a.light, c.light);
    assert.match(a.light, /^\/assets\/qr\/[0-9a-f]{12}-light\.png$/);
    assert.match(a.dark, /^\/assets\/qr\/[0-9a-f]{12}-dark\.png$/);
  });
});

describe("renderDottedQrSvg", () => {
  it("emits a 2x monochrome dotted SVG with baked background and 3 circular finders", () => {
    const svg = renderDottedQrSvg("https://ege.celikci.me/", "light");

    assert.match(
      svg,
      new RegExp(`width="${QR_PIXEL_SIZE}" height="${QR_PIXEL_SIZE}"`),
    );
    assert.match(svg, new RegExp(`fill="${QR_THEMES.light.bg}"`));
    assert.match(svg, new RegExp(`stop-color="${QR_THEMES.light.fg}"`));
    assert.match(svg, new RegExp(`stop-color="${QR_THEMES.light.muted}"`));
    assert.equal((svg.match(/r="3" fill="none"/g) ?? []).length, 3);
    assert.equal((svg.match(/r="1\.45"/g) ?? []).length, 3);
    assert.ok((svg.match(/r="0\.43"/g) ?? []).length > 100);
  });

  it("uses dark palette tokens for dark theme", () => {
    const svg = renderDottedQrSvg(
      "https://ege.celikci.me/event/01eb6a45-59d7-4321-99b1-422631beec89/",
      "dark",
    );

    assert.match(svg, new RegExp(`fill="${QR_THEMES.dark.bg}"`));
    assert.match(svg, new RegExp(`stop-color="${QR_THEMES.dark.fg}"`));
  });
});
