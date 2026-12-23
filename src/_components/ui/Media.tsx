import type { PostImage } from "../../../plugins/preprocessors/media.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";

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

  const gridClass = isAuto
    ? "media-grid--auto"
    : isFlow
      ? "media-grid--flow"
      : `media-grid--eq${count}`;

  return (
    <div
      class={
        card ? `media-grid ${gridClass} ledger-card` : `media-grid ${gridClass}`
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

        const isMore = hasMore && i === count - 1;
        const isMoreLink = isMore && Boolean(postUrl);
        const tileHref = postUrl || image.src;
        const linkClasses = [
          "media",
          !isMoreLink && "lightbox-trigger",
          isAuto && "media--auto",
          isMore && "media--more",
          itemClass,
        ]
          .filter(Boolean)
          .join(" ");

        const caption = (image.alt || "").split("\n")[0].trim();

        return (
          <a
            href={url(tileHref)}
            class={linkClasses}
            aria-label={
              isMore
                ? `View ${remaining} more ${remaining === 1 ? "photo" : "photos"}`
                : image.alt || "view image"
            }
            target={isMore ? undefined : "_blank"}
            rel={isMore ? undefined : "noopener noreferrer"}
            data-src={isMore ? undefined : url(image.src)}
            data-pswp-width={isMore ? undefined : image.width}
            data-pswp-height={isMore ? undefined : image.height}
            data-cropped={isMore ? undefined : "true"}
            data-post-url={!isMore && postUrl ? url(postUrl) : undefined}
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

            {!isMore && caption && (
              <>
                <div class="media-caption">
                  <p>{caption}</p>
                </div>
                <div class="alt-badge" data-pagefind-ignore>
                  ALT
                </div>
              </>
            )}

            {isMore && (
              <div class="media-more" aria-hidden="true">
                <span class="media-more__count">+{remaining}</span>
              </div>
            )}
          </a>
        );
      })}
    </div>
  );
}
