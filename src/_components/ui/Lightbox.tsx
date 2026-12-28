import Icon from "../base/Icon.tsx";

/** PhotoSwipe UI blueprints cloned by the client lightbox script. */
export default function Lightbox() {
  return (
    <>
      <template id="pswp-template-controls">
        <div class="carousel-top-controls">
          <div>
            <button
              type="button"
              class="btn-icon pswp-close-btn"
              aria-label="Close media viewer"
            >
              <Icon name="x" size={18} />
            </button>
          </div>

          <div class="carousel-indicator">
            <span
              class="carousel-counter pswp-counter hidden"
              aria-live="polite"
              aria-atomic="true"
            />
          </div>

          <div>
            <div class="pswp-more-wrap">
              <button
                type="button"
                class="btn-icon pswp-more-btn"
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded="false"
              >
                <Icon name="more-horizontal" size={18} />
              </button>

              <div
                class="menu menu--divided opacity-0 pointer-events-none scale-95 pswp-more-menu"
                role="menu"
              >
                <a
                  href="#"
                  class="menu__item pswp-view-post hidden"
                  role="menuitem"
                >
                  <Icon name="message-square" size={14} />
                  <span>view post</span>
                </a>
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="menu__item pswp-open-original"
                  role="menuitem"
                >
                  <Icon name="external-link" size={14} />
                  <span>open original</span>
                </a>
                <button
                  type="button"
                  class="menu__item pswp-download"
                  role="menuitem"
                >
                  <Icon name="download" size={14} />
                  <span>download</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template id="pswp-template-alt">
        <div class="media-alt hidden pswp-alt-trigger">
          <button type="button" aria-label="Read media description">
            <span class="media-alt__badge">alt</span>
            <span class="pswp-caption-preview" />
          </button>
        </div>
      </template>

      <template id="pswp-template-sheet">
        <div>
          <div
            class="pswp-sheet-backdrop opacity-0 pointer-events-none"
            aria-hidden="true"
          />
          <div
            class="pswp-sheet translate-y-full opacity-0 pointer-events-none"
            role="dialog"
            aria-labelledby="pswp-sheet-title"
            aria-modal="true"
          >
            <div class="pswp-sheet-header">
              <h2 id="pswp-sheet-title" class="pswp-sheet-title">
                description
              </h2>
              <button
                type="button"
                class="btn-icon pswp-sheet-close"
                aria-label="Close description"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <div class="pswp-sheet-content" />
          </div>
        </div>
      </template>

      <template id="pswp-template-nav">
        <div class="pswp-nav">
          <button
            type="button"
            class="btn-icon pswp-prev"
            aria-label="Previous image"
          >
            <Icon name="chevron-left" size={20} />
          </button>
          <button
            type="button"
            class="btn-icon pswp-next"
            aria-label="Next image"
          >
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
      </template>
    </>
  );
}
