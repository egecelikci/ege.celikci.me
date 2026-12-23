import { lumeHelper } from "../../../lib/lume-helpers.ts";
import Icon from "../base/Icon.tsx";

export interface GalleryImage {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  photographer?: { name?: string };
}

export interface GalleryProps {
  images?: GalleryImage[];
}

export default function Gallery({ images }: GalleryProps) {
  if (!images || images.length === 0) return null;

  const url = lumeHelper("url");
  const slugify = lumeHelper("slugify");
  const isSingle = images.length === 1;

  return (
    <div
      class={isSingle ? "gallery gallery--single" : "gallery"}
      data-lightbox-group={slugify(images[0].src)}
    >
      {images.map((image, i) => {
        const alt = image.alt?.trim();
        return (
          <div class="gallery__item">
            <a
              href={url(image.src)}
              data-pswp-width={image.width}
              data-pswp-height={image.height}
              data-cropped="true"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                alt ? `View larger image: ${image.alt}` : "View larger image"
              }
              class="lightbox-trigger ledger-card gallery__link gallery__link--square"
            >
              <img
                src={url(image.src)}
                alt={image.alt ?? ""}
                image-size
                transform-images="avif webp jpg 640 1280 1920"
                sizes="(max-width: 48rem) 100vw, 46rem"
                class="gallery__img"
                loading="lazy"
                decoding="async"
              />
              {alt && <span class="sr-only">{image.alt}</span>}
            </a>

            {images.length > 1 && (
              <div class="gallery__overlay">
                <div class="gallery__overlay-row">
                  <Icon name="layers" classes="w-3 h-3" />
                  <span>
                    {i + 1} / {images.length}
                  </span>
                </div>
              </div>
            )}

            {image.photographer?.name && (
              <span class="gallery__credit">{image.photographer.name}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
