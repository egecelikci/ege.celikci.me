import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatSearchDate,
  normalizeQuery,
  pickSubResult,
  renderResultHtml,
} from "./search.ts";

describe("formatSearchDate", () => {
  it("formats ISO dates as dd MMM yyyy", () => {
    assert.equal(formatSearchDate("2025-06-05"), "05 Jun 2025");
    assert.equal(formatSearchDate("2026-12-28"), "28 Dec 2026");
  });

  it("handles empty or non-ISO values gracefully", () => {
    assert.equal(formatSearchDate(undefined), "");
    assert.equal(formatSearchDate(""), "");
    assert.equal(formatSearchDate("2026"), "2026");
  });
});

describe("normalizeQuery", () => {
  it("strips diacritics, case, and separators", () => {
    assert.equal(normalizeQuery("İzmir — Çiçek_2.0"), "izmir—cicek20");
    assert.equal(normalizeQuery("Half-Life 2"), "halflife2");
  });
});

describe("pickSubResult", () => {
  it("picks the highest-scoring anchored section for long pages", () => {
    const picked = pickSubResult({
      url: "/colophon/",
      excerpt: "page intro",
      meta: { title: "colophon", type: "page" },
      sub_results: [
        {
          title: "colophon",
          url: "/colophon/",
          excerpt: "page intro",
          weighted_locations: [{ balanced_score: 0.5 }],
        },
        {
          title: "stack",
          url: "/colophon/#stack",
          excerpt: "built with <mark>SSX</mark>",
          anchor: { element: "h2", id: "stack", text: "stack", location: 20 },
          weighted_locations: [{ balanced_score: 2.1 }],
        },
      ],
    });

    assert.deepEqual(picked, {
      url: "/colophon/#stack",
      section: "stack",
      excerpt: "built with <mark>SSX</mark>",
    });
  });

  it("ignores sub_results for notes and events", () => {
    const picked = pickSubResult({
      url: "/event/1/",
      excerpt: "lineup",
      meta: { title: "Show", type: "event" },
      sub_results: [
        {
          title: "Lineup",
          url: "/event/1/#lineup",
          excerpt: "band",
          anchor: { element: "h2", id: "lineup", text: "Lineup", location: 5 },
          weighted_locations: [{ balanced_score: 3 }],
        },
      ],
    });

    assert.equal(picked, null);
  });
});

describe("renderResultHtml", () => {
  it("renders a titled event with date, venue footer, and poster thumbnail", () => {
    const html = renderResultHtml(
      {
        url: "/event/abc/",
        excerpt: "live at <mark>Dinozor</mark> Bar",
        meta: {
          title: "Industrial Lesion",
          date: "2023-07-30",
          type: "event",
          venue: "AudioDAR",
          image: "/assets/images/posters/abc-160x160.webp",
        },
      },
      0,
    );

    assert.match(html, /search__result--media/);
    assert.match(html, /datetime="2023-07-30">30 Jul 2023<\/time>/);
    assert.match(html, /<span class="search__result-type">event<\/span>/);
    assert.match(
      html,
      /<h2 class="search__result-title">Industrial Lesion<\/h2>/,
    );
    assert.match(html, /AudioDAR/);
    assert.match(
      html,
      /src="\/assets\/images\/posters\/abc-160x160\.webp" width="72" height="72"/,
    );
  });

  it("omits redundant title for untitled notes and shows tags + photo count", () => {
    const html = renderResultHtml(
      {
        url: "/notes/123/",
        excerpt: "a <mark>cat</mark> on a wall",
        meta: {
          title: "note from 05 Jun 2025 17:15",
          date: "2025-06-05",
          type: "note",
          tags: "kedi,izmir",
          photos: "4",
          image: "/assets/images/gallery/cat-640w.jpg",
          untitled: "true",
        },
      },
      1,
    );

    assert.doesNotMatch(html, /search__result-title/);
    assert.match(html, /05 Jun 2025/);
    assert.match(html, /#kedi/);
    assert.match(html, /#izmir/);
    assert.match(html, /4 photos/);
    assert.match(html, /cat-640w\.jpg/);
  });

  it("deep-links page section matches and suppresses doc thumbnails", () => {
    const html = renderResultHtml(
      {
        url: "/tr/events/contribute/",
        excerpt: "top excerpt",
        meta: {
          title: "Etkinliklere Nasıl Katkıda Bulunulur",
          type: "page",
          lang: "tr",
          image: "/assets/images/docs/events/menu.png",
        },
        sub_results: [
          {
            title: "Mekan Ekleme",
            url: "/tr/events/contribute/#mekan-ekleme",
            excerpt: "MusicBrainz <mark>mekan</mark>",
            anchor: {
              element: "h2",
              id: "mekan-ekleme",
              text: "Mekan Ekleme",
              location: 40,
            },
            weighted_locations: [{ balanced_score: 4 }],
          },
        ],
      },
      2,
    );

    assert.match(html, /href="\/tr\/events\/contribute\/#mekan-ekleme"/);
    assert.match(html, /<span class="search__result-date">page<\/span>/);
    assert.match(html, /<span class="search__result-type">tr<\/span>/);
    assert.match(html, /Mekan Ekleme/);
    assert.match(html, /\/tr\/events\/contribute\//);
    assert.doesNotMatch(html, /search__result-thumb/);
  });

  it("escapes unsafe characters in metadata and ignores non-local images", () => {
    const html = renderResultHtml(
      {
        url: '/x/?a="1"',
        excerpt: "",
        meta: {
          title: "<script>alert(1)</script>",
          type: "note",
          image: "https://evil.example/x.jpg",
        },
      },
      0,
    );

    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /href="\/x\/\?a=&quot;1&quot;"/);
    assert.doesNotMatch(html, /evil\.example/);
  });
});
