import Callout from "../_components/base/Callout.tsx";
import EmptyState from "../_components/base/EmptyState.tsx";
import Icon from "../_components/base/Icon.tsx";
import SectionHeader from "../_components/ui/SectionHeader.tsx";
import author from "../_data/author.ts";
import build from "../_data/build.ts";

export const title = "collage";
export const description = "generate album collages from ListenBrainz";
export const prose = false;

const TOGGLES = [
  { id: "grain", label: "film grain", checked: true },
  { id: "glass", label: "frosted glass", checked: false },
  { id: "darken-bottom", label: "dim bottom list", checked: false },
  { id: "skip-missing", label: "skip missing covers", checked: true },
  { id: "show-counts", label: "display listen counts", checked: false },
  { id: "show-site", label: "show website name", checked: true },
] as const;

export default function CollagePage() {
  return (
    <div
      class="collage-tool"
      data-collage-tool
      data-default-username={author.username}
      data-worker-url={`/assets/scripts/collage-worker.js?v=${build.id}`}
    >
      <Callout
        variant="info"
        classes="collage-tool__notice"
        content="Last.fm support was removed after [Last.fm began requiring Pro for API keys](https://support.last.fm/t/121030)."
      />

      <div class="collage-tool__layout" data-pagefind-ignore>
        <div class="collage-tool__controls">
          <div class="collage-tool__field">
            <label for="username" class="collage-tool__field-label">
              ListenBrainz username
            </label>
            <input
              type="text"
              id="username"
              class="input-inline"
              value={author.username}
              placeholder="username"
            />
          </div>

          <SectionHeader
            title="options"
            level={2}
            classes="collage-tool__section-header"
          />

          <div class="collage-tool__ledger">
            <label class="collage-tool__row">
              <span class="collage-tool__row-label">time period</span>
              <select id="period" class="input-inline collage-tool__row-select">
                <option value="this_week" selected>
                  this week
                </option>
                <option value="this_month">this month</option>
                <option value="this_year">this year</option>
                <option value="week">last week</option>
                <option value="month">last month</option>
                <option value="quarter">last quarter</option>
                <option value="half_yearly">last half year</option>
                <option value="year">last year</option>
                <option value="all_time">all time</option>
              </select>
            </label>

            <label class="collage-tool__row">
              <span class="collage-tool__row-label">style</span>
              <select
                id="bg-mode"
                class="input-inline collage-tool__row-select"
              >
                <option value="aura" selected>
                  aura
                </option>
                <option value="silver">silver</option>
                <option value="velvet">velvet</option>
                <option value="terminal">terminal</option>
                <option value="thermal">thermal</option>
                <option value="dark">dark</option>
              </select>
            </label>

            <label class="collage-tool__row">
              <span class="collage-tool__row-label">grid</span>
              <select
                id="grid-size"
                class="input-inline collage-tool__row-select"
              >
                <option value="3x3" selected>
                  3×3
                </option>
                <option value="4x4">4×4</option>
                <option value="5x5">5×5</option>
              </select>
            </label>

            <label class="collage-tool__row">
              <span class="collage-tool__row-label">text case</span>
              <select
                id="text-case"
                class="input-inline collage-tool__row-select"
              >
                <option value="none" selected>
                  original
                </option>
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
              </select>
            </label>

            {TOGGLES.map(({ id, label, checked }) => (
              <label class="collage-tool__row">
                <span class="collage-tool__row-label">{label}</span>
                <input
                  type="checkbox"
                  id={id}
                  checked={checked || undefined}
                  class="checkbox-base"
                />
              </label>
            ))}
          </div>

          <details class="collage-tool__details">
            <summary class="collage-tool__summary">
              <span>advanced</span>
              <Icon name="chevron-down" classes="collage-tool__chevron" />
            </summary>

            <div class="collage-tool__advanced">
              <div class="collage-tool__field">
                <label for="font-family" class="collage-tool__field-label">
                  custom font (
                  <a
                    href="https://fonts.google.com/"
                    class="collage-tool__link"
                  >
                    Google Fonts
                  </a>
                  )
                </label>
                <input
                  type="text"
                  id="font-family"
                  placeholder="DM Sans"
                  class="input-inline"
                />
              </div>

              <div class="collage-tool__field">
                <div class="collage-tool__field-row">
                  <label for="footer-text" class="collage-tool__field-label">
                    footer text
                  </label>
                  <label class="collage-tool__auto-toggle">
                    <input
                      type="checkbox"
                      id="footer-auto"
                      checked
                      class="checkbox-base collage-tool__checkbox-sm"
                    />
                    <span>auto</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="footer-text"
                  placeholder="Custom footer text"
                  class="input-inline"
                  disabled
                />
              </div>

              <div class="collage-tool__field">
                <label for="aliases" class="collage-tool__field-label">
                  artist aliases
                </label>
                <textarea
                  id="aliases"
                  placeholder="Ye -> Kanye West"
                  rows={2}
                  class="input-inline"
                  aria-describedby="aliases-hint"
                />
                <p id="aliases-hint" class="collage-tool__hint">
                  one per line (old -&gt; new)
                </p>
              </div>
            </div>
          </details>
        </div>

        <div id="preview-wrapper" class="collage-tool__preview">
          <div class="collage-tool__frame">
            <canvas
              id="collage-canvas"
              width="1080"
              height="1920"
              class="collage-tool__canvas"
              role="img"
              aria-label="Generated album collage preview"
            />
            <div id="canvas-loader" class="collage-tool__loader">
              <Icon
                name="loader-circle"
                size={16}
                classes="animate-spin-smart text-primary collage-tool__spinner"
              />
              <span
                id="status-text"
                class="collage-tool__status"
                role="status"
                aria-live="polite"
              >
                initializing…
              </span>
            </div>
            <div id="empty-state" class="collage-tool__empty">
              <EmptyState
                icon="image"
                title="no collage yet"
                description="enter a ListenBrainz username to generate"
                size="sm"
              />
            </div>
          </div>

          <div class="collage-tool__actions">
            <button
              type="button"
              id="download-btn"
              class="btn-minimal collage-tool__btn"
              aria-label="Download collage as JPG"
              disabled
            >
              <Icon name="download" size={14} />
              <span>download</span>
            </button>
            <button
              type="button"
              id="share-btn"
              class="btn-minimal collage-tool__btn"
              aria-label="Share collage"
              disabled
            >
              <Icon name="share-2" size={14} />
              <span>share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
