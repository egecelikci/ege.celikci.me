/**
 * Pagefind-powered site search and client-side DOM filter.
 */

/** One anchored heading section inside a Pagefind result. */
export interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
  anchor?: {
    element: string;
    id: string;
    text: string;
    location: number;
  };
  weighted_locations?: Array<{ balanced_score?: number }>;
  locations?: number[];
}

/** One result as Pagefind's `data()` returns it; `excerpt` is HTML with `<mark>` highlights. */
export interface PagefindResult {
  url: string;
  excerpt: string;
  meta: Record<string, string | undefined>;
  sub_results?: PagefindSubResult[];
}

interface PagefindHandle {
  data(): Promise<PagefindResult>;
}

/** The subset of the Pagefind JS API this script uses. */
interface Pagefind {
  options(options: Record<string, unknown>): Promise<void>;
  init(): Promise<void>;
  preload(term: string): Promise<void>;
  debouncedSearch(
    term: string,
    options: Record<string, unknown>,
    debounceMs: number,
  ): Promise<{ results: PagefindHandle[] } | null>;
}

/** Enough to scan on a dedicated page without loading every fragment for a one-letter query. */
const MAX_RESULTS = 20;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Format an ISO `YYYY-MM-DD` date string as `dd MMM yyyy` without timezone drift.
 *
 * @param iso - Date string from `data-pagefind-meta="date:..."`.
 * @returns Formatted date string, or the original value if not ISO `YYYY-MM-DD`.
 */
export function formatSearchDate(iso?: string): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${match[3]} ${month} ${match[1]}` : iso;
}

/**
 * Normalize text for accent- and punctuation-insensitive client-side filtering.
 *
 * @param str - Raw query or haystack text.
 * @returns Lowercased, diacritic-free string without separators.
 */
export function normalizeQuery(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s\-_.]/g, "");
}

/** Escape plain text before interpolation into result markup. */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Pick the highest-scoring anchored section for long pages, or `null` when the match is at page level. */
export function pickSubResult(
  item: PagefindResult,
): { url: string; section: string; excerpt: string } | null {
  if (item.meta.type !== "page" || !item.sub_results?.length) return null;

  let best = item.sub_results[0];
  let bestScore = -1;
  for (const sub of item.sub_results) {
    const score = sub.weighted_locations?.length
      ? sub.weighted_locations.reduce(
          (sum, loc) => sum + (loc.balanced_score ?? 1),
          0,
        )
      : (sub.locations?.length ?? 0);
    if (score > bestScore) {
      best = sub;
      bestScore = score;
    }
  }

  const section = best.title?.trim();
  const pageTitle = item.meta.title?.trim();
  if (
    !best.anchor?.id ||
    !section ||
    section.toLowerCase() === pageTitle?.toLowerCase()
  ) {
    return null;
  }

  return {
    url: best.url || item.url,
    section,
    excerpt: best.excerpt || item.excerpt,
  };
}

/**
 * Render one Pagefind result as a unified two-column ledger row matching `EntryRow`.
 *
 * @param item - Resolved Pagefind result data.
 * @param index - Zero-based index for keyboard navigation.
 * @returns HTML string for the result anchor.
 */
export function renderResultHtml(item: PagefindResult, index: number): string {
  const type = item.meta.type || "page";
  const sub = pickSubResult(item);
  const safeUrl = escapeHtml(sub?.url || item.url);
  const safeIso = item.meta.date ? escapeHtml(item.meta.date) : "";
  const formattedDate = formatSearchDate(item.meta.date);
  const safeType = escapeHtml(type);
  const safeLang = item.meta.lang ? escapeHtml(item.meta.lang) : "";
  const isUntitled = item.meta.untitled === "true";
  const safeTitle = escapeHtml(item.meta.title || "untitled");
  const safeSection = sub ? escapeHtml(sub.section) : "";
  const rawExcerpt = (sub ? sub.excerpt : item.excerpt)?.trim() || "";
  const photos = Number(item.meta.photos || "0");
  const excerpt =
    rawExcerpt || (isUntitled ? (photos > 0 ? "" : safeTitle) : "");

  const gutterParts = formattedDate
    ? [
        `<time class="search__result-date" datetime="${safeIso}">${escapeHtml(formattedDate)}</time>`,
        `<span class="search__result-type">${safeType}</span>`,
      ]
    : [
        `<span class="search__result-date">${safeType}</span>`,
        safeLang ? `<span class="search__result-type">${safeLang}</span>` : "",
      ];

  const tags = (item.meta.tags || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const footParts: string[] = [];
  if (type === "page") {
    footParts.push(
      `<span class="search__result-path">${escapeHtml(item.url)}</span>`,
    );
  }
  if (type === "event" && item.meta.venue) {
    footParts.push(
      `<span class="search__result-meta">${escapeHtml(item.meta.venue)}</span>`,
    );
  }
  for (const tag of tags) {
    footParts.push(`<span>#${escapeHtml(tag)}</span>`);
  }
  if (type === "note" && (photos > 1 || (photos === 1 && !rawExcerpt))) {
    footParts.push(
      `<span class="search__result-meta">${photos} ${photos === 1 ? "photo" : "photos"}</span>`,
    );
  }

  const image = item.meta.image;
  const showThumb = Boolean(
    image && image.startsWith("/") && (type === "note" || type === "event"),
  );
  const rowClass = showThumb
    ? "search__result search__result--media"
    : "search__result";

  return `<a href="${safeUrl}" class="${rowClass}" data-index="${index}" data-result-url="${escapeHtml(item.url)}"><div class="search__result-gutter">${gutterParts.filter(Boolean).join("")}</div><div class="search__result-main">${
    isUntitled
      ? ""
      : `<h2 class="search__result-title">${safeTitle}${
          safeSection
            ? `<span class="search__result-section" aria-hidden="true">›</span><span class="search__result-section-name">${safeSection}</span>`
            : ""
        }</h2>`
  }${excerpt ? `<p class="search__result-excerpt">${excerpt}</p>` : ""}${
    footParts.length
      ? `<div class="search__result-foot">${footParts.join("")}</div>`
      : ""
  }</div>${
    showThumb
      ? `<img src="${escapeHtml(image!)}" width="72" height="72" alt="" class="search__result-thumb" loading="lazy" decoding="async" />`
      : ""
  }</a>`;
}

