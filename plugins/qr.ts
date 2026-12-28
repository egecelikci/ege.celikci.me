import { Page } from "@lumeland/core/file.ts";
import {
  QR_STYLE_VERSION,
  QR_THEMES,
  qrAssetPaths,
  renderDottedQrSvg,
  type QrTheme,
} from "../lib/qr.ts";

const THEMES: readonly QrTheme[] = ["light", "dark"];

/**
 * Emit cached light and dark dotted QR code PNGs for every built HTML page.
 */
export default function qrCodes() {
  return (site: Lume.Site) => {
    const { cache } = site;

    site.process([".html"], async (pages) => {
      const urls = new Set<string>();
      for (const page of pages) {
        if (typeof page.data.url !== "string") continue;
        const target =
          typeof page.data.canonicalUrl === "string" && page.data.canonicalUrl
            ? page.data.canonicalUrl
            : site.url(page.data.url, true);
        urls.add(target);
      }

      if (urls.size === 0) return;

      let sharpMod: typeof import("sharp").default | undefined;
      const getSharp = async () => {
        sharpMod ??= (await import("sharp")).default;
        return sharpMod;
      };

      await Promise.all(
        Array.from(urls, async (url) => {
          const paths = qrAssetPaths(url);
          await Promise.all(
            THEMES.map(async (theme) => {
              const key = [
                "qr",
                QR_STYLE_VERSION,
                theme,
                QR_THEMES[theme],
                url,
              ];
              let png = await cache?.getBytes(key);
              if (!png) {
                const svg = renderDottedQrSvg(url, theme);
                const sharp = await getSharp();
                png = new Uint8Array(
                  await sharp(new TextEncoder().encode(svg))
                    .png({ compressionLevel: 9, palette: true, dither: 0 })
                    .toBuffer(),
                );
                await cache?.set(key, png);
              }
              site.pages.push(Page.create({ url: paths[theme], content: png }));
            }),
          );
        }),
      );
    });
  };
}
