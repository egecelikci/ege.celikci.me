import textLoader from "@lumeland/core/loaders/text.ts";
import binaryLoader from "@lumeland/core/loaders/binary.ts";
import { merge } from "@lumeland/core/utils/object.ts";
import { log } from "@lumeland/core/utils/log.ts";
import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";

import type { Entry } from "@lumeland/core/fs.ts";
import type Site from "@lumeland/core/site.ts";
import type { Engine, Helper } from "@lumeland/core/renderer.ts";
import type {
  CompileDocArgs,
  NodeCompiler as NodeCompilerType,
} from "@myriaddreamin/typst-ts-node-compiler";

export interface Options {
  /** Options used when exporting to PDF. */
  pdf?: {
    /** The PDF standard to target, e.g. `"1.7"` or `"a-2b"`. */
    standard?: string;
    /** Whether to write a tagged (accessible) PDF. @default true */
    tags?: boolean;
    /** A fixed creation timestamp, in seconds since the epoch. */
    creationTimestamp?: number;
  };

  /** Options used when exporting to SVG. */
  svg?: {
    /**
     * "plain" flattens text/images into a fully self-contained SVG — required
     * for static rasterizers (resvg, Sharp/librsvg, ImageMagick). "rich" emits
     * Typst's deduplicated/optimized SVG — smaller for text-heavy docs, but
     * only safe when the consumer is a real browser engine.
     */
    mode?: "plain" | "rich" | ((path: string) => "plain" | "rich");
  };
}

export const defaults = {
  svg: {
    mode: (path: string) => (path.endsWith(".rich.svg") ? "rich" : "plain"),
  },
} satisfies Options;

/** Loader callback that supplies Typst font buffers and `.typ` source entries on demand. */
export type TypstLoader = (needFonts: boolean) => Promise<{
  fontBlobs?: Buffer[];
  sources: [string, string][];
}>;

/**
 * Build string-valued `sys.inputs` entries for the Typst compiler.
 *
 * @param format - Target output format (`"html"`, `"svg"`, or `"pdf"`).
 * @param data - Page or helper data object whose scalar fields should pass through.
 * @returns Record containing `x-target` and stringified scalar inputs.
 */
export function buildTypstInputs(
  format: string,
  data: Record<string, unknown>,
): Record<string, string> {
  const inputs: Record<string, string> = { "x-target": format };
  for (const [key, value] of Object.entries(data)) {
    if (
      typeof value === "string" ||
      (typeof value === "number" && Number.isFinite(value))
    ) {
      inputs[key] = String(value);
    }
  }
  return inputs;
}

export class TypstEngine implements Engine {
  readonly #options: Options;
  readonly #loader?: TypstLoader;
  #compiler: Promise<NodeCompilerType> | null = null;
  #fonts: Buffer[] | null = null;

  constructor(options: Options, loader?: TypstLoader) {
    this.#options = options;
    this.#loader = loader;
  }