export function initSearch() {
  const containers = document.querySelectorAll<HTMLElement>("[data-search-id]");
  if (!containers.length) return;

  const pagefindPath = "/pagefind/pagefind.js";
  let pagefind: Pagefind | null = null;

  async function ensurePagefind(cacheTag?: string): Promise<Pagefind | null> {
    if (pagefind) return pagefind;
    try {
      const mod: Pagefind = await import(pagefindPath);
      if (cacheTag) {
        await mod.options({ metaCacheTag: cacheTag });
      }
      await mod.init();
      pagefind = mod;
      return pagefind;
    } catch (e) {
      console.error("Pagefind failed to load:", e);
      return null;
    }
  }

  containers.forEach((root) => {
    const id = root.getAttribute("data-search-id");
    const mode = root.getAttribute("data-search-mode") || "pagefind";
    const isFilter = mode === "filter";
    const cacheTag = root.getAttribute("data-search-cache-tag") || undefined;

    const input = root.querySelector<HTMLInputElement>(
      `#site-search-input-${id}`,
    );
    const resultsContainer = root.querySelector<HTMLElement>(
      `#search-results-${id}`,
    );
    const statusEl = root.querySelector<HTMLElement>(`#search-status-${id}`);
    const noResults = root.querySelector<HTMLElement>(
      `#search-no-results-${id}`,
    );
    const emptyMsg = root.querySelector<HTMLElement>(`#search-empty-msg-${id}`);
    const spinner = root.querySelector<HTMLElement>(`#search-spinner-${id}`);
    const clearBtn = root.querySelector<HTMLElement>(`#search-clear-${id}`);

    if (!input) return;
    if (!isFilter && !resultsContainer) return;
    const searchInput = input;

    const form = input.form;
    const isSearchPage = Boolean(
      !isFilter && form && new URL(form.action).pathname === location.pathname,
    );

    let activeIndex = -1;
    let requestId = 0;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function setState(state: "idle" | "results" | "empty" | "error") {
      root.dataset.searchState = state;
      if (noResults) {
        noResults.setAttribute(
          "aria-hidden",
          state === "empty" ? "false" : "true",
        );
      }
    }

    function scheduleClearResults(idForClear: number) {
      if (!resultsContainer || !resultsContainer.childElementCount) return;
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        clearTimer = null;
        if (
          requestId === idForClear &&
          root.dataset.searchState !== "results"
        ) {
          resultsContainer.innerHTML = "";
        }
      }, 280);
    }

    function reconcileResults(items: PagefindResult[]) {
      if (!resultsContainer) return;
      if (clearTimer) {
        clearTimeout(clearTimer);
        clearTimer = null;
      }

      const existing = new Map<string, HTMLElement>();
      for (const child of Array.from(resultsContainer.children)) {
        const el = child as HTMLElement;
        const key = el.dataset.resultUrl;
        if (key) existing.set(key, el);
      }

      const template = document.createElement("template");
      const fragment = document.createDocumentFragment();
      let enterIndex = 0;

      items.forEach((item, index) => {
        template.innerHTML = renderResultHtml(item, index);
        const fresh = template.content.firstElementChild as HTMLElement | null;
        if (!fresh) return;

        const prev = existing.get(item.url);
        if (prev) {
          prev.className = fresh.className;
          prev.setAttribute("href", fresh.getAttribute("href") || item.url);
          prev.dataset.index = String(index);
          prev.style.removeProperty("--i");
          if (prev.innerHTML !== fresh.innerHTML) {
            prev.innerHTML = fresh.innerHTML;
          }
          fragment.appendChild(prev);
        } else {
          fresh.classList.add("is-entering");
          fresh.style.setProperty("--i", String(Math.min(enterIndex++, 8)));
          fragment.appendChild(fresh);
        }
      });

      resultsContainer.replaceChildren(fragment);
    }

    function syncUrl(term: string) {
      if (!isSearchPage) return;
      const url = new URL(location.href);
      const trimmed = term.trim();
      if (trimmed) url.searchParams.set("q", trimmed);
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    }

    function setStatus(text: string) {
      if (!statusEl) return;
      statusEl.textContent = text;
    }

    function clearSearch() {
      const myId = ++requestId;
      searchInput.value = "";
      activeIndex = -1;

      setState("idle");
      scheduleClearResults(myId);
      setStatus("");
      clearBtn?.classList.remove("is-active");
      spinner?.classList.remove("is-active");

      if (isFilter) {
        document
          .querySelectorAll<HTMLElement>("[data-search-item]")
          .forEach((el) => {
            el.style.display = "";
          });
        document
          .querySelectorAll<HTMLElement>(".game-list .game-group")
          .forEach((el) => {
            el.style.display = "";
          });
      } else {
        syncUrl("");
      }
    }

    async function handleSearch(term: string) {
      const trimmed = term.trim();
      if (!trimmed) {
        clearSearch();
        return;
      }

      if (isFilter) {
        const items =
          document.querySelectorAll<HTMLElement>("[data-search-item]");
        const q = normalizeQuery(trimmed);
        let visibleCount = 0;

        items.forEach((item) => {
          const haystack = normalizeQuery(item.dataset.searchData || "");
          const isMatch = haystack.includes(q);
          item.style.display = isMatch ? "" : "none";
          if (isMatch) visibleCount++;
        });

        document.querySelectorAll(".game-list").forEach((list) => {
          list.querySelectorAll<HTMLElement>(".game-group").forEach((group) => {
            const anyVisible = Array.from(
              group.querySelectorAll<HTMLElement>("[data-search-item]"),
            ).some((row) => row.style.display !== "none");
            group.style.display = anyVisible ? "" : "none";
          });
        });

        setState(visibleCount === 0 ? "empty" : "idle");
        clearBtn?.classList.add("is-active");
        return;
      }

      const myId = ++requestId;
      syncUrl(trimmed);
      clearBtn?.classList.remove("is-active");
      spinner?.classList.add("is-active");

      const pf = await ensurePagefind(cacheTag);
      if (myId !== requestId) return;

      if (!pf) {
        spinner?.classList.remove("is-active");
        clearBtn?.classList.add("is-active");
        setState("error");
        scheduleClearResults(myId);
        setStatus("search failed to load — try reloading");
        return;
      }

      let total: number;
      let items: PagefindResult[];
      try {
        const search = await pf.debouncedSearch(trimmed, {}, 150);
        if (myId !== requestId || search === null) return;

        total = search.results.length;
        items = await Promise.all(
          search.results.slice(0, MAX_RESULTS).map((r) => r.data()),
        );
      } catch (e) {
        console.error("Pagefind search failed:", e);
        if (myId !== requestId) return;
        spinner?.classList.remove("is-active");
        clearBtn?.classList.add("is-active");
        setState("error");
        scheduleClearResults(myId);
        setStatus("search failed — try again");
        return;
      }
      if (myId !== requestId) return;

      spinner?.classList.remove("is-active");
      clearBtn?.classList.add("is-active");
      activeIndex = -1;

      if (total === 0) {
        if (emptyMsg) {
          emptyMsg.textContent = `nothing matched “${trimmed}” — try a different term.`;
        }
        setState("empty");
        scheduleClearResults(myId);
        setStatus("0 results");
        return;
      }

      reconcileResults(items);
      setState("results");
      setStatus(
        total > items.length
          ? `showing ${items.length} of ${total} results`
          : `${total} ${total === 1 ? "result" : "results"}`,
      );
    }

    input.addEventListener("focus", () => {
      if (!isFilter) void ensurePagefind(cacheTag);
    });
    input.addEventListener("input", (e) => {
      void handleSearch((e.target as HTMLInputElement).value);
    });
    clearBtn?.addEventListener("click", () => {
      clearSearch();
      input.focus();
    });

    const handleKeyNav = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearSearch();
        input.blur();
        return;
      }

      if (!resultsContainer || root.dataset.searchState !== "results") return;
      const results =
        resultsContainer.querySelectorAll<HTMLElement>(".search__result");
      if (!results.length) return;

      const scrollBehavior = reducedMotion.matches ? "auto" : "smooth";

      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIndex = Math.min(activeIndex + 1, results.length - 1);
        results[activeIndex]?.focus();
        results[activeIndex]?.scrollIntoView({
          block: "nearest",
          behavior: scrollBehavior,
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = Math.max(activeIndex - 1, -1);
        if (activeIndex >= 0) {
          results[activeIndex]?.focus();
          results[activeIndex]?.scrollIntoView({
            block: "nearest",
            behavior: scrollBehavior,
          });
        } else {
          input.focus();
        }
      }
    };

    input.addEventListener("keydown", handleKeyNav);
    resultsContainer?.addEventListener("keydown", handleKeyNav);

    if (!isFilter) {
      form?.addEventListener("submit", (e) => {
        if (!isSearchPage) return;
        e.preventDefault();
        void handleSearch(input.value);
      });

      const query = new URLSearchParams(location.search).get("q");
      if (query) {
        input.value = query;
        void handleSearch(query);
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    const mainInput = document.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const active = document.activeElement as HTMLElement | null;
    if (
      e.key === "/" &&
      active !== mainInput &&
      !active?.isContentEditable &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(active?.tagName || "")
    ) {
      e.preventDefault();
      mainInput?.focus();
    }
  });
}
