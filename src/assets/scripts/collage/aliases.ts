import type { Album } from "./types.ts";

/**
 * Merge albums across artist aliases without altering album titles or untouched display casing.
 *
 * @param albums - Album list returned by the stats endpoint.
 * @param raw - Newline-separated `Old Artist -> Canonical Artist` rules.
 * @returns The merged list sorted by descending play count, or `albums` when no valid rules exist.
 */
export function mergeArtistAliases(albums: Album[], raw: string): Album[] {
  if (!raw.trim()) return albums;

  const aliasMap = new Map<string, string>();
  for (const line of raw.split("\n")) {
    const sep = line.indexOf("->");
    if (sep === -1) continue;
    const from = line.slice(0, sep).trim();
    const to = line.slice(sep + 2).trim();
    if (from && to) aliasMap.set(from.toUpperCase(), to);
  }
  if (aliasMap.size === 0) return albums;

  const merged = new Map<string, Album>();
  for (const album of albums) {
    const artist = aliasMap.get(album.artist.toUpperCase()) ?? album.artist;
    const key = `${artist.toUpperCase()}|${album.name.toUpperCase()}`;
    const count = Number(album.count) || 0;

    const existing = merged.get(key);
    if (existing) {
      existing.count += count;
      if (!existing.mbid && album.mbid) existing.mbid = album.mbid;
      if (!existing.img && album.img) existing.img = album.img;
    } else {
      merged.set(key, { ...album, artist, count });
    }
  }
  return Array.from(merged.values()).sort((a, b) => b.count - a.count);
}
