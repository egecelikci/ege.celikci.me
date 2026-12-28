/**
 * Logic for the album collage generator tool.
 */

import { collageApiUrl } from "../../../../lib/collage-api.ts";
import { mergeArtistAliases } from "../collage/aliases.ts";
import {
  type Album,
  parseCollageOptions,
  type WorkerRequest,
  type WorkerResponse,
} from "../collage/types.ts";

export function initCollageTool(
  defaultUsername: string,
  workerUrl = "/assets/scripts/collage-worker.js",
) {
  let canvas = document.getElementById("collage-canvas") as HTMLCanvasElement;
  const previewWrapper = document.getElementById("preview-wrapper");
  const downloadBtn = document.getElementById(
    "download-btn",
  ) as HTMLButtonElement | null;
  const shareBtn = document.getElementById(
    "share-btn",
  ) as HTMLButtonElement | null;
  const statusText = document.getElementById("status-text");
  const emptyState = document.getElementById("empty-state");
  const usernameInput = document.getElementById("username") as HTMLInputElement;
  const periodSelect = document.getElementById("period") as HTMLSelectElement;
  const gridSizeSelect = document.getElementById(
    "grid-size",
  ) as HTMLSelectElement;
  const footerAuto = document.getElementById("footer-auto") as HTMLInputElement;
  const footerText = document.getElementById("footer-text") as HTMLInputElement;
  const fontFamilyInput = document.getElementById(
    "font-family",
  ) as HTMLInputElement;
  const aliasesInput = document.getElementById(
    "aliases",
  ) as HTMLTextAreaElement;
  const bgModeSelect = document.getElementById("bg-mode") as HTMLSelectElement;
  const textCaseSelect = document.getElementById(
    "text-case",
  ) as HTMLSelectElement;
  const grainCheckbox = document.getElementById("grain") as HTMLInputElement;
  const glassCheckbox = document.getElementById("glass") as HTMLInputElement;
  const darkenBottomCheckbox = document.getElementById(
    "darken-bottom",
  ) as HTMLInputElement;
  const skipMissingCheckbox = document.getElementById(
    "skip-missing",
  ) as HTMLInputElement;
  const showCountsCheckbox = document.getElementById(
    "show-counts",
  ) as HTMLInputElement;
  const showSiteCheckbox = document.getElementById(
    "show-site",
  ) as HTMLInputElement;

  if (!canvas || !usernameInput) return;

  /** Free-text and data-changing fields: wait for a pause so typing does not render on every keystroke. */
  const typingInputs = [usernameInput, footerText, aliasesInput];
  /** A select or a checkbox is one deliberate action, so it renders as soon as the click settles. */
  const toggleInputs = [
    periodSelect,
    gridSizeSelect,
    bgModeSelect,
    textCaseSelect,
    grainCheckbox,
    glassCheckbox,
    darkenBottomCheckbox,
    skipMissingCheckbox,
    showCountsCheckbox,
    showSiteCheckbox,
    footerAuto,
  ];

  /** Long enough to coalesce a double-click, short enough to feel immediate. */
  const TOGGLE_DELAY = 120;
  /** Typing needs a real pause before it is worth rendering. */
  const TYPING_DELAY = 600;
  /** A new font has to come through the proxy, so give the typing time to settle. */
  const FONT_DELAY = 1000;

  let currentWorker: Worker | null = null;
  /** Bumped on every run, so a slow earlier response cannot replace a newer collage. */
  let generation = 0;
  /** Cancels the stats request of a run that has been superseded. */
  let statsRequest: AbortController | null = null;
  let latestBlob: Blob | null = null;
  let latestUser = "";
  let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

  const STORAGE_KEY = "collage-settings-v9";

  let canShareFiles = false;
  try {
    canShareFiles =
      typeof navigator.canShare === "function" &&
      navigator.canShare({
        files: [new File([], "collage.jpg", { type: "image/jpeg" })],
      });
  } catch {
    canShareFiles = false;
  }
  if (!canShareFiles && shareBtn) shareBtn.hidden = true;

  function updateStatus(text: string) {
    if (statusText) {
      if (statusText.innerText === text) return;
      statusText.innerText = text;
    }
    console.log(`[collage] ${text}`);
  }

  function setActionsEnabled(enabled: boolean) {
    if (downloadBtn) downloadBtn.disabled = !enabled;
    if (shareBtn) shareBtn.disabled = !enabled;
  }

  function setPreviewState(
    state: "empty" | "loading" | "ready" | "error",
    message?: string,
  ) {
    previewWrapper?.classList.toggle("is-loading", state === "loading");
    previewWrapper?.classList.toggle("is-ready", state === "ready");
    previewWrapper?.classList.toggle("is-error", state === "error");
    if (emptyState) emptyState.hidden = state !== "empty";
    if (message !== undefined) updateStatus(message);
    setActionsEnabled(state === "ready");
  }

  function setSelectValue(select: HTMLSelectElement, value: unknown) {
    if (typeof value !== "string") return;
    if (Array.from(select.options).some((opt) => opt.value === value)) {
      select.value = value;
    }
  }

  function saveSettings() {
    try {
      const settings = {
        user: usernameInput.value,
        period: periodSelect.value,
        gridSize: gridSizeSelect.value,
        bgMode: bgModeSelect.value,
        textCase: textCaseSelect.value,
        grain: grainCheckbox.checked,
        glass: glassCheckbox.checked,
        darkenBottom: darkenBottomCheckbox.checked,
        skipMissing: skipMissingCheckbox.checked,
        showCounts: showCountsCheckbox.checked,
        showSite: showSiteCheckbox.checked,
        footerAuto: footerAuto.checked,
        footer: footerText.value,
        fontFamily: fontFamilyInput.value,
        aliases: aliasesInput.value,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage may be blocked or full; keep the tool working without persistence.
    }
  }

  function loadSettings() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (!saved) {
      usernameInput.value = defaultUsername;
      return;
    }
    try {
      const settings = JSON.parse(saved);
      if (!settings || typeof settings !== "object") {
        usernameInput.value = defaultUsername;
        return;
      }
      usernameInput.value = settings.user || defaultUsername;
      // Migrate the former Last.fm 6-month key onto ListenBrainz's `half_yearly`.
      const period =
        settings.period === "half_year" ? "half_yearly" : settings.period;
      setSelectValue(periodSelect, period);
      setSelectValue(gridSizeSelect, settings.gridSize);
      setSelectValue(bgModeSelect, settings.bgMode);
      setSelectValue(textCaseSelect, settings.textCase);

      grainCheckbox.checked =
        settings.grain !== undefined ? Boolean(settings.grain) : true;
      glassCheckbox.checked = Boolean(settings.glass);
      darkenBottomCheckbox.checked = Boolean(settings.darkenBottom);
      skipMissingCheckbox.checked =
        settings.skipMissing !== undefined
          ? Boolean(settings.skipMissing)
          : true;
      showCountsCheckbox.checked = Boolean(settings.showCounts);
      showSiteCheckbox.checked =
        settings.showSite !== undefined ? Boolean(settings.showSite) : true;

      footerAuto.checked =
        settings.footerAuto !== undefined ? Boolean(settings.footerAuto) : true;
      footerText.value =
        typeof settings.footer === "string" ? settings.footer : "";
      footerText.disabled = footerAuto.checked;
      fontFamilyInput.value =
        typeof settings.fontFamily === "string" ? settings.fontFamily : "";
      aliasesInput.value =
        typeof settings.aliases === "string" ? settings.aliases : "";
    } catch (e) {
      console.error("Failed to load settings:", e);
      usernameInput.value = defaultUsername;
    }
  }

  /**
   * Albums for the last user/period asked for.
   *
   * Every control on the page triggers a render, so without this a tweak to the grain or the grid
   * re-asked ListenBrainz for the same stats. Alias merging still runs each time, since that can change.
   */
  let statsCache: { key: string; albums: Album[] } | null = null;

  async function generate() {
    const run = ++generation;
    statsRequest?.abort();
    statsRequest = null;
    if (currentWorker) {
      currentWorker.terminate();
      currentWorker = null;
    }

    const user = usernameInput.value.trim();
    if (!user) {
      latestBlob = null;
      latestUser = "";
      setPreviewState("empty");
      return;
    }

    setPreviewState("loading", "fetching stats from service");

    try {
      const statsKey = `${user}|${periodSelect.value}`;
      let albums: Album[];

      if (statsCache?.key === statsKey) {
        albums = statsCache.albums;
        updateStatus(`Using ${albums.length} albums already loaded`);
      } else {
        statsRequest = new AbortController();
        const statsUrl = collageApiUrl("lb", {
          user,
          period: periodSelect.value,
        });
        const res = await fetch(statsUrl, {
          signal: statsRequest.signal,
        });
        const data = await res.json().catch(() => null);
        if (run !== generation) return;
        if (!res.ok || !data || data.error) {
          throw new Error(data?.error ?? `HTTP ${res.status}`);
        }

        const fromProxy = Array.isArray(data.albums) ? data.albums : [];
        albums = fromProxy.map((album: Album) => ({
          ...album,
          count: Number(album.count) || 0,
        }));
        if (!albums.length) throw new Error("No data found");

        statsCache = { key: statsKey, albums };
        updateStatus(`Retrieved ${albums.length} albums from service`);
      }

      albums = mergeArtistAliases(albums, aliasesInput.value);

      const newCanvas = canvas.cloneNode(false) as HTMLCanvasElement;
      canvas.replaceWith(newCanvas);
      canvas = newCanvas;

      const worker = new Worker(workerUrl, {
        type: "module",
      });
      currentWorker = worker;

      const offscreen = canvas.transferControlToOffscreen();

      worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
        if (run !== generation) return;
        const message = e.data;
        if (message.type === "status") {
          updateStatus(message.text);
        } else if (message.type === "done") {
          latestBlob = message.blob;
          latestUser = user;
          setPreviewState("ready", "Complete");
        } else if (message.type === "error") {
          latestBlob = null;
          latestUser = "";
          setPreviewState("error", `Error: ${message.message}`);
        }
      };

      worker.onerror = () => {
        if (run !== generation) return;
        latestBlob = null;
        latestUser = "";
        setPreviewState("error", "Error: failed to render collage");
      };

      const [cols, rows] = gridSizeSelect.value.split("x").map(Number);

      // Validated here so a markup change cannot send NaN into the kernel.
      const options = parseCollageOptions({
        bgMode: bgModeSelect.value,
        textCase: textCaseSelect.value,
        applyGrain: grainCheckbox.checked,
        applyGlass: glassCheckbox.checked,
        darkenBottom: darkenBottomCheckbox.checked,
        skipMissing: skipMissingCheckbox.checked,
        showCounts: showCountsCheckbox.checked,
        showSite: showSiteCheckbox.checked,
        footer: footerAuto.checked ? "" : footerText.value,
        fontFamily: fontFamilyInput.value,
        user,
        period: periodSelect.value,
        cols,
        rows,
      });

      const request: WorkerRequest = {
        type: "generate",
        canvas: offscreen,
        albums,
        options,
      };
      worker.postMessage(request, [offscreen]);
    } catch (err) {
      if (run !== generation) return;
      // An aborted request is the user starting another run, not a failure worth showing.
      if ((err as Error).name === "AbortError") return;
      latestBlob = null;
      latestUser = "";
      setPreviewState("error", `Error: ${(err as Error).message}`);
    }
  }

  /** Persist the settings and schedule a render after `delay`. */
  function scheduleRender(delay: number) {
    saveSettings();
    if (debounceTimeout) clearTimeout(debounceTimeout);
    debounceTimeout = globalThis.setTimeout(generate, delay);
  }

  // Update disabled state before the debounced render listener runs.
  footerAuto.addEventListener("change", () => {
    footerText.disabled = footerAuto.checked;
  });

  for (const input of typingInputs) {
    input.addEventListener("input", () => scheduleRender(TYPING_DELAY));
  }
  for (const input of toggleInputs) {
    input.addEventListener("change", () => scheduleRender(TOGGLE_DELAY));
  }
  // The worker loads the font through the proxy; a page-level Google Fonts link would only trip the CSP.
  fontFamilyInput.addEventListener("input", () => scheduleRender(FONT_DELAY));

  downloadBtn?.addEventListener("click", () => {
    if (!latestBlob) return;
    const slug = latestUser || usernameInput.value.trim() || "listenbrainz";
    const link = document.createElement("a");
    link.download = `collage-${slug}.jpg`;
    link.href = URL.createObjectURL(latestBlob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });

  shareBtn?.addEventListener("click", async () => {
    if (!latestBlob || !navigator.share) return;
    const slug = latestUser || usernameInput.value.trim() || "listenbrainz";
    const file = new File([latestBlob], `collage-${slug}.jpg`, {
      type: "image/jpeg",
    });
    try {
      await navigator.share({
        files: [file],
        title: "My Music Collage",
        text: "Generated on ege.celikci.me",
      });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        console.error("Share failed:", err);
      }
    }
  });

  loadSettings();
  if (usernameInput.value.trim()) generate();
}
