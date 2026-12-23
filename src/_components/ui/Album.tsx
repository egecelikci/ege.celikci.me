import type { ProcessedAlbum } from "../../types/index.ts";

export interface AlbumProps {
  album: ProcessedAlbum;
  priority?: boolean;
}

export default function Album({ album, priority }: AlbumProps) {
  const artistNames = (album["artist-credit"] ?? [])
    .map((ac) => ac.name)
    .join(" · ");
  const loading = priority ? "eager" : "lazy";
  const fetchpriority = priority ? "high" : undefined;

  return (
    <a
      href={`https://listenbrainz.org/album/${album.id}`}
      class="album-item haptic"
      title={`${album.title} by ${artistNames}`}
    >
      {/* No overflow-hidden on outer wrapper so scroll animations are not clipped. */}
      <div class="album-item__cover">
        <div class="album-item__clip">
          <img
            class="album-item__color-img"
            src={album.imagePath}
            alt=""
            aria-hidden="true"
            loading={loading}
            fetchpriority={fetchpriority}
            width="290"
            height="290"
          />
          <img
            class="album-item__mono-img"
            src={album.imagePathMono}
            alt=""
            aria-hidden="true"
            loading={loading}
            fetchpriority={fetchpriority}
            width="290"
            height="290"
          />
        </div>
      </div>

      <div class="album-item__meta">
        <span class="album-item__title">{album.title}</span>
        <span class="album-item__artist">{artistNames}</span>
      </div>
    </a>
  );
}