  async #getCompiler(): Promise<NodeCompilerType> {
    if (!this.#compiler) {
      this.#compiler = (async () => {
        const loaded = this.#loader
          ? await this.#loader(this.#fonts === null)
          : { fontBlobs: [] as Buffer[], sources: [] as [string, string][] };
        // Keep font blobs cached across rebuilds since reloading font files is expensive.
        if (this.#fonts === null) {
          this.#fonts = loaded.fontBlobs ?? [];
        }
        const compiler = NodeCompiler.create({
          workspace: "/",
          fontArgs: [{ fontBlobs: this.#fonts }],
        });
        for (const [path, content] of loaded.sources) {
          compiler.addSource(path, content);
        }
        return compiler;
      })().catch((error) => {
        // Do not keep a failed initialization promise cached across rebuilds.
        this.#compiler = null;
        throw error;
      });
    }
    return this.#compiler;
  }

  deleteCache(): void {
    this.#compiler = null;
  }

  #format(url: unknown) {
    if (typeof url !== "string") {
      return "html";
    }
    if (url.endsWith(".pdf")) return "pdf";
    if (url.endsWith(".svg")) return "svg";
    return "html";
  }

  async render(
    content: string,
    data: Record<string, unknown> = {},
    filename?: string,
  ): Promise<string | Uint8Array> {
    const compiler = await this.#getCompiler();
    const format = this.#format(data.url);
    const args: CompileDocArgs = {
      inputs: buildTypstInputs(format, data),
    };

    if (filename) {
      compiler.addSource(filename, content);
      args.mainFilePath = filename;
    } else {
      args.mainFileContent = content;
    }

    try {
      switch (format) {
        case "svg":
          return this.#renderSvg(compiler, args, data.url as string);
        case "pdf":
          return this.#renderPdf(compiler, args);
        default:
          return this.#renderHtml(compiler, args);
      }
    } catch (error) {
      log.error(
        `[typst plugin] Failed to compile ${
          filename ?? "unknown"
        } (${format}): ${error}`,
      );
      throw error;
    }
  }

  #renderSvg(compiler: NodeCompilerType, args: CompileDocArgs, url: string) {
    const mode =
      typeof this.#options.svg?.mode === "function"
        ? this.#options.svg.mode(url)
        : (this.#options.svg?.mode ?? "plain");

    return mode === "rich" ? compiler.svg(args) : compiler.plainSvg(args);
  }

  #renderPdf(compiler: NodeCompilerType, args: CompileDocArgs) {
    if (!this.#options.pdf) return compiler.pdf(args);
    const {
      standard: pdfStandard,
      tags: pdfTags,
      creationTimestamp,
    } = this.#options.pdf;
    return compiler.pdf(args, {
      pdfStandard,
      pdfTags,
      creationTimestamp,
    });
  }

  #renderHtml(compiler: NodeCompilerType, args: CompileDocArgs) {
    const result = compiler.tryHtml(args);

    if (result.hasError()) {
      result.printErrors();
      throw new Error(
        `[typst plugin] HTML compilation failed for ${
          args.mainFilePath ?? "unknown"
        }`,
      );
    }
    return result.result?.body() ?? "";
  }

  addHelper() {}
}

export function typst(userOptions?: Options) {
  const options = merge(defaults, userOptions);

  return (site: Site) => {
    const engine = new TypstEngine(options, async (needFonts) => {
      let fontBlobs: Buffer[] | undefined;
      if (needFonts) {
        const fontExts = new Set([".ttf", ".otf"]);
        const fonts: Entry[] = [
          ...site.pages
            .filter((page) => fontExts.has(page.src.ext))
            .map((page) => page.src.entry)
            .filter((entry) => entry !== undefined),
          ...site.files
            .filter((file) => fontExts.has(file.src.ext))
            .map((file) => file.src.entry)
            .filter((entry) => entry !== undefined),
          ...Array.from(site.fs.entries.values()).filter(
            (entry) =>
              entry.type === "file" &&
              (entry.path.endsWith(".ttf") || entry.path.endsWith(".otf")),
          ),
        ];
        const uniqueFonts = Array.from(new Set(fonts));
        fontBlobs = await Promise.all(
          uniqueFonts.map(async (entry) => {
            const { content } = await entry.getContent(binaryLoader);
            return Buffer.from(content as Uint8Array);
          }),
        );
      }

      const typSources: Entry[] = Array.from(site.fs.entries.values()).filter(
        (entry) => entry.path.endsWith(".typ"),
      );
      const sources: [string, string][] = await Promise.all(
        typSources.map(async (entry) => {
          const { content } = await entry.getContent(textLoader);
          return [entry.path, content as string];
        }),
      );

      return { fontBlobs, sources };
    });

    site.loadPages([".typ"], {
      loader: textLoader,
      engine,
    });

    site.filter(
      "typst",
      ((content: string, data: Record<string, unknown> = {}) =>
        engine.render(content, data)) as Helper,
      true,
    );

    site.hooks.typst = (cb: (engine: TypstEngine) => void) => cb(engine);
  };
}

export default typst;

declare global {
  namespace Lume {
    export interface Hooks {
      typst?: (callback: (engine: TypstEngine) => void) => void;
    }
    export interface Helpers {
      typst: (
        content: string,
        data?: Record<string, unknown>,
      ) => Promise<string | Uint8Array>;
    }
  }
}
