/**
 * Shared colour maths for the chisel scripts: OKLCH -> sRGB, WCAG contrast.
 * One implementation, so tokens.mjs and contrast.mjs can never disagree.
 */

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const round = (v, p = 4) => Number(v.toFixed(p));

/** OKLCH to sRGB. Channels are clamped; `outOfGamut` says whether clamping changed them. */
export function oklchToRgb(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  const outOfGamut = linear.some((v) => v < -0.001 || v > 1.001);

  const rgb = linear.map((v) => {
    const c = clamp(v);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  });

  return { rgb: rgb.map((v) => clamp(v)), outOfGamut };
}

/**
 * Largest chroma <= C that fits inside sRGB at this lightness and hue.
 * Reducing chroma keeps the hue; clamping channels would shift it.
 */
export function gamutMapChroma(L, C, hue) {
  if (!oklchToRgb(L, C, hue).outOfGamut) return C;
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (oklchToRgb(L, mid, hue).outOfGamut) hi = mid;
    else lo = mid;
  }
  return lo;
}

export function toHex(L, C, hue) {
  const { rgb } = oklchToRgb(L, gamutMapChroma(L, C, hue), hue);
  return (
    "#" +
    rgb
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

/** Accepts #rgb, #rrggbb, rgb and rrggbb. Alpha is rejected: contrast needs a flat colour. */
export function hexToRgb(hex) {
  let h = String(hex).trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) {
    throw new Error(`Not a hex colour: ${hex} (use #rgb or #rrggbb, no alpha)`);
  }
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, hex: `#${h.toLowerCase()}` };
}

export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** Exact WCAG ratio, unrounded. Compare this against a minimum. */
export function contrastExact(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Ratio for display, truncated to two decimals, never rounded up.
 * 4.496 shows as 4.49 and fails 4.5; rounding would have shown 4.5 and passed it.
 */
export function contrastRatio(a, b) {
  return Math.floor(contrastExact(a, b) * 100 + 1e-9) / 100;
}
