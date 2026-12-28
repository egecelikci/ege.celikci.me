import xss from "xss";
import { noteTitle as buildNoteTitle } from "./incoming.ts";
import { pageType as schemaPageType } from "./schema.ts";
import type { Webmention } from "./schemas.ts";
import { filterPageWebmentions } from "./webmention-stats.ts";
import { isOwnWebmention as isOwn, ownUrls } from "./webmentions.ts";

/** The site metadata these filters need. Passed in so this module stays a leaf: it never reads `src/_data` itself. */
export interface FilterMeta {
  readonly site: { readonly url: string; readonly host: string };
  readonly author: {
    readonly username: string;
    readonly social: {
      readonly mastodon: { readonly url: string };
      readonly bluesky: { readonly url: string };
    };
    readonly links: readonly { readonly url: string }[];
  };
  readonly git: { readonly host: string };
}

type WebmentionLike = Pick<
  Webmention,
  | "author"
  | "published"
  | "wm-received"
  | "content"
  | "wm-target"
  | "wm-property"
  | "wm-source"
  | "url"
  | "photo"
>;

export type SanitizedWebmentionEntry = Omit<WebmentionLike, "content"> & {
  content: {
    html?: string | null;
    text?: string | null;
    value: string;
  };
};

export function createFilters({ site, author, git }: FilterMeta) {
  const SITE_URL = site.url;
  const OWN_URLS = ownUrls(site.url, author);

  const filters = {
    /** schema.org type for the page wrapper (see lib/schema.ts). */
    pageType: (page: { url?: string; type?: string }) => schemaPageType(page),

    humanizeNumber: function (num: number): string | number {
      if (num > 999) {
        return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
      }
      return num;
    },

    /**
     * Display title for a page: authored title, or `note from <date>` for untitled notes. Single source of truth shared with the incoming graph (see lib/incoming.ts noteTitle).
     */
    noteTitle: function (data: { title?: unknown; date?: unknown }): string {
      const title = typeof data?.title === "string" ? data.title : "";
      const date =
        data?.date instanceof Date || typeof data?.date === "string"
          ? data.date
          : undefined;
      return buildNoteTitle(title, date);
    },

    isOwnWebmention: (webmention: Parameters<typeof isOwn>[0]): boolean =>
      isOwn(webmention, OWN_URLS),

    webmentionsByUrl: function (
      webmentions: WebmentionLike[] | undefined,
      url: string,
      syndication?: Record<string, string>,
    ): SanitizedWebmentionEntry[] {
      const xssOptions = {
        whiteList: {
          b: [],
          i: [],
          em: [],
          strong: [],
          a: ["href"],
        },
      };

      const orderByDate = (a: WebmentionLike, b: WebmentionLike) =>
        new Date(a.published || a["wm-received"] || "").getTime() -
        new Date(b.published || b["wm-received"] || "").getTime();

      const clean = (entry: WebmentionLike): SanitizedWebmentionEntry => {
        let value = "";
        if (entry.content) {
          const { html, text } = entry.content;

          if (html) {
            if (html.length > 2000) {
              // The source URL comes from whoever sent the webmention. Parsing it keeps only http(s), and `href` percent-encodes the quotes and brackets that could break out of the attribute; xss still runs over the result.
              const source = httpUrl(entry["wm-source"]);
              value = source
                ? xss(
                    `mentioned this in <a href="${source}">${source}</a>`,
                    xssOptions,
                  )
                : "";
            } else {
              value = xss(html, xssOptions);
            }
          } else {
            value = xss(text || "", xssOptions);
          }
        }

        return {
          ...entry,
          content: { ...entry.content, value },
        };
      };

      return filterPageWebmentions(
        webmentions,
        SITE_URL,
        url,
        (entry) => filters.isOwnWebmention(entry),
        syndication,
      )
        .map(clean)
        .sort(orderByDate);
    },

    resolveSourceUrl: function (path: string): string {
      const repoPath = path.startsWith("/") ? path.slice(1) : path;
      return `https://${git.host}/${author.username}/${site.host}/src/branch/main/${repoPath}`;
    },
  };

  return filters;
}

/**
 * Normalise an untrusted URL, or reject it.
 *
 * @param value - A URL from a third party.
 * @returns The serialised `http(s)` URL, safe inside an attribute, or `undefined`.
 */
function httpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
