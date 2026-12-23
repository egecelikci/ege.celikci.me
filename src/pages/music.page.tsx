import Album from "../_components/ui/Album.tsx";
import type { MusicStore } from "../types/index.ts";

export const title = "music";
export const description = "curated collection of favorite albums";
export const searchable = false;
export const prose = false;
export const links = [
  {
    label: "CritiqueBrainz",
    relation: "synced from",
    url: "https://critiquebrainz.org/user/egecelikci",
  },
];

export default function MusicPage({
  music,
}: Lume.Data & { music: MusicStore }) {
  const sortedAlbums = [...music.albums].sort(
    (a, b) => Date.parse(b.ratedAt) - Date.parse(a.ratedAt),
  );

  return (
    <div class="album-grid album-grid--offset">
      {sortedAlbums.map((album, i) => (
        <Album album={album} priority={i < 15} />
      ))}
    </div>
  );
}
