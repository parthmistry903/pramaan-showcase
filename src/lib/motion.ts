// Motion helpers shared by every section. One rule: when the visitor asks for reduced motion, show the final state.

/** True when the OS asks for less motion, or when testing with document.documentElement.dataset.motion = "reduce" */
export const reducedMotion = (): boolean =>
  document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run `fn` once, the first time `el` is at least `threshold` visible. Returns a cleanup function. */
export function onceInView(el: Element, fn: () => void, threshold = 0.3): () => void {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { threshold },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Count a number up from `from` to `to` in `ms`, writing format(value) into el. Instant under reduced motion. */
export function countUp(el: HTMLElement, to: number, format: (n: number) => string, ms = 900, from = 0): void {
  if (reducedMotion()) {
    el.textContent = format(to);
    return;
  }
  const start = performance.now();
  const ease = (t: number) => 1 - (1 - t) ** 4; // ease-out quart
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    el.textContent = format(from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Add .is-in to every [data-reveal] element the first time it scrolls into view (base.css animates it). */
export function initReveal(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
  if (reducedMotion()) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
  );
  items.forEach((el) => io.observe(el));
}
