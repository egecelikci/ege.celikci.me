import { readFile, stat } from "node:fs/promises";
import { Page } from "@lumeland/core/file.ts";
import binaryLoader from "@lumeland/core/loaders/binary.ts";
import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";

const LAYOUT = "/_includes/layouts/og.typ";
const FONT_EXT = /\.(?:ttf|otf)$/i;

/**
 * Compile a Typst document to a self-contained plain SVG string.
 *
 * @param source - Typst markup source.
 * @param inputs - String values exposed under `sys.inputs`.
 * @param compiler - Optional pre-initialized compiler (with site fonts loaded).
 */
export function renderOgSvg(
  source: string,
  inputs: Record<string, string>,
  compiler: NodeCompiler = NodeCompiler.create({ workspace: "/" }),
): string {
  return compiler.plainSvg({
    mainFileContent: source,
    inputs: { "x-target": "svg", ...inputs },
  });
}

export default function typstOg() {
  return (site: Lume.Site) => {
    let compilerPromise: Promise<NodeCompiler> | null = null;

    async function getCompiler(): Promise<NodeCompiler> {
      if (!compilerPromise) {
        compilerPromise = (async () => {
          const fontEntries = Array.from(
            new Set([
              ...site.pages
                .filter((p) => FONT_EXT.test(p.src.ext))
                .map((p) => p.src.entry)
                .filter((e) => e !== undefined),
              ...site.files
                .filter((f) => FONT_EXT.test(f.src.ext))
                .map((f) => f.src.entry)
                .filter((e) => e !== undefined),
              ...Array.from(site.fs.entries.values()).filter(
                (e) => e.type === "file" && FONT_EXT.test(e.path),
              ),
            ]),
          );
          const fontBlobs = await Promise.all(
            fontEntries.map(async (entry) => {
              const { content } = await entry.getContent(binaryLoader);
              return Buffer.from(content as Uint8Array);
            }),
          );
          return NodeCompiler.create({
            workspace: "/",
            fontArgs: [{ fontBlobs }],
          });
        })().catch((error) => {
          compilerPromise = null;
          throw error;
        });
      }
      return compilerPromise;
    }

    const { cache } = site;
    const templateCache = new Map<string, string>();
    async function getTemplate(path: string): Promise<string> {
      let src = templateCache.get(path);
      if (src === undefined) {
        src = await readFile(site.src(path), "utf8");
        templateCache.set(path, src);
      }
      return src;
    }

    async function processPage(page: Lume.Page<Lume.GlobalData>) {
      if (page.data.openGraphLayout === false) return;

      const template =
        typeof page.data.openGraphLayout === "string"
          ? page.data.openGraphLayout
          : LAYOUT;

      try {
        const urlPath =
          page.data.url === "/" ? "/index" : page.data.url.replace(/\/$/, "");
        const output = `/assets/images/og${urlPath}.png`;

        const emit = (content: Uint8Array) => {
          site.pages.push(Page.create({ url: output, content }));
          page.data.metas = {
            ...page.data.metas,
            image: site.url(output, true),
          };
        };

        const typstSource = await getTemplate(template);

        let title = page.data.title ? String(page.data.title) : "";
        let desc = page.data.description ? String(page.data.description) : "";

        if (!title) {
          const dateStr =
            page.data.date instanceof Date
              ? page.data.date.toLocaleDateString("tr-TR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "";
          title = `${dateStr}`;

          if (!desc && typeof page.data.content === "string") {
            desc = page.data.content.replace(/<[^>]*>?/gm, "").trim();
          }
        }

        let imgUrl =
          page.data.image ?? page.data.coverImage ?? page.data.images?.[0]?.src;

        if (!imgUrl && page.document) {
          const firstImg = page.document.querySelector(
            "[data-og-image], .e-content img",
          );
          imgUrl =
            firstImg?.getAttribute("src") ??
            firstImg?.getAttribute("data-src") ??
            undefined;
        }

        let imagePath = "";
        let imageKey = "";
        if (typeof imgUrl === "string" && imgUrl.length > 0) {
          const isRemote =
            /^([a-z]+:)?\/\//i.test(imgUrl) || imgUrl.startsWith("data:");
          if (!isRemote) {
            const local = imgUrl.startsWith("/") ? imgUrl : `/${imgUrl}`;
            try {
              imagePath = site.src(local);
              // ponytail: size rather than content, and git does not preserve mtimes, so a poster replaced by a file of the exact same size needs a manual _cache wipe. Hash the bytes here if that ever bites.
              imageKey = `${local}:${(await stat(imagePath)).size}`;
            } catch {
              console.warn(
                `[typst-og] Image not found for ${page.data.url}: ${local}`,
              );
              imagePath = "";
            }
          }
        }

        const key = [typstSource, title, desc, imageKey, output];
        const cached = await cache?.getBytes(key);

        if (cached) {
          emit(cached);
          return;
        }

        const compiler = await getCompiler();
        const svgText = renderOgSvg(
          typstSource,
          {
            "og-title": title,
            "og-description": desc,
            "og-image-path": imagePath,
          },
          compiler,
        );

        if (!svgText.trim().startsWith("<svg")) {
          console.error(`[typst-og] Expected SVG output for ${page.data.url}`);
          return;
        }

        const sharp = (await import("sharp")).default;
        const png = new Uint8Array(
          await sharp(new TextEncoder().encode(svgText))
            .resize({ width: 1200 })
            .png()
            .toBuffer(),
        );

        await cache?.set(key, png);
        emit(png);
      } catch (error) {
        console.error(
          `[typst-og] Failed to generate for ${page.data.url}:`,
          error,
        );
      }
    }

    site.process([".html"], async (pages) => {
      await Promise.all(pages.map(processPage));
    });
  };
}
