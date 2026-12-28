/**
 * Pure helpers for matching and counting webmentions for a page.
 * Kept free of side effects so stats and rendered mentions stay in sync.
 */

import type { Webmention, WebmentionFeed } from "./schemas.ts";

const ALLOWED_PROPERTIES = new Set([
  "mention-of",
  "in-reply-to",
  "like-of",
  "repost-of",
]);

/** Normalize a URL for comparison: strip trailing slashes. */
export function normalizeUrl(url: string): string {
  if (!url) return "";
  return url.replace(/\/+$/, "");
}

export interface PageStats {
  likes: number;
  reposts: number;
  replies: number;
}

/**
 * Filter webmentions to the public entries belonging to one page.
 * Shared by both page stats and rendered mention lists so counts always match.
 */
export function filterPageWebmentions<
  T extends Pick<
    Webmention,
    "author" | "wm-target" | "wm-property" | "wm-source" | "url"
  >,
>(
  webmentions: readonly T[] | undefined,
  siteUrl: string,
  pageUrl: string,
  isOwnWebmention: (mention: T) => boolean,
  syndication?: Record<string, string>,
): T[] {
  if (!webmentions?.length) return [];
  const absoluteUrl = pageUrl.startsWith("http") ? pageUrl : siteUrl + pageUrl;
  const targetUrl = normalizeUrl(absoluteUrl);
  const syndicationUrls = syndication
    ? Object.values(syndication).map(normalizeUrl)
    : [];

  return webmentions.filter((entry) => {
    if (normalizeUrl(entry["wm-target"] || "") !== targetUrl) return false;
    if (!ALLOWED_PROPERTIES.has(entry["wm-property"] || "")) return false;
    if (isOwnWebmention(entry)) return false;
    if (!entry.author?.name) return false;

    if (syndicationUrls.length > 0) {
      const source = normalizeUrl(entry["wm-source"] || "");
      const entryUrl = Array.isArray(entry.url)
        ? entry.url[0] || ""
        : entry.url || "";
      if (
        syndicationUrls.includes(source) ||
        syndicationUrls.includes(normalizeUrl(entryUrl))
      ) {
        return false;
      }
    }

    return true;
  });
}

/** Compute like/repost/reply counts for a page URL, excluding own, nameless, and syndicated mentions. */
export function computeWebmentionStats(
  webmentions: WebmentionFeed | undefined,
  siteUrl: string,
  pageUrl: string,
  isOwnWebmention: (mention: Webmention) => boolean,
  syndication?: Record<string, string>,
): PageStats {
  const relevant = filterPageWebmentions(
    webmentions?.children,
    siteUrl,
    pageUrl,
    isOwnWebmention,
    syndication,
  );

  return {
    likes: relevant.filter((m) => m["wm-property"] === "like-of").length,
    reposts: relevant.filter((m) => m["wm-property"] === "repost-of").length,
    replies: relevant.filter(
      (m) =>
        m["wm-property"] === "mention-of" || m["wm-property"] === "in-reply-to",
    ).length,
  };
}
