/** Small, pure helpers. Everything in the video is a function of time, so any moment can be drawn on its own. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, p) => a + (b - a) * p;
export const ease = {
  linear: (p) => p,
  in: (p) => p * p * p,
  out: (p) => 1 - (1 - p) ** 3,
  outQuint: (p) => 1 - (1 - p) ** 5,
  inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  /** Runs a little past the end and settles. */
  back: (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2,
};
/** 0 before `a`, 1 after `b`, eased between. */
export const seg = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a || 1e-6)));
/** Comes in at `a`, leaves by `b`. */
export const during = (t, a, b, fade = 0.35) => Math.min(seg(t, a, a + fade, ease.out), 1 - seg(t, b - fade, b, ease.in));
/** A camera or object path: [[time, value or {…}, seconds to get there, ease], …]. */
export function path(t, keys) {
  let v = keys[0][1];
  for (const [at, to, len = 0.9, e = ease.inOut] of keys.slice(1)) {
    if (t <= at) break;
    const p = seg(t, at, at + len, e);
    const from = v;
    v = typeof to === 'number' ? mix(from, to, p) : Object.fromEntries(Object.keys(from).map((k) => [k, mix(from[k], to[k] ?? from[k], p)]));
  }
  return v;
}
