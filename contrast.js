/* Pure colour + WCAG contrast helpers. Works in the browser (window.Contrast) and Node (module.exports). */
(function (root) {
  'use strict';

  /** Parse "#abc", "#aabbcc", "abc" or "aabbcc" into {r,g,b}. Returns null if invalid. */
  function parseHex(input) {
    if (typeof input !== 'string') return null;
    let hex = input.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(hex)) {
      hex = hex.split('').map((c) => c + c).join('');
    }
    if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }

  /** {r,g,b} -> "#rrggbb" */
  function toHex({ r, g, b }) {
    const h = (n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  /** WCAG 2.x relative luminance of an sRGB colour. */
  function luminance({ r, g, b }) {
    const lin = (c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  /** Contrast ratio between two colours, from 1 to 21. */
  function ratio(a, b) {
    const la = luminance(a);
    const lb = luminance(b);
    const hi = Math.max(la, lb);
    const lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  /** Pass/fail for each WCAG 2.x level. */
  function grade(r) {
    return {
      aaNormal: r >= 4.5,
      aaLarge: r >= 3,
      aaaNormal: r >= 7,
      aaaLarge: r >= 4.5,
      uiComponents: r >= 3,
    };
  }

  /** Mix colour toward a target (0 = unchanged, 1 = target). */
  function mix(c, target, t) {
    return {
      r: c.r + (target.r - c.r) * t,
      g: c.g + (target.g - c.g) * t,
      b: c.b + (target.b - c.b) * t,
    };
  }

  /**
   * Find the smallest change to `fg` (toward black or white) that reaches `target`
   * contrast against `bg`. Returns {r,g,b} rounded, or null if neither direction works.
   */
  function suggest(fg, bg, target) {
    if (ratio(fg, bg) >= target) return round(fg);
    const options = [];
    for (const end of [{ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }]) {
      if (ratio(end, bg) < target) continue;
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (ratio(round(mix(fg, end, mid)), bg) >= target) hi = mid;
        else lo = mid;
      }
      let c = round(mix(fg, end, hi));
      // Rounding can land a hair under the target; nudge one more step if needed.
      let step = hi;
      while (ratio(c, bg) < target && step < 1) {
        step = Math.min(1, step + 0.005);
        c = round(mix(fg, end, step));
      }
      options.push({ c, t: step });
    }
    if (!options.length) return null;
    options.sort((a, b) => a.t - b.t);
    return options[0].c;
  }

  function round({ r, g, b }) {
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
  }

  const api = { parseHex, toHex, luminance, ratio, grade, suggest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Contrast = api;
})(typeof window !== 'undefined' ? window : globalThis);
