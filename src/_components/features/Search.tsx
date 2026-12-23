import build from "../../_data/build.ts";
import EmptyState from "../base/EmptyState.tsx";
import Icon from "../base/Icon.tsx";

export interface SearchProps {
  compId?: string;
  placeholder?: string;
  mode?: "pagefind" | "search" | "filter";
  filters?: Record<string, string | string[]>;
  classes?: string;
}

/**
 * Interactive search in Pagefind (`search`/`pagefind`) or client-side DOM `filter` mode.
 * Search mode uses a GET form to `/search/` so Enter works without JavaScript and results are linkable.
 */
export default function Search({
  compId = "main",
  placeholder = "search…",
  mode = "pagefind",
  filters,
  classes,
}: SearchProps) {
  const isFilter = mode === "filter";

  const fieldBody = (
    <>
      <input
        type="text"
        class="search__trap"
        aria-hidden="true"
        tabindex={-1}
      />
      {!isFilter && (
        <button type="submit" class="sr-only">
          Search
        </button>
      )}
      <div class="search__icon" aria-hidden="true">
        <Icon name="search" classes="w-3.5 h-3.5" />
      </div>
      <input
        type="search"
        id={`site-search-input-${compId}`}
        name={isFilter ? undefined : "q"}
        placeholder={placeholder}
        class="search__input"
        autocomplete="off"
        spellcheck="false"
        aria-label="Search"
      />
      <div class="search__actions">
        <div class="search__action-box">
          <div id={`search-spinner-${compId}`} class="search__spinner">
            <Icon
              name="loader-circle"
              classes="w-3.5 h-3.5 animate-spin-smart text-primary"
            />
          </div>
          <button
            type="button"
            id={`search-clear-${compId}`}
            class="search__clear"
            aria-label="Clear search"
          >
            <Icon name="x" classes="w-3.5 h-3.5" />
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
      data-search-filters={filters ? JSON.stringify(filters) : ""}
      data-search-cache-tag={build.id}
    >
      {isFilter ? (
        <div class="search__field">{fieldBody}</div>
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

      <div id={`search-results-${compId}`} class="search__results" />

      <div id={`search-no-results-${compId}`} class="search__empty" hidden>
        <EmptyState
          icon="search-x"
          title="no matches found"
          description="try adjusting your search terms or filters"
        />
      </div>
    </div>
  );
}
