import esbuild from "@lumeland/plugin-esbuild";
import icons from "@lumeland/plugin-icons";
import inline from "@lumeland/plugin-inline";
import lightningcss from "@lumeland/plugin-lightningcss";
import picture from "@lumeland/plugin-picture";
import sass from "@lumeland/plugin-sass";
import svgo from "@lumeland/plugin-svgo";
import transformImages from "@lumeland/plugin-transform-images";
import { MOTIF_SHA } from "./metadata.ts";
import { isProduction } from "../lib/env.ts";

const REMIXICON_VERSION = "4.9.1";

/**
 * RemixIcon files live under icons/{Category}/{name}.svg while names are flat.
 * Map the few icons the site uses instead of downloading the whole package listing on every build.
 */
const REMIX_CATEGORIES: Record<string, string> = {
  "fediverse-fill": "Logos",
};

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
              id: "solar",
              src: "https://api.iconify.design/solar/{name}.svg",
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
      .use(transformImages())
      /** Palette partial, so `utils/_variables.scss` can `@use "motif"`. A local file at the same path wins over this remote fallback.*/
      .remote(
        "assets/styles/utils/_motif.scss",
        `https://cdn.jsdelivr.net/gh/egecelikci/motif@${MOTIF_SHA}/website/_motif.scss`,
      )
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
