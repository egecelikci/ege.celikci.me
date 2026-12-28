import { lumeHelper } from "../../../lib/lume-helpers.ts";

export interface GalleryPhotographer {
  name?: string;
  url?: string;
}

export interface GalleryImage {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  photographer?: GalleryPhotographer;
}

export interface GalleryProps {
  images?: GalleryImage[];
}

interface GalleryGroup {
  photographer?: GalleryPhotographer;
  images: GalleryImage[];
}

/** Group photos by photographer while preserving order so credits appear once instead of over every image. */
function groupByPhotographer(images: GalleryImage[]): GalleryGroup[] {
  const groups: GalleryGroup[] = [];
  const byName = new Map<string, GalleryGroup>();

  for (const image of images) {
    const key = image.photographer?.name?.trim() || "";
    const existing = byName.get(key);
    if (existing) {
      existing.images.push(image);
    } else {
      const group: GalleryGroup = {
        photographer: key ? image.photographer : undefined,
        images: [image],
      };
      byName.set(key, group);
      groups.push(group);
    }
  }

  return groups;
}

export default function Gallery({ images }: GalleryProps) {
  if (!images || images.length === 0) return null;

  const url = lumeHelper("url");
  const slugify = lumeHelper("slugify");
  const groups = groupByPhotographer(images);
  const multipleGroups = groups.length > 1;

  return (
    <div class="gallery" data-lightbox-group={slugify(images[0].src)}>
      {groups.map((group) => {
        const isSingle = group.images.length === 1;
        const credit = group.photographer?.name;
        const creditUrl = group.photographer?.url;

        return (
          <div class="gallery__group">
            {credit && (
              <div class="gallery__byline">
                <span>
                  {multipleGroups ? "" : "photos by "}
                  {creditUrl ? (
                    <a
                      href={creditUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="gallery__author"
                    >
                      {credit}
                    </a>
                  ) : (
                    <span class="gallery__author">{credit}</span>
                  )}
                </span>
                {multipleGroups && (
                  <span class="gallery__count">{group.images.length}</span>
                )}
              </div>
            )}

            <div
              class={
                isSingle
                  ? "gallery__grid gallery__grid--single"
                  : "gallery__grid"
              }
            >
              {group.images.map((image) => {
                const alt = image.alt?.trim();
                return (
                  <a
                    href={url(image.src)}
                    data-pswp-width={image.width}
                    data-pswp-height={image.height}
                    data-cropped="true"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      alt
                        ? `View larger image: ${image.alt}`
                        : "View larger image"
                    }
                    class="lightbox-trigger gallery__tile"
                  >
                    <img
                      src={url(image.src)}
                      alt={image.alt ?? ""}
                      image-size
                      transform-images="avif webp jpg 640 1280 1920"
                      sizes="(max-width: 40rem) 50vw, 16rem"
                      class="gallery__img"
                      loading="lazy"
                      decoding="async"
                    />
                    {alt && <span class="sr-only">{image.alt}</span>}
                  </a>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
