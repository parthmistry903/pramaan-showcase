// Motion kit for the dossier player and the results. One rule: the static markup IS the final state. Every animation
// runs *into* it (fill: "backwards"), so cancelling one at any moment (a step change, a replay) can never leave a stuck
// half-state. settle(root) cancels everything running inside root: animations, count-ups and pending timers.
import { reducedMotion } from "./motion";

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";
let spring = "";
/** The token's damped spring (a CSS linear() curve), read once */
export const easeSpring = (): string =>
  (spring ||= getComputedStyle(document.documentElement).getPropertyValue("--ease-spring").trim() || EASE_OUT);

/** Animate el from `from` into its own resting style. No-op under reduced motion. */
export function enter(el: Element, from: Keyframe, opts: KeyframeAnimationOptions = {}): Animation | undefined {
  if (reducedMotion()) return;
  return el.animate([{ ...from, offset: 0 }], { duration: 450, easing: EASE_OUT, fill: "backwards", ...opts });
}

/** enter() for a list, `gap` ms apart, starting at `delay` */
export function stagger(els: Iterable<Element>, from: Keyframe, gap: number, opts: KeyframeAnimationOptions = {}): void {
  let i = 0;
  const delay = Number(opts.delay ?? 0);
  for (const el of els) enter(el, from, { ...opts, delay: delay + gap * i++ });
}

const tweens = new Map<HTMLElement, () => void>();
const timers = new Map<Element, Set<number>>();

/** Count el's text from `from` to `to` (ease-out quart). A new tween on the same element replaces the old one. */
export function tween(el: HTMLElement, to: number, fmt: (n: number) => string, ms = 900, from = 0, delay = 0): void {
  tweens.get(el)?.();
  if (reducedMotion() || ms <= 0) {
    el.textContent = fmt(to);
    return;
  }
  let raf = 0;
  const t0 = performance.now() + delay;
  const done = () => {
    cancelAnimationFrame(raf);
    el.textContent = fmt(to);
    tweens.delete(el);
  };
  tweens.set(el, done);
  const tick = (now: number) => {
    const t = Math.max(0, Math.min(1, (now - t0) / ms));
    el.textContent = fmt(from + (to - from) * (1 - (1 - t) ** 4));
    if (t < 1) raf = requestAnimationFrame(tick);
    else done();
  };
  el.textContent = fmt(from);
  raf = requestAnimationFrame(tick);
}

/** setTimeout that settle(root) clears */
export function later(root: Element, fn: () => void, ms: number): void {
  const set = timers.get(root) ?? new Set<number>();
  timers.set(root, set);
  const id = window.setTimeout(() => {
    set.delete(id);
    fn();
  }, ms);
  set.add(id);
}

/** Finish everything running inside root: final state at once */
export function settle(root: Element): void {
  timers.get(root)?.forEach((id) => clearTimeout(id));
  timers.get(root)?.clear();
  for (const [el, done] of tweens) if (root.contains(el)) done();
  for (const a of root.getAnimations({ subtree: true })) if (!(a instanceof CSSTransition)) a.cancel();
}

/** Run `play` each time the dossier step holding `root` opens; settle it when the step closes */
export function onStep(root: HTMLElement, play: () => void, leave?: () => void): void {
  const panel = root.closest('[role="tabpanel"]');
  if (!panel) return;
  panel.addEventListener("walk:enter", () => {
    settle(root);
    play();
  });
  panel.addEventListener("walk:leave", () => {
    settle(root);
    leave?.();
  });
}

/** A seeded PRNG (mulberry32): the same numbers on every load */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A crisp canvas: size it to its CSS box times devicePixelRatio; returns the context and CSS size */
export function fitCanvas(c: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
