/**
 * Build-time Cryptee-style monochrome dotted QR code SVG generator.
 */

import { createHash } from "node:crypto";
import { encode } from "uqr";

/** Palette tokens mirrored from `src/assets/styles/utils/_variables.scss`. */
export const QR_THEMES = {
  light: { bg: "#fef6e4", fg: "#172c66", muted: "#45527e" },
  dark: { bg: "#3a2a55", fg: "#e8e2f3", muted: "#d0c8e8" },
} as const;

export type QrTheme = keyof typeof QR_THEMES;

/** Display size in CSS pixels; PNGs are rasterized at 3x for crisp retina rendering. */
export const QR_DISPLAY_SIZE = 104;
export const QR_PIXEL_SIZE = QR_DISPLAY_SIZE * 3;

/** Bump to invalidate cached QR PNGs when visual styling changes. */
export const QR_STYLE_VERSION = "v3";

const QUIET_ZONE = 2;

/**
 * Deterministic content-hashed PNG paths for a page URL's light and dark QR codes.
 *
 * @param url - Canonical page URL encoded in the QR code.
 * @returns Site-relative `/assets/qr/...` paths for both color schemes.
 */
export function qrAssetPaths(url: string): Record<QrTheme, string> {
  const hash = createHash("sha256")
    .update(`${QR_STYLE_VERSION}:${url}:${JSON.stringify(QR_THEMES)}`)
    .digest("hex")
    .slice(0, 12);
  return {
    light: `/assets/qr/${hash}-light.png`,
    dark: `/assets/qr/${hash}-dark.png`,
  };
}

/**
 * Render a monochrome dotted SVG QR code for a URL and color scheme.
 *
 * Circular data dots use a subtle center-to-edge radial gradient, and the three
 * finder patterns render as concentric circles (matching Cryptee's 2FA QR style).
 *
 * @param url - Canonical URL to encode.
 * @param theme - Light or dark site palette.
 * @returns Complete standalone SVG markup ready to rasterize to PNG.
 */
export function renderDottedQrSvg(url: string, theme: QrTheme): string {
  const { bg, fg, muted } = QR_THEMES[theme];
  const { size: n, data } = encode(url, { ecc: "M", border: 0 });
  const total = n + QUIET_ZONE * 2;

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  let dots = "";
  for (let r = 0; r < n; r++) {
    const row = data[r];
    for (let c = 0; c < n; c++) {
      if (!row[c] || isFinder(r, c)) continue;
      const cx = (c + QUIET_ZONE + 0.5).toFixed(1);
      const cy = (r + QUIET_ZONE + 0.5).toFixed(1);
      dots += `<circle cx="${cx}" cy="${cy}" r="0.43"/>`;
    }
  }

  const corners: ReadonlyArray<[number, number]> = [
    [QUIET_ZONE + 3.5, QUIET_ZONE + 3.5],
    [QUIET_ZONE + n - 3.5, QUIET_ZONE + 3.5],
    [QUIET_ZONE + 3.5, QUIET_ZONE + n - 3.5],
  ];

  const finders = corners
    .map(
      ([cx, cy]) =>
        `<circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="${muted}" stroke-width="1"/>` +
        `<circle cx="${cx}" cy="${cy}" r="1.45" fill="${fg}"/>`,
    )
    .join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${QR_PIXEL_SIZE}" height="${QR_PIXEL_SIZE}" viewBox="0 0 ${total} ${total}">` +
    `<defs><radialGradient id="g" cx="50%" cy="50%" r="65%">` +
    `<stop offset="0%" stop-color="${fg}"/>` +
    `<stop offset="100%" stop-color="${muted}"/>` +
    `</radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="${bg}"/>` +
    `<g fill="url(#g)">${dots}</g>` +
    finders +
    `</svg>`
  );
}
