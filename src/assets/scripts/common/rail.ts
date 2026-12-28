/**
 * Progressive scroll-spy and desktop pointer-scrubbing for `<Rail>`.
 * Without JS, rail anchors still work natively via CSS `scroll-behavior` and `scroll-padding-top`.
 */

export function initRail(rail: HTMLElement) {
  const links = Array.from(
    rail.querySelectorAll<HTMLAnchorElement>("a[data-target]"),
  );
  const sections = new Map<string, HTMLElement>();
  for (const link of links) {
    const id = link.dataset.target;
    if (!id || sections.has(id)) continue;
    const section = document.getElementById(id);
    if (section) sections.set(id, section);
  }
  if (sections.size === 0) return;

  const order = [...sections.keys()];
  const headerEl = document.getElementById("site-header");
  const reducedMotion = globalThis.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isHorizontal = () => getComputedStyle(rail).position === "sticky";

  let currentId: string | null = null;

  function setActive(id: string) {
    if (id === currentId) return;
    currentId = id;
    const section = sections.get(id)!;
    let activeLink: HTMLAnchorElement | null = null;

    for (const link of links) {
      const exact = link.dataset.target === id;
      const grouped =
        !exact &&
        link.classList.contains("rail__link--primary") &&
        link.dataset.year !== undefined &&
        section.dataset.year === link.dataset.year;
      link.classList.toggle("is-active", exact || grouped);
      if (exact) {
        link.setAttribute("aria-current", "location");
        activeLink = link;
      } else {
        link.removeAttribute("aria-current");
      }
    }

    if (activeLink && isHorizontal()) {
      const left =
        activeLink.offsetLeft - (rail.clientWidth - activeLink.offsetWidth) / 2;
      rail.scrollTo({
        left: Math.max(0, left),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }

  function update() {
    const visible = order.filter(
      (id) => sections.get(id)!.offsetParent !== null,
    );
    if (visible.length === 0) return;

    const line =
      (headerEl?.getBoundingClientRect().height ?? 56) +
      (isHorizontal() ? rail.getBoundingClientRect().height : 0) +
      4;

    let activePos = 0;
    for (let i = 0; i < visible.length; i++) {
      if (sections.get(visible[i])!.getBoundingClientRect().top - line <= 0) {
        activePos = i;
      } else break;
    }
    if (
      globalThis.innerHeight + globalThis.scrollY >=
      document.documentElement.scrollHeight - 2
    ) {
      activePos = visible.length - 1;
    }

    setActive(visible[activePos]);
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };
  globalThis.addEventListener("scroll", onScroll, { passive: true });
  globalThis.addEventListener("resize", onScroll);

  function jump(id: string, instant: boolean, updateHash = true) {
    const section = sections.get(id);
    if (!section || section.offsetParent === null) return;
    const doc = document.documentElement;
    if (instant || reducedMotion) {
      const prev = doc.style.scrollBehavior;
      doc.style.scrollBehavior = "auto";
      section.scrollIntoView({ block: "start" });
      doc.style.scrollBehavior = prev;
    } else {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (updateHash) history.replaceState(null, "", `#${id}`);
  }

  let scrubbing = false;
  let scrubMoved = false;
  let scrubTarget: string | null = null;
  let draggedAt = 0;
  let scrubQueued: string | null = null;
  let scrubRaf = 0;

  const targetAt = (x: number, y: number) =>
    document
      .elementFromPoint(x, y)
      ?.closest<HTMLAnchorElement>("a[data-target]")?.dataset.target;

  rail.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || isHorizontal()) return;
    const id = targetAt(e.clientX, e.clientY);
    if (!id || !sections.has(id)) return;
    scrubbing = true;
    scrubMoved = false;
    scrubTarget = id;
  });

  rail.addEventListener("pointermove", (e) => {
    if (!scrubbing) return;
    if ((e.buttons & 1) === 0) {
      stop();
      return;
    }
    const id = targetAt(e.clientX, e.clientY);
    if (!id || !sections.has(id) || id === scrubTarget) return;
    if (!scrubMoved) {
      scrubMoved = true;
      // Defer capture until scrubbing starts: capturing on pointerdown retargets the subsequent click from <a> to <nav>, breaking plain clicks.
      try {
        rail.setPointerCapture(e.pointerId);
      } catch {
        /* pointer capture unsupported */
      }
    }
    scrubTarget = id;
    scrubQueued = id;
    if (!scrubRaf) {
      scrubRaf = requestAnimationFrame(() => {
        scrubRaf = 0;
        const next = scrubQueued;
        scrubQueued = null;
        if (next) jump(next, true, false);
      });
    }
  });

  const stop = () => {
    if (scrubbing && scrubMoved) {
      draggedAt = Date.now();
      if (scrubTarget) history.replaceState(null, "", `#${scrubTarget}`);
    }
    scrubbing = false;
    scrubMoved = false;
    scrubTarget = null;
    if (scrubRaf) cancelAnimationFrame(scrubRaf);
    scrubRaf = 0;
    scrubQueued = null;
  };
  globalThis.addEventListener("pointerup", stop);
  globalThis.addEventListener("pointercancel", stop);

  rail.addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest<HTMLAnchorElement>(
      "a[data-target]",
    )?.dataset.target;
    if (!id || !sections.has(id)) return;
    e.preventDefault();
    if (Date.now() - draggedAt < 300) return;
    jump(id, false);
    sections.get(id)?.focus({ preventScroll: true });
  });

  update();
}
