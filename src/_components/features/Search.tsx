import build from "../../_data/build.ts";
import EmptyState from "../base/EmptyState.tsx";
import Icon from "../base/Icon.tsx";

export interface SearchProps {
  compId?: string;
  placeholder?: string;
  mode?: "pagefind" | "filter";
  classes?: string;
}

/**
 * Interactive search in Pagefind (`pagefind`) or client-side DOM `filter` mode.
 * Pagefind mode uses a GET form to `/search/` so Enter works without JavaScript and results are linkable.
 */
export default function Search({
  compId = "main",
  placeholder = "search…",
  mode = "pagefind",
  classes,
}: SearchProps) {
  const isFilter = mode === "filter";

  const fieldBody = (
    <>
      {!isFilter && (
        <button type="submit" class="sr-only">
          Search
        </button>
      )}
      <div class="search__icon" aria-hidden="true">
        <Icon name="search" size={14} />
      </div>
      <input
        type="search"
        id={`site-search-input-${compId}`}
        name={isFilter ? undefined : "q"}
        placeholder={placeholder}
        class="search__input"
        autocomplete="off"
        spellcheck="false"
        aria-label={isFilter ? "Filter" : "Search"}
      />
      <div class="search__actions">
        <div class="search__action-box">
          {!isFilter && (
            <div
              id={`search-spinner-${compId}`}
              class="search__spinner"
              aria-hidden="true"
            >
              <Icon
                name="loader-circle"
                size={14}
                classes="animate-spin-smart text-primary"
              />
            </div>
          )}
          <button
            type="button"
            id={`search-clear-${compId}`}
            class="search__clear"
            aria-label="Clear search"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div
      class={classes ? `search ${classes}` : "search"}
      id={`search-root-${compId}`}
      data-search-id={compId}
      data-search-mode={mode}
      data-search-cache-tag={isFilter ? undefined : build.id}
    >
      {isFilter ? (
        <div class="search__field" role="search">
          {fieldBody}
        </div>
      ) : (
        <form
          class="search__field"
          action="/search/"
          method="get"
          role="search"
        >
          {fieldBody}
        </form>
      )}

      {!isFilter && (
        <>
          <p
            id={`search-status-${compId}`}
            class="search__status"
            role="status"
            aria-live="polite"
            hidden
          />
          <div id={`search-results-${compId}`} class="search__results" />
        </>
      )}

      <div id={`search-no-results-${compId}`} class="search__empty" hidden>
        <EmptyState
          icon="search-x"
          title="no matches found"
          description="try a different search term"
        />
      </div>
    </div>
  );
}
