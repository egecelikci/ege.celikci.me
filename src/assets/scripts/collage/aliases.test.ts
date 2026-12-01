import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeArtistAliases } from "./aliases.ts";
import type { Album } from "./types.ts";

test("mergeArtistAliases merges mapped artists without renaming albums or altering untouched casing", () => {
  const input: Album[] = [
    { name: "ye", artist: "Ye", count: 12 },
    { name: "Graduation", artist: "Ye", count: 8, mbid: "m1" },
    { name: "Graduation", artist: "Kanye West", count: 15, img: "/cover.jpg" },
    { name: "Selected Ambient Works", artist: "Aphex Twin", count: 25 },
  ];

  const merged = mergeArtistAliases(
    input,
    "invalid line without arrow\nYe -> Kanye West",
  );
  assert.deepEqual(merged, [
    { name: "Selected Ambient Works", artist: "Aphex Twin", count: 25 },
    {
      name: "Graduation",
      artist: "Kanye West",
      count: 23,
      mbid: "m1",
      img: "/cover.jpg",
    },
    { name: "ye", artist: "Kanye West", count: 12 },
  ]);
});

test("mergeArtistAliases returns the original array when no valid rules are present", () => {
  const input: Album[] = [{ name: "Untouched", artist: "Artist", count: 5 }];
  assert.equal(mergeArtistAliases(input, "just text\n-> missing left"), input);
  assert.equal(mergeArtistAliases(input, "   "), input);
});
