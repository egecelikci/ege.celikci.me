/** Unit tests for the collage edge proxy handler. */

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { COLLAGE_API } from "../../lib/collage-api.ts";
import handler, { config } from "./edge-functions/collage-proxy.ts";

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
});

function callProxy(path: string, method = "GET"): Promise<Response> {
  return handler(new Request(`https://ege.celikci.me${path}`, { method }));
}

test("rejects non-GET, unknown sources including lfm, and unknown ListenBrainz periods", async () => {
  assert.equal(
    (await callProxy("/api/collage-proxy/lb/user/ege", "POST")).status,
    405,
  );
  assert.equal(
    (await callProxy("/api/collage-proxy/lfm/user/ege/period/week")).status,
    400,
  );
  assert.equal(
    (await callProxy("/api/collage-proxy/bogus/user/ege")).status,
    400,
  );
  assert.equal(
    (await callProxy("/api/collage-proxy/lb/user/ege/period/half_year")).status,
    400,
  );
});

test("cover route validates params, rejects non-image upstream responses, and caches valid images", async () => {
  assert.equal(
    (await callProxy("/api/collage-proxy/cover/mbid/not-a-uuid")).status,
    400,
  );
  assert.equal(
    (await callProxy("/api/collage-proxy/cover/lfm/abc")).status,
    400,
  );

  const mbid = "00000000-0000-4000-8000-000000000001";

  globalThis.fetch = async () => new Response("missing", { status: 404 });
  assert.equal(
    (await callProxy(`/api/collage-proxy/cover/mbid/${mbid}`)).status,
    404,
  );

  globalThis.fetch = async () =>
    new Response("<html>bot check</html>", {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  const htmlRes = await callProxy(`/api/collage-proxy/cover/mbid/${mbid}`);
  assert.equal(htmlRes.status, 502);
  assert.equal(htmlRes.headers.get("Netlify-CDN-Cache-Control"), null);

  globalThis.fetch = async () =>
    new Response("<svg></svg>", {
      status: 200,
      headers: { "Content-Type": "image/svg+xml" },
    });
  assert.equal(
    (await callProxy(`/api/collage-proxy/cover/mbid/${mbid}`)).status,
    502,
  );

  globalThis.fetch = async () =>
    new Response(new Uint8Array([0xff, 0xd8, 0xff]), {
      status: 200,
      headers: { "Content-Type": "image/jpeg" },
    });
  const okRes = await callProxy(`/api/collage-proxy/cover/mbid/${mbid}`);
  assert.equal(okRes.status, 200);
  assert.equal(okRes.headers.get("Content-Type"), "image/jpeg");
  assert.equal(
    okRes.headers.get("Netlify-CDN-Cache-Control"),
    "public, max-age=31536000, immutable, durable",
  );
});

test("lb route validates usernames, maps error statuses, normalizes albums, and sets CDN cache headers", async () => {
  for (const bad of ["../etc", "a/b", "a%20b", "a?b"]) {
    const res = await callProxy(
      `/api/collage-proxy/lb/user/${encodeURIComponent(bad)}/period/week`,
    );
    assert.equal(res.status, 400, bad);
  }

  let fetchedUrl = "";
  globalThis.fetch = async (input) => {
    fetchedUrl = String(input);
    return new Response(
      JSON.stringify({
        payload: {
          release_groups: [
            {
              release_group_name: "Albüm",
              listen_count: "12",
              release_group_mbid: "00000000-0000-4000-8000-000000000002",
            },
          ],
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  const unicodeUser = "Ege Çelikçi";
  const ok = await callProxy(
    `/api/collage-proxy/lb/user/${encodeURIComponent(unicodeUser)}/period/week`,
  );
  assert.equal(ok.status, 200);
  assert.match(fetchedUrl, /Ege%20%C3%87elik%C3%A7i/);
  assert.ok(ok.headers.get("Netlify-CDN-Cache-Control"));
  assert.deepEqual(await ok.json(), {
    albums: [
      {
        name: "Albüm",
        artist: "",
        count: 12,
        mbid: "00000000-0000-4000-8000-000000000002",
      },
    ],
  });

  for (const [upstreamStatus, expectedStatus] of [
    [204, 404],
    [404, 404],
    [429, 503],
    [500, 502],
  ] as const) {
    globalThis.fetch = async () =>
      new Response(null, { status: upstreamStatus });
    const res = await callProxy("/api/collage-proxy/lb/user/ege/period/week");
    assert.equal(res.status, expectedStatus);
  }

  globalThis.fetch = async () =>
    new Response("<html>challenge</html>", {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  assert.equal(
    (await callProxy("/api/collage-proxy/lb/user/ege/period/week")).status,
    502,
  );
});

test("font route validates params, enforces gstatic host and size bounds, and caches valid fonts", async () => {
  assert.equal(
    (await callProxy("/api/collage-proxy/font/family/Bad$Font")).status,
    400,
  );
  assert.equal(
    (await callProxy("/api/collage-proxy/font/family/DM%20Sans/weight/bold"))
      .status,
    400,
  );

  // Rejects CSS pointing outside fonts.gstatic.com
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.startsWith("https://fonts.googleapis.com/")) {
      return new Response(
        "@font-face { src: url(https://evil.example/a.woff2); }",
        { status: 200 },
      );
    }
    throw new Error(`unexpected fetch: ${url}`);
  };
  assert.equal(
    (await callProxy("/api/collage-proxy/font/family/DM%20Sans/weight/400"))
      .status,
    502,
  );

  // Rejects oversized font responses
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.startsWith("https://fonts.googleapis.com/")) {
      return new Response(
        "@font-face { src: url(https://fonts.gstatic.com/s/dmsans/a.woff2); }",
        { status: 200 },
      );
    }
    return new Response(new Uint8Array(600 * 1024), { status: 200 });
  };
  assert.equal(
    (await callProxy("/api/collage-proxy/font/family/DM%20Sans/weight/400"))
      .status,
    502,
  );

  // Falls back from requested weight to 400 and caches valid WOFF2
  const woff2 = new Uint8Array([0x77, 0x4f, 0x46, 0x32, 0x00, 0x01]);
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("wght@700"))
      return new Response("missing", { status: 400 });
    if (url.startsWith("https://fonts.googleapis.com/")) {
      return new Response(
        "@font-face { src: url(https://fonts.gstatic.com/s/dmsans/latin.woff2); }",
        { status: 200 },
      );
    }
    return new Response(woff2, { status: 200 });
  };
  const ok = await callProxy(
    "/api/collage-proxy/font/family/DM%20Sans/weight/700",
  );
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Content-Type"), "font/woff2");
  assert.equal(
    ok.headers.get("Netlify-CDN-Cache-Control"),
    "public, max-age=31536000, immutable, durable",
  );
});

test("edge config routes match COLLAGE_API", () => {
  assert.deepEqual(config.path, [COLLAGE_API, `${COLLAGE_API}/*`]);
});
