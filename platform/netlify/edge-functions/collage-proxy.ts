/**
 * Collage Proxy Edge Function
 * Securely fetches ListenBrainz album stats, Cover Art Archive art, and Google Fonts from a single Netlify Edge Function to avoid CORS issues and token exposure.
 */

import { collageApiParams, collageApiUrl } from "../../../lib/collage-api.ts";

/** The runtime global Netlify documents for edge functions, so this file needs no Deno types. */
declare const Netlify: { env: { get(name: string): string | undefined } };

const getEnv = (name: string): string | undefined =>
  typeof Netlify !== "undefined" ? Netlify.env.get(name) : undefined;

/** ListenBrainz asks for `App/<version> ( contact )` and may block requests without it. */
const USER_AGENT = "ege.celikci.me/1.0 ( ege@celikci.me )";

/** Ranges accepted by ListenBrainz `stats/user/{user}/release-groups`. */
const LISTENBRAINZ_RANGES = new Set([
  "this_week",
  "this_month",
  "this_year",
  "week",
  "month",
  "quarter",
  "half_yearly",
  "year",
  "all_time",
]);

/** Stats change at most daily, so serve a cached copy while refreshing it. */
const STATS_CACHE =
  "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

/** Allow spaces and Unicode in MusicBrainz/ListenBrainz usernames while blocking path/query separators and control characters. */
const VALID_USERNAME = /^[^\p{Cc}/\\?#%]{1,64}$/u;

/** Raster image types safe to proxy same-origin and cache as covers. */
const VALID_COVER_TYPE = /^image\/(jpeg|png|webp|gif|avif)\b/i;

/**
 * Pick the upstream image for a cover request.
 *
 * @param params - `release` and `caa` for an exact Cover Art Archive image, or `mbid` for a release group's front.
 * @returns The upstream URL, or `null` when the parameters are invalid.
 */
function coverUpstream(params: URLSearchParams): string | null {
  const release = params.get("release");
  const caa = params.get("caa");
  if (release || caa) {
    return release &&
      /^[0-9a-f-]{36}$/i.test(release) &&
      caa &&
      /^\d+$/.test(caa)
      ? `https://coverartarchive.org/release/${release}/${caa}-500.jpg`
      : null;
  }
  const mbid = params.get("mbid");
  return mbid && /^[0-9a-f-]{36}$/i.test(mbid)
    ? `https://coverartarchive.org/release-group/${mbid}/front-500`
    : null;
}

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Route and caching declaration.
 *
 * Netlify only caches an edge function's response when it opts in with `cache: "manual"` *and* the
 * response carries cache headers — doing one without the other leaves every request hitting the
 * function. The route lives here rather than in `netlify.toml` so the two stay together.
 */
export const config = {
  // Netlify parses `config` statically and requires string literals; `collage-proxy.test.ts` checks parity with `COLLAGE_API`.
  // The bare path still serves the query string form to pages opened before the switch.
  path: ["/api/collage-proxy", "/api/collage-proxy/*"],
  cache: "manual",
};

export default async (req: Request): Promise<Response> => {
  // Only the same-origin collage tool calls this, so no CORS headers: other sites' pages cannot read the responses and spend the API quota.
  if (req.method !== "GET") return jsonError("Method not allowed", 405);

  const params = collageApiParams(new URL(req.url));
  if (!params) return jsonError("Malformed request path", 400);
  const source = params.get("source") ?? "lb";
  if (source !== "lb" && source !== "cover" && source !== "font") {
    return jsonError(`Unknown source: ${source}`, 400);
  }

  /**
   * SOURCE: cover
   * Proxy Cover Art Archive covers so the worker only ever talks to this origin.
   * Cover Art Archive allows CORS, but it answers in 2–3 s through two redirects; a cached proxy response takes ~0.3 s.
   */
  if (source === "cover") {
    const upstream = coverUpstream(params);
    if (!upstream) return jsonError("Valid cover id required", 400);

    try {
      const res = await fetch(upstream, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(8000),
      });

      if (res.status === 404) {
        await res.body?.cancel();
        return jsonError("Cover not found", 404);
      }
      if (!res.ok) {
        await res.body?.cancel();
        return jsonError(`Upstream error: ${res.status}`, 502);
      }

      const contentType = res.headers.get("Content-Type") ?? "";
      if (!VALID_COVER_TYPE.test(contentType)) {
        await res.body?.cancel();
        return jsonError("Upstream returned non-image content", 502);
      }

      const contentLength = res.headers.get("Content-Length");
      if (contentLength && parseInt(contentLength, 10) > 2 * 1024 * 1024) {
        await res.body?.cancel();
        return jsonError("Image too large", 502);
      }

      // `s-maxage` alone left browsers re-fetching every cover: it applies to shared caches only.
      // Both fields are needed, and the Netlify-specific one with `durable` lets edge nodes share cached covers.
      return new Response(res.body, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
          "Netlify-CDN-Cache-Control":
            "public, max-age=31536000, immutable, durable",
        },
      });
    } catch {
      return jsonError("Cover Art Archive is unreachable", 502);
    }
  }

  /**
   * SOURCE: font
   * Proxy Google Fonts to get binary font files usable in OffscreenCanvas workers.
   * Uses a modern UA to receive WOFF2, with fallback to weight-less and any-weight.
   */
  if (source === "font") {
    const family = params.get("family");
    const weight = params.get("weight") ?? "400";

    if (!family) return jsonError("Font family required", 400);
    // Interpolated into a Google Fonts query, so anything beyond a family name would inject parameters.
    if (!/^[A-Za-z0-9 +-]{1,64}$/.test(family)) {
      return jsonError("Invalid font family", 400);
    }
    if (!/^\d{1,4}(\.\.\d{1,4})?$/.test(weight)) {
      return jsonError("Invalid font weight", 400);
    }

    /** Modern Chrome UA → Google Fonts returns WOFF2 */
    const UA =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    const MAX_FONT_BYTES = 512 * 1024;
    const deadline = AbortSignal.timeout(20_000);

    const fetchFontBuffer = async (
      requestedWeight: string | null,
    ): Promise<ArrayBuffer | null> => {
      const encoded = family.replace(/\s+/g, "+");
      const apiUrl = requestedWeight
        ? `https://fonts.googleapis.com/css2?family=${encoded}:wght@${requestedWeight}&display=swap`
        : `https://fonts.googleapis.com/css2?family=${encoded}&display=swap`;

      const cssRes = await fetch(apiUrl, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.any([deadline, AbortSignal.timeout(8000)]),
      });
      if (!cssRes.ok) {
        await cssRes.body?.cancel();
        return null;
      }

      const css = await cssRes.text();
      const urlRegex = /url\(["']?([^"')]+)["']?\)/g;
      const urls: string[] = [];
      let match: RegExpExecArray | null;
      while ((match = urlRegex.exec(css)) !== null) urls.push(match[1]);
      const fontUrl = urls[urls.length - 1];
      if (!fontUrl || !fontUrl.startsWith("https://fonts.gstatic.com/")) {
        return null;
      }

      /** Google Fonts puts the base Latin subset last */
      const fontRes = await fetch(fontUrl, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.any([deadline, AbortSignal.timeout(10000)]),
      });
      if (!fontRes.ok) {
        await fontRes.body?.cancel();
        return null;
      }
      const declaredSize = Number(fontRes.headers.get("Content-Length") || 0);
      if (declaredSize > MAX_FONT_BYTES) {
        await fontRes.body?.cancel();
        return null;
      }
      const buffer = await fontRes.arrayBuffer();
      if (buffer.byteLength > MAX_FONT_BYTES) return null;
      return buffer;
    };

    try {
      /** Try requested weight → 400 fallback → no-weight fallback */
      let fontBuffer = await fetchFontBuffer(weight);
      if (!fontBuffer && weight !== "400") {
        fontBuffer = await fetchFontBuffer("400");
      }
      if (!fontBuffer) fontBuffer = await fetchFontBuffer(null);

      if (!fontBuffer) return jsonError("Could not retrieve font", 502);
      if (fontBuffer.byteLength < 4) {
        return jsonError("Font file too small", 502);
      }

      const magic = new DataView(fontBuffer).getUint32(0, false);
      /**
       * Accepted magic bytes: wOFF (0x774F4646), wOF2 (0x774F4632),
       * TrueType (0x00010000), 'true' (0x74727565), OTTO (0x4F54544F)
       */
      const validMagics = new Set([
        0x774f4646, 0x774f4632, 0x00010000, 0x74727565, 0x4f54544f,
      ]);
      if (!validMagics.has(magic)) {
        return jsonError(
          `Invalid font format (magic: 0x${magic.toString(16)})`,
          502,
        );
      }

      const contentType =
        magic === 0x774f4632
          ? "font/woff2"
          : magic === 0x774f4646
            ? "font/woff"
            : "font/ttf";

      return new Response(fontBuffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
          "Netlify-CDN-Cache-Control":
            "public, max-age=31536000, immutable, durable",
        },
      });
    } catch {
      return jsonError("Google Fonts is unreachable", 502);
    }
  }

  /** SOURCE: lb */
  const user = params.get("user");
  const period = params.get("period") ?? "week";
  if (!LISTENBRAINZ_RANGES.has(period)) {
    return jsonError(`Unknown ListenBrainz range: ${period}`, 400);
  }
  if (!user) return jsonError("Username required", 400);
  if (!user.trim() || user.includes("..") || !VALID_USERNAME.test(user)) {
    return jsonError("Invalid username", 400);
  }

  try {
    const token = getEnv("LISTENBRAINZ_TOKEN");
    const res = await fetch(
      `https://api.listenbrainz.org/1/stats/user/${encodeURIComponent(
        user,
      )}/release-groups?range=${period}&count=100`,
      {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        signal: AbortSignal.timeout(10000),
      },
    );
    if (res.status === 204) {
      await res.body?.cancel();
      return jsonError(
        "ListenBrainz has not calculated stats for this range yet",
        404,
      );
    }
    if (res.status === 404) {
      await res.body?.cancel();
      return jsonError("ListenBrainz user not found", 404);
    }
    if (res.status === 429) {
      await res.body?.cancel();
      return jsonError("ListenBrainz rate limit reached, try again soon", 503);
    }
    if (!res.ok) {
      await res.body?.cancel();
      return jsonError(`ListenBrainz error ${res.status}`, 502);
    }

    // A bot check page arrives as HTML with status 200.
    let data: {
      payload?: { release_groups?: Record<string, unknown>[] };
    } | null = null;
    if (res.headers.get("Content-Type")?.includes("json")) {
      data = await res.json().catch(() => null);
    } else {
      await res.body?.cancel();
    }
    if (!data) {
      return jsonError(
        "ListenBrainz is unavailable right now, try again later",
        502,
      );
    }

    const albums = (data.payload?.release_groups ?? [])
      .filter((a) => Boolean(a.release_group_name))
      .map((a) => ({
        name: String(a.release_group_name),
        artist: String(a.artist_name ?? ""),
        count: Number(a.listen_count) || 0,
        mbid:
          typeof a.release_group_mbid === "string"
            ? a.release_group_mbid
            : undefined,
        // ListenBrainz names the exact cover image, which skips the release-group lookup and redirect.
        img:
          a.caa_release_mbid && a.caa_id
            ? collageApiUrl("cover", {
                release: String(a.caa_release_mbid),
                caa: String(a.caa_id),
              })
            : undefined,
      }));

    return new Response(JSON.stringify({ albums }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": STATS_CACHE,
        "Netlify-CDN-Cache-Control": STATS_CACHE,
      },
    });
  } catch {
    // Upstream error messages can carry request details, so keep them server-side.
    return jsonError("The stats service is unreachable", 502);
  }
};
