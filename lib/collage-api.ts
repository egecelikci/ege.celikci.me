/**
 * URLs of the collage proxy edge function, shared by the proxy, the collage tool and its worker.
 *
 * Every parameter lives in the path as key/value pairs (`/api/collage-proxy/cover/mbid/<id>`), not in the query string: under concurrent requests Netlify's edge cache served one query string's response for another, so a cover could come back as stats JSON.
 * @module
 */

/** The proxy's route, also the prefix of every URL it serves. */
export const COLLAGE_API = "/api/collage-proxy";

/** Supported endpoints served by the collage proxy. */
export type CollageApiSource = "lb" | "cover" | "font";

/**
 * Build a proxy URL.
 *
 * @param source - `lb`, `cover` or `font`.
 * @param params - The parameters, in a stable order so equal requests share one cache entry.
 * @returns The same-origin URL.
 * @example
 * ```ts
 * collageApiUrl("cover", { mbid: "…" }); // "/api/collage-proxy/cover/mbid/…"
 * ```
 */
export function collageApiUrl(
  source: CollageApiSource,
  params: Record<string, string>,
): string {
  const pairs = Object.entries(params).flatMap(([key, value]) => [
    key,
    encodeURIComponent(value),
  ]);
  return [COLLAGE_API, source, ...pairs].join("/");
}

/**
 * Read a proxy URL back into the `source` and parameters it was built from.
 *
 * @param url - The request URL; the legacy query string form is read as is.
 * @returns The parameters, or `null` when the path is malformed.
 */
export function collageApiParams(url: URL): URLSearchParams | null {
  if (!url.pathname.startsWith(COLLAGE_API)) return null;
  const suffix = url.pathname.slice(COLLAGE_API.length);
  if (suffix.length > 0 && !suffix.startsWith("/")) return null;
  const tail = suffix.replace(/^\/+|\/+$/g, "");
  if (!tail) return url.searchParams;
  const segments = tail.split("/");
  // An empty inner segment (`//`) would shift key/value pairs out of alignment.
  if (segments.some((s) => s === "")) return null;
  const [source, ...pairs] = segments;
  if (pairs.length % 2 !== 0) return null;
  const params = new URLSearchParams({ source });
  try {
    for (let i = 0; i < pairs.length; i += 2) {
      const key = pairs[i];
      // Prevent a trailing `/source/...` segment from overriding the leading route segment.
      if (key === "source") return null;
      params.set(key, decodeURIComponent(pairs[i + 1]));
    }
  } catch {
    return null;
  }
  return params;
}
