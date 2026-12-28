import type { PostImage } from "../../../plugins/preprocessors/media.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import Icon from "../base/Icon.tsx";

export interface MediaProps {
  images?: PostImage[];
  aspect?: "auto";
  limit?: number | null;
  card?: boolean;
  postUrl?: string;
  sizes?: string;
  eager?: boolean;
}

export default function Media({
  images,
  aspect,
  limit,
  card,
  postUrl,
  sizes = "(max-width: 48rem) 100vw, 46rem",
  eager = false,
}: MediaProps) {
  if (!images || images.length === 0) return null;

  const url = lumeHelper("url");
  const slugify = lumeHelper("slugify");

  const total = images.length;
  const count = Math.min(total, limit ?? 9999);
  const remaining = total - count;
  const hasMore = remaining > 0;
  const isAuto = aspect === "auto";
  const isFlow = !isAuto && count > 4;
  const shown = images.slice(0, count);
  const hidden = hasMore ? images.slice(count) : [];

  const gridClass = isAuto
    ? "media-grid--auto"
    : isFlow
      ? "media-grid--flow"
      : `media-grid--eq${count}`;

  return (
    <>
      <div
        class={
          card
            ? `media-grid ${gridClass} ledger-card`
            : `media-grid ${gridClass}`
        }
        data-lightbox-group={slugify(images[0].src)}
      >
        {shown.map((image, i) => {
          const isPanoramic = Boolean(
            image.width && image.height && image.width / image.height > 2,
          );
          let itemClass = "";
          if (isPanoramic && !isAuto) {
            itemClass = "media--span-full";
          } else if (!isFlow && count === 3 && i === 0 && !isAuto) {
            itemClass = "media--span-row";
          }

          const linkClasses = ["media", "lightbox-trigger", itemClass]
            .filter(Boolean)
            .join(" ");

          const caption = (image.alt || "").split("\n")[0].trim();

          return (
            <a
              href={url(image.src)}
              class={linkClasses}
              aria-label={image.alt ? undefined : "view image"}
              target="_blank"
              rel="noopener noreferrer"
              data-src={url(image.src)}
              data-pswp-width={image.width}
              data-pswp-height={image.height}
              data-cropped="true"
              data-post-url={postUrl ? url(postUrl) : undefined}
            >
              <img
                src={url(image.src)}
                alt={image.alt}
                image-size
                transform-images="avif webp jpg 640 1280 1920"
                sizes={sizes}
                loading={eager ? undefined : "lazy"}
                fetchpriority={eager ? "high" : undefined}
                decoding="async"
                class="media__img"
              />

              {caption && (
                <>
                  <span
                    class="media__alt"
                    aria-hidden="true"
                    data-pagefind-ignore
                  >
                    alt
                  </span>
                  <div class="media__caption" aria-hidden="true">
                    <span class="media__caption-badge" data-pagefind-ignore>
                      alt
                    </span>
                    <p>{caption}</p>
                  </div>
                </>
              )}
            </a>
          );
        })}

        {hidden.map((image) => (
          <a
            href={url(image.src)}
            class="lightbox-trigger hidden"
            data-src={url(image.src)}
            data-pswp-width={image.width}
            data-pswp-height={image.height}
            data-alt={image.alt}
            data-cropped="true"
            data-post-url={postUrl ? url(postUrl) : undefined}
            aria-hidden="true"
            tabindex={-1}
          />
        ))}
      </div>

      {hasMore && postUrl && (
        <a href={url(postUrl)} class="media-more-link">
          <span>
            +{remaining} more {remaining === 1 ? "photo" : "photos"}
          </span>
          <Icon name="arrow-right" size={12} classes="media-more-link__arrow" />
        </a>
      )}
    </>
  );
}
