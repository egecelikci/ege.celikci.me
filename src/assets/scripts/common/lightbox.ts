import PhotoSwipe from "photoswipe";
import PhotoSwipeLightbox from "photoswipe/lightbox";

interface PswpItem {
  src?: string;
  msrc?: string;
  srcset?: string;
  width?: number;
  height?: number;
  alt?: string;
  type?: string;
  postUrl?: string | null;
  cropped?: boolean;
}

const getTemplate = (id: string): HTMLElement | null => {
  const template = document.getElementById(id) as HTMLTemplateElement | null;
  if (!template) return null;
  return template.content.firstElementChild?.cloneNode(true) as HTMLElement;
};

const downloadMedia = async (src: string) => {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: src.split("/").pop()?.split("?")[0] || "download",
    });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    globalThis.open(src, "_blank");
  }
};

let isLightboxInitialized = false;

export function initLightbox() {
  if (isLightboxInitialized) return;
  isLightboxInitialized = true;

  const prefersReducedMotion = () =>
    globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const lightbox = new PhotoSwipeLightbox({
    gallery: "[data-lightbox-group], .markdown",
    children: "a.lightbox-trigger, img:not(.lightbox-trigger img)",
    pswpModule: PhotoSwipe,
    zoom: false,
    close: false,
    counter: false,
    arrowPrev: false,
    arrowNext: false,
    preload: [1, 2],
    closeOnVerticalDrag: true,
    mouseMovePan: true,
    showHideAnimationType: prefersReducedMotion() ? "none" : "zoom",
    showAnimationDuration: prefersReducedMotion() ? 0 : 200,
    hideAnimationDuration: prefersReducedMotion() ? 0 : 200,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    paddingFn: (viewportSize) =>
      viewportSize.x >= 768
        ? { top: 64, bottom: 64, left: 72, right: 72 }
        : { top: 56, bottom: 56, left: 12, right: 12 },
  });

  lightbox.addFilter("itemData", (itemData) => {
    const el = itemData.element;
    if (!el) return itemData;

    if (el.tagName === "A") {
      const anchor = el as HTMLAnchorElement;
      const img = anchor.querySelector("img");
      itemData.src = anchor.getAttribute("data-src") || anchor.href;
      itemData.msrc = img?.src;
      itemData.srcset = img?.getAttribute("srcset") || undefined;
      itemData.alt = img?.alt || anchor.getAttribute("data-alt") || "";
      itemData.cropped = anchor.getAttribute("data-cropped") === "true";

      const w =
        anchor.getAttribute("data-pswp-width") || img?.getAttribute("width");
      const h =
        anchor.getAttribute("data-pswp-height") || img?.getAttribute("height");

      itemData.width = w ? parseInt(w, 10) : img?.naturalWidth || 0;
      itemData.height = h ? parseInt(h, 10) : img?.naturalHeight || 0;
      itemData.postUrl = anchor.getAttribute("data-post-url");
    } else if (el.tagName === "IMG") {
      const img = el as HTMLImageElement;
      itemData.src = img.src;
      itemData.msrc = img.src;
      itemData.srcset = img.getAttribute("srcset") || undefined;
      itemData.alt = img.alt || "";
      itemData.width =
        parseInt(img.getAttribute("width") || "0", 10) || img.naturalWidth || 0;
      itemData.height =
        parseInt(img.getAttribute("height") || "0", 10) ||
        img.naturalHeight ||
        0;
    }

    return itemData;
  });

  lightbox.addFilter("thumbEl", (thumbnail, itemData) => {
    const el = itemData.element as HTMLElement | undefined;
    // Hidden overflow anchors on /notes/ have no box; returning null lets PhotoSwipe fade out instead of zooming to (0, 0).
    return (el?.offsetParent ? el : thumbnail) as HTMLElement;
  });

  lightbox.addFilter("placeholderSrc", (placeholderSrc, content) => {
    return (content.data as PswpItem).msrc || placeholderSrc;
  });

  lightbox.on("uiRegister", () => {
    const pswp = lightbox.pswp;
    if (!pswp) return;

    let isMenuOpen = false;
    let isSheetOpen = false;
    let closeMoreMenuFn: (() => void) | null = null;
    let closeAltFn: (() => void) | null = null;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const hideChrome = () => {
      if (isMenuOpen || isSheetOpen) return;
      pswp.element?.classList.add("pswp--idle");
    };
    const wakeChrome = () => {
      pswp.element?.classList.remove("pswp--idle");
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(hideChrome, 3000);
    };

    /** Layered Escape in capture phase so overlays close before PhotoSwipe closes the lightbox. */
    const handleGlobalEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isMenuOpen && closeMoreMenuFn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeMoreMenuFn();
      } else if (isSheetOpen && closeAltFn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeAltFn();
      }
    };

    pswp.element?.addEventListener("pointermove", wakeChrome);
    pswp.element?.addEventListener("touchstart", wakeChrome, { passive: true });
    pswp.element?.addEventListener("keydown", wakeChrome);
    pswp.element?.addEventListener("focusin", wakeChrome);
    document.addEventListener("keydown", handleGlobalEscape, { capture: true });

    pswp.on("destroy", () => {
      if (idleTimer) clearTimeout(idleTimer);
      pswp.element?.removeEventListener("pointermove", wakeChrome);
      pswp.element?.removeEventListener("touchstart", wakeChrome);
      pswp.element?.removeEventListener("keydown", wakeChrome);
      pswp.element?.removeEventListener("focusin", wakeChrome);
      document.removeEventListener("keydown", handleGlobalEscape, {
        capture: true,
      });
    });

    pswp.ui?.registerElement({
      name: "custom-controls",
      appendTo: "root",
      onInit: (el) => {
        const controls = getTemplate("pswp-template-controls");
        if (!controls) return;

        const closeBtn = controls.querySelector(".pswp-close-btn");
        const moreBtn =
          controls.querySelector<HTMLButtonElement>(".pswp-more-btn");
        const moreMenu = controls.querySelector<HTMLElement>(".pswp-more-menu");
        const viewPost =
          controls.querySelector<HTMLAnchorElement>(".pswp-view-post");
        const openOrig = controls.querySelector<HTMLAnchorElement>(
          ".pswp-open-original",
        );
        const download = controls.querySelector(".pswp-download");
        const counter = controls.querySelector<HTMLElement>(".pswp-counter");

        const handleOutsideClick = (e: MouseEvent) => {
          if (
            !moreBtn?.contains(e.target as Node) &&
            !moreMenu?.contains(e.target as Node)
          ) {
            closeMoreMenu();
          }
        };

        const closeMoreMenu = (returnFocus = false) => {
          if (!isMenuOpen) return;
          isMenuOpen = false;
          moreMenu?.classList.add(
            "opacity-0",
            "pointer-events-none",
            "scale-95",
          );
          moreBtn?.setAttribute("aria-expanded", "false");
          document.removeEventListener("click", handleOutsideClick);
          if (returnFocus) moreBtn?.focus({ preventScroll: true });
          wakeChrome();
        };

        closeMoreMenuFn = () => closeMoreMenu(true);

        const openMoreMenu = () => {
          isMenuOpen = true;
          wakeChrome();
          moreMenu?.classList.remove(
            "opacity-0",
            "pointer-events-none",
            "scale-95",
          );
          moreBtn?.setAttribute("aria-expanded", "true");
          requestAnimationFrame(() => {
            document.addEventListener("click", handleOutsideClick);
          });
        };

        closeBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          pswp.close();
        });

        moreBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          if (isMenuOpen) closeMoreMenu();
          else openMoreMenu();
        });

        download?.addEventListener("click", () => {
          const data = pswp.currSlide?.data as PswpItem;
          closeMoreMenu();
          if (data?.src) void downloadMedia(data.src);
        });

        pswp.on("destroy", () => {
          document.removeEventListener("click", handleOutsideClick);
        });

        pswp.on("change", () => {
          const data = pswp.currSlide?.data as PswpItem;
          if (!data) return;

          closeMoreMenu();
          wakeChrome();

          if (viewPost) {
            const postPath = data.postUrl
              ? new URL(data.postUrl, location.href).pathname.replace(
                  /\/+$/,
                  "",
                )
              : null;
            const currentPath = location.pathname.replace(/\/+$/, "");
            const redundant = postPath !== null && postPath === currentPath;
            viewPost.classList.toggle("hidden", !data.postUrl || redundant);
            if (data.postUrl) viewPost.href = data.postUrl;
          }
          if (openOrig && data.src) openOrig.href = data.src;

          const total = pswp.getNumItems();
          if (counter) {
            counter.classList.toggle("hidden", total <= 1);
            if (total > 1) {
              counter.textContent = `${pswp.currIndex + 1} / ${total}`;
            }
          }
        });

        el.appendChild(controls);
      },
    });

    pswp.ui?.registerElement({
      name: "custom-alt",
      appendTo: "root",
      onInit: (el) => {
        const altTrigger = getTemplate("pswp-template-alt");
        const sheetWrapper = getTemplate("pswp-template-sheet");
        if (!altTrigger || !sheetWrapper) return;

        const captionPreview = altTrigger.querySelector(
          ".pswp-caption-preview",
        );
        const backdrop = sheetWrapper.querySelector<HTMLElement>(
          ".pswp-sheet-backdrop",
        );
        const sheet = sheetWrapper.querySelector<HTMLElement>(".pswp-sheet");
        const content = sheetWrapper.querySelector(".pswp-sheet-content");
        const closeSheet =
          sheetWrapper.querySelector<HTMLButtonElement>(".pswp-sheet-close");
        if (!backdrop || !sheet) return;

        const openAlt = (e: Event) => {
          e.stopPropagation();
          const data = pswp.currSlide?.data as PswpItem;
          const alt = data?.alt?.trim();
          if (!alt || !content) return;
          content.textContent = alt;
          isSheetOpen = true;
          wakeChrome();
          backdrop.classList.remove("opacity-0", "pointer-events-none");
          sheet.classList.remove(
            "translate-y-full",
            "opacity-0",
            "pointer-events-none",
          );
          sheet.style.translate = "";
          closeSheet?.focus({ preventScroll: true });
        };

        const closeAlt = (returnFocus = false) => {
          if (!isSheetOpen) return;
          isSheetOpen = false;
          backdrop.classList.add("opacity-0", "pointer-events-none");
          sheet.classList.add(
            "translate-y-full",
            "opacity-0",
            "pointer-events-none",
          );
          sheet.style.translate = "";
          if (returnFocus) {
            altTrigger
              .querySelector<HTMLButtonElement>("button")
              ?.focus({ preventScroll: true });
          }
          wakeChrome();
        };

        closeAltFn = () => closeAlt(true);

        altTrigger.addEventListener("click", openAlt);
        backdrop.addEventListener("click", () => closeAlt(true));
        closeSheet?.addEventListener("click", () => closeAlt(true));

        let startY = 0;
        let isDragging = false;

        sheet.addEventListener(
          "touchstart",
          (e) => {
            startY = e.touches[0].clientY;
            isDragging = true;
            sheet.style.transition = "none";
            e.stopPropagation();
          },
          { passive: true },
        );

        sheet.addEventListener(
          "touchmove",
          (e) => {
            if (!isDragging) return;
            const diff = e.touches[0].clientY - startY;

            if (diff > 0 && sheet.scrollTop === 0) {
              sheet.style.translate = `0 ${diff}px`;
              backdrop.style.opacity = String(Math.max(0, 1 - diff / 300));
            } else if (sheet.scrollTop > 0) {
              startY = e.touches[0].clientY;
            }

            e.stopPropagation();
          },
          { passive: true },
        );

        const resetSheetDrag = () => {
          isDragging = false;
          sheet.style.transition = "";
          backdrop.style.opacity = "";
          sheet.style.translate = "";
        };

        sheet.addEventListener("touchend", (e) => {
          if (!isDragging) return;
          const diff = e.changedTouches[0].clientY - startY;
          isDragging = false;
          sheet.style.transition = "";
          backdrop.style.opacity = "";

          if (diff > 100 && sheet.scrollTop === 0) {
            closeAlt(true);
          } else {
            sheet.style.translate = "";
          }
        });

        sheet.addEventListener("touchcancel", () => {
          if (isDragging) resetSheetDrag();
        });

        sheet.addEventListener("wheel", (e) => e.stopPropagation(), {
          passive: true,
        });

        pswp.on("change", () => {
          const data = pswp.currSlide?.data as PswpItem;
          const alt = data?.alt?.trim() || "";
          const hasAlt = alt.length > 0;

          altTrigger.classList.toggle("hidden", !hasAlt);
          sheetWrapper.classList.toggle("hidden", !hasAlt);

          if (captionPreview) captionPreview.textContent = alt;
          closeAlt();
        });

        el.appendChild(altTrigger);
        el.appendChild(sheetWrapper);
      },
    });

    pswp.ui?.registerElement({
      name: "custom-nav",
      appendTo: "root",
      onInit: (el) => {
        const nav = getTemplate("pswp-template-nav");
        if (!nav) return;

        const prev = nav.querySelector<HTMLButtonElement>(".pswp-prev");
        const next = nav.querySelector<HTMLButtonElement>(".pswp-next");

        const updateNav = () => {
          const total = pswp.getNumItems();
          if (prev) {
            prev.hidden = total <= 1;
            prev.disabled = pswp.currIndex === 0;
            prev.setAttribute("aria-disabled", String(pswp.currIndex === 0));
          }
          if (next) {
            next.hidden = total <= 1;
            next.disabled = pswp.currIndex === total - 1;
            next.setAttribute(
              "aria-disabled",
              String(pswp.currIndex === total - 1),
            );
          }
        };

        updateNav();

        prev?.addEventListener("click", (e) => {
          e.stopPropagation();
          pswp.prev();
        });
        next?.addEventListener("click", (e) => {
          e.stopPropagation();
          pswp.next();
        });

        pswp.on("change", updateNav);

        el.appendChild(nav);
      },
    });
  });

  lightbox.on("beforeOpen", () => {
    document.documentElement.style.setProperty(
      "--pswp-sw",
      `${globalThis.innerWidth - document.documentElement.clientWidth}px`,
    );
    document.documentElement.classList.add("pswp-open");
  });

  lightbox.on("closingAnimationStart", () => {
    document.documentElement.classList.add("pswp-closing");
  });

  lightbox.on("destroy", () => {
    document.documentElement.classList.remove("pswp-open", "pswp-closing");
  });

  lightbox.init();
}
