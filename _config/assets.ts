import esbuild from "@lumeland/plugin-esbuild";
import icons from "@lumeland/plugin-icons";
import inline from "@lumeland/plugin-inline";
import lightningcss from "@lumeland/plugin-lightningcss";
import picture from "@lumeland/plugin-picture";
import sass from "@lumeland/plugin-sass";
import svgo from "@lumeland/plugin-svgo";
import transformImages from "@lumeland/plugin-transform-images";
import { isProduction } from "../lib/env.ts";

const REMIXICON_VERSION = "4.9.1";

/**
 * RemixIcon files live under icons/{Category}/{name}.svg while names are flat.
 * Map the few icons the site uses instead of downloading the whole package listing on every build.
 */
const REMIX_CATEGORIES: Record<string, string> = {
  "fediverse-fill": "Logos",
};

const THUMB_SIZE = 160;
const THUMB_SUFFIX = `-${THUMB_SIZE}x${THUMB_SIZE}`;
const RASTER_EXT = /\.(?:jpe?g|png|webp|avif|gif|heif|tiff)$/i;

/**
 * Register a 160×160 WebP transform via Lume's `transformImages` for each searchable note/event cover and bind it as Pagefind's `meta.image`.
 */
function searchThumbnails(site: Lume.Site) {
  site.process(function processSearchThumbnails() {
    const assetsByPath = new Map(
      [...site.files, ...site.pages]
        .filter((entry) => RASTER_EXT.test(entry.outputPath))
        .map((entry) => [entry.outputPath, entry] as const),
    );

    for (const page of site.pages) {
      if (!page.outputPath.endsWith(".html")) continue;
      const data = page.data as Lume.Data;
      if (data.searchable === false || data.noindex) continue;

      const src =
        data.type === "note"
          ? data.images?.[0]?.src
          : data.type === "event"
            ? data.event?.imagePath
            : undefined;
      if (!src || !src.startsWith("/")) continue;

      const asset = assetsByPath.get(src);
      if (!asset) continue;

      const existing = asset.data.transformImages;
      const list = existing
        ? Array.isArray(existing)
          ? existing
          : [existing]
        : [];
      if (!list.some((t) => t.suffix === THUMB_SUFFIX && t.format === "webp")) {
        list.push({
          resize: [THUMB_SIZE, THUMB_SIZE],
          suffix: THUMB_SUFFIX,
          format: "webp",
        });
      }
      asset.data.transformImages = list;

      const body = page.document.querySelector("[data-pagefind-body]");
      if (!body) continue;
      const thumbUrl = `${src.replace(/\.[^./]+$/, "")}${THUMB_SUFFIX}.webp`;
      const meta = page.document.createElement("span");
      meta.setAttribute("data-pagefind-meta", `image:${thumbUrl}`);
      meta.setAttribute("class", "sr-only");
      body.append(meta);
    }
  });
}

export default function () {
  const isDev = !isProduction;

  return (site: Lume.Site) => {
    site
      .use(
        sass({
          format: "expanded",
        }),
      )
      .use(lightningcss())
      .use(svgo())
      .use(
        esbuild({
          extensions: [".ts"],
          options: {
            plugins: [],
            bundle: true,
            format: "esm",
            splitting: true,
            minify: !isDev,
            target: "esnext",
            logLevel: "info",
            chunkNames: "assets/scripts/chunks/[name]-[hash]",
            define: {
              "process.env.MODE": JSON.stringify(
                process.env.MODE || "development",
              ),
            },
          },
        }),
      )
      .use(
        icons({
          catalogs: [
            {
              id: "lucide",
              src: "https://cdn.jsdelivr.net/npm/lucide-static/icons/{name}.svg",
            },
            {
              id: "simpleicons",
              src: "https://cdn.jsdelivr.net/npm/simple-icons/icons/{name}.svg",
            },
            {
              id: "remixicon",
              src: `https://cdn.jsdelivr.net/npm/remixicon@${REMIXICON_VERSION}/icons/{name}.svg`,
              name: (name) => `${REMIX_CATEGORIES[name] ?? "Others"}/${name}`,
            },
          ],
          spriteFile: "/assets/icons/icons.sprite.svg",
        }),
      )
      .use(inline())
      .use(picture())
      .use(searchThumbnails)
      .use(transformImages())
      /* The typst plugin feeds every font added to Lume into its compiler, and typst cannot read the woff2 files `google_fonts` downloads — `DMMono.ttf` in here is what gives the OG cards their "DM Mono". Deleting it silently falls back to generic monospace. */
      .add("assets/fonts")
      .add("assets/images")
      .add("assets/tiles")
      .add("sitemap.xsl")
      .add("speculation-rules.json")
      /* Read at the bare path, and the signature covers their exact bytes, so neither may be processed. */
      .add("allowed_signers")
      .add("allowed_signers.sig")
      .add("assets/scripts/main.ts")
      .add("assets/scripts/collage-worker.ts")
      .add("assets/styles/site.scss")
      .add("assets/styles/vendor/photoswipe.css")
      .add("assets/styles/vendor/leaflet.css");
  };
}
