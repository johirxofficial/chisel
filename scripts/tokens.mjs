#!/usr/bin/env node
/**
 * chisel tokens — one hue pair in, a whole palette out.
 *
 *   node scripts/tokens.mjs --config chisel.tokens.json --out src/styles
 *   node scripts/tokens.mjs --accent 196 --neutral 196 --out src/styles
 *
 * Writes tokens.css, theme.css (Tailwind v4 @theme inline), tokens.json and a
 * contrast report. Exit codes: 0 all pairs pass, 1 a required pair failed,
 * 2 bad arguments or config.
 *
 * Lightness is fitted, not guessed: roles that carry text or UI boundaries are
 * moved along lightness until they clear their minimum on every surface they
 * can sit on, so a valid hue never produces a failing palette.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

import {
  oklchToRgb,
  toHex,
  luminance,
  contrastExact,
  contrastRatio,
  round,
} from "./lib/color.mjs";
import { parseArgs, toNumber, UsageError } from "./lib/cli.mjs";

export { oklchToRgb, toHex, luminance };
/** Contrast for display, truncated to two decimals. */
export const contrast = contrastRatio;

export const DEFAULTS = Object.freeze({
  name: "chisel",
  accent: Object.freeze({ hue: 196, chroma: 0.1 }),
  neutral: Object.freeze({ hue: 196, chroma: 0.012 }),
  font: Object.freeze({ sans: "Inter", mono: "IBM Plex Mono" }),
  radius: Object.freeze({ control: 6, surface: 10 }),
  density: "comfortable",
  tailwind: Object.freeze({ resetPalette: false }),
});

const DENSITIES = ["comfortable", "compact", "dense"];
const KNOWN_KEYS = new Set(["$schema", ...Object.keys(DEFAULTS)]);

/* ---------- config ---------- */

/**
 * Merge a raw config over the defaults and validate it.
 * Returns { config, errors, warnings }; never mutates its input or DEFAULTS.
 */
export function normalizeConfig(raw = {}) {
  const errors = [];
  const warnings = [];
  let source = raw;
  if (source === null || typeof source !== "object" || Array.isArray(source)) {
    errors.push("config must be a JSON object");
    source = {};
  }

  for (const key of Object.keys(source)) {
    if (!KNOWN_KEYS.has(key)) warnings.push(`unknown key "${key}" ignored`);
  }

  const section = (name) => {
    const v = source[name];
    if (v === undefined) return {};
    if (v && typeof v === "object" && !Array.isArray(v)) return v;
    errors.push(`"${name}" must be an object`);
    return {};
  };

  const number = (label, value, fallback, min, max) => {
    if (value === undefined) return fallback;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors.push(`${label} must be a number`);
      return fallback;
    }
    if (value < min || value > max) {
      errors.push(`${label} must be between ${min} and ${max}, got ${value}`);
      return fallback;
    }
    return value;
  };

  const family = (label, value, fallback) => {
    if (value === undefined) return fallback;
    if (typeof value !== "string" || !/^[^"'\\;{}<>\r\n]{1,80}$/.test(value.trim())) {
      errors.push(`${label} must be a plain font family name (no quotes, braces or semicolons)`);
      return fallback;
    }
    return value.trim();
  };

  const accent = section("accent");
  const neutral = section("neutral");
  const font = section("font");
  const radius = section("radius");
  const tailwind = section("tailwind");

  const hueA = number("accent.hue", accent.hue, DEFAULTS.accent.hue, 0, 360);
  const config = {
    name: DEFAULTS.name,
    accent: {
      hue: ((hueA % 360) + 360) % 360,
      chroma: number("accent.chroma", accent.chroma, DEFAULTS.accent.chroma, 0, 0.4),
    },
    neutral: {
      hue: 0,
      chroma: number("neutral.chroma", neutral.chroma, DEFAULTS.neutral.chroma, 0, 0.1),
    },
    font: {
      sans: family("font.sans", font.sans, DEFAULTS.font.sans),
      mono: family("font.mono", font.mono, DEFAULTS.font.mono),
    },
    radius: {
      control: number("radius.control", radius.control, DEFAULTS.radius.control, 0, 64),
      surface: number("radius.surface", radius.surface, DEFAULTS.radius.surface, 0, 64),
    },
    density: DEFAULTS.density,
    tailwind: { resetPalette: DEFAULTS.tailwind.resetPalette },
  };

  // Neutral hue follows the accent unless it is given explicitly.
  const hueN = number("neutral.hue", neutral.hue, hueA, 0, 360);
  config.neutral.hue = ((hueN % 360) + 360) % 360;

  if (source.name !== undefined) {
    if (typeof source.name === "string" && source.name.trim()) config.name = source.name.trim();
    else errors.push("name must be a non-empty string");
  }

  if (source.density !== undefined) {
    if (DENSITIES.includes(source.density)) config.density = source.density;
    else errors.push(`density must be one of ${DENSITIES.join(", ")}, got "${source.density}"`);
  }

  if (tailwind.resetPalette !== undefined) {
    if (typeof tailwind.resetPalette === "boolean") config.tailwind.resetPalette = tailwind.resetPalette;
    else errors.push("tailwind.resetPalette must be true or false");
  }

  return { config, errors, warnings };
}

function requireConfig(raw) {
  const { config, errors } = normalizeConfig(raw);
  if (errors.length) throw new Error(`Invalid config:\n  - ${errors.join("\n  - ")}`);
  return config;
}

/* ---------- palette ---------- */

const NEUTRAL = [
  [50, 0.985],
  [100, 0.965],
  [200, 0.925],
  [300, 0.865],
  [400, 0.78],
  [500, 0.665],
  [600, 0.545],
  [700, 0.44],
  [800, 0.335],
  [900, 0.245],
  [950, 0.175],
];

const ACCENT = [
  [50, 0.96, 0.12],
  [100, 0.91, 0.22],
  [200, 0.84, 0.42],
  [300, 0.75, 0.68],
  [400, 0.65, 0.9],
  [500, 0.57, 1],
  [600, 0.5, 0.97],
  [700, 0.43, 0.88],
  [800, 0.36, 0.72],
  [900, 0.29, 0.5],
];

function buildScale(hue, chroma, steps) {
  const scale = {};
  for (const [name, L, factor] of steps) {
    scale[name] = toHex(L, factor === undefined ? chroma : chroma * factor, hue);
  }
  return scale;
}

const FIT_STEP = 0.0025;

/**
 * Walk lightness from `start` in `dir` (-1 darker, +1 lighter) until `ok(hex)`
 * holds. Returns the first passing colour, or the last one tried when nothing
 * passes, so checkPairs reports the failure instead of this function hiding it.
 */
function fit(build, start, dir, ok) {
  let L = start;
  for (let i = 0; i < 400; i++) {
    const hex = build(L);
    if (ok(hex)) return { L, hex };
    const next = round(L + dir * FIT_STEP, 4);
    if (next < 0 || next > 1) break;
    L = next;
  }
  return { L, hex: build(L) };
}

const MARGIN = 0.01;
const clearsAll = (backgrounds, min) => (hex) =>
  backgrounds.every((bg) => contrastExact(hex, bg) >= min + MARGIN);

function buildScheme(kind, { hueA, cA, hueN, cN }) {
  const light = kind === "light";
  const dir = light ? -1 : 1;

  const surfaces = light
    ? {
        surface: toHex(0.984, cN, hueN),
        raised: toHex(0.998, cN * 0.6, hueN),
        sunken: toHex(0.955, cN * 1.4, hueN),
      }
    : {
        surface: toHex(0.175, cN * 1.8, hueN),
        raised: toHex(0.215, cN * 1.8, hueN),
        sunken: toHex(0.135, cN * 1.8, hueN),
      };
  const all = [surfaces.surface, surfaces.raised, surfaces.sunken];
  const onAll = (min) => clearsAll(all, min);

  const ink = fit((L) => toHex(L, cN * (light ? 2.4 : 0.8), hueN), light ? 0.23 : 0.945, dir, onAll(7)).hex;
  const inkMuted = fit((L) => toHex(L, cN * (light ? 2.1 : 1.2), hueN), light ? 0.455 : 0.735, dir, onAll(4.5)).hex;
  const inkSubtle = fit((L) => toHex(L, cN * (light ? 1.9 : 1.2), hueN), light ? 0.585 : 0.62, dir, onAll(4.5)).hex;
  const borderStrong = fit(
    (L) => toHex(L, cN * (light ? 2.2 : 2.6), hueN),
    light ? 0.635 : 0.54,
    dir,
    onAll(3),
  ).hex;

  const accentInk = light ? toHex(0.99, cN * 0.5, hueN) : toHex(0.17, cA * 0.5, hueA);
  const accentFit = fit(
    (L) => toHex(L, cA * (light ? 1 : 0.72), hueA),
    light ? 0.545 : 0.72,
    dir,
    (hex) =>
      clearsAll([surfaces.surface, surfaces.raised], 4.5)(hex) &&
      contrastExact(accentInk, hex) >= 4.5 + MARGIN,
  );
  const accentHoverL = light ? Math.max(0.2, accentFit.L - 0.07) : Math.min(0.92, accentFit.L + 0.08);
  const accentHover = toHex(accentHoverL, cA * (light ? 1 : 0.68), hueA);

  const focus = fit(
    (L) => toHex(L, cA * (light ? 1.05 : 0.8), hueA),
    light ? accentFit.L : 0.78,
    dir,
    onAll(3),
  ).hex;

  const status = (hue, chroma, start) => fit((L) => toHex(L, chroma, hue), start, dir, onAll(4.5)).hex;

  return {
    "surface": surfaces.surface,
    "surface-raised": surfaces.raised,
    "surface-sunken": surfaces.sunken,
    "border": light ? toHex(0.89, cN * 1.6, hueN) : toHex(0.33, cN * 2.4, hueN),
    "border-strong": borderStrong,
    "ink": ink,
    "ink-muted": inkMuted,
    "ink-subtle": inkSubtle,
    "accent": accentFit.hex,
    "accent-hover": accentHover,
    "accent-ink": accentInk,
    "focus": focus,
    "danger": status(27, light ? 0.16 : 0.13, light ? 0.52 : 0.68),
    "success": status(152, light ? 0.12 : 0.11, light ? 0.47 : 0.72),
    "warning": status(78, light ? 0.13 : 0.12, light ? 0.52 : 0.78),
  };
}

export function buildTokens(rawConfig) {
  const config = requireConfig(rawConfig);
  const params = {
    hueA: config.accent.hue,
    cA: config.accent.chroma,
    hueN: config.neutral.hue,
    cN: config.neutral.chroma,
  };

  return {
    neutralScale: buildScale(params.hueN, params.cN, NEUTRAL),
    accentScale: buildScale(params.hueA, params.cA, ACCENT),
    light: buildScheme("light", params),
    dark: buildScheme("dark", params),
  };
}

/* ---------- contrast report ---------- */

const SURFACES = [
  ["surface", "surface"],
  ["raised", "surface-raised"],
  ["sunken", "surface-sunken"],
];

const onEach = (fg, min, which = SURFACES) =>
  which.map(([label, role]) => [`${fg} on ${label}`, fg, role, min]);

export const CHECKS = [
  ...onEach("ink", 7),
  ...onEach("ink-muted", 4.5),
  ...onEach("ink-subtle", 4.5),
  ["accent-ink on accent", "accent-ink", "accent", 4.5],
  ["accent-ink on accent-hover", "accent-ink", "accent-hover", 4.5],
  ...onEach("accent", 4.5, SURFACES.slice(0, 2)),
  ["accent on sunken", "accent", "surface-sunken", 3],
  ...onEach("focus", 3),
  ...onEach("border-strong", 3),
  ...onEach("danger", 4.5),
  ...onEach("success", 4.5),
  ...onEach("warning", 4.5),
];

export function checkPairs(roles) {
  return CHECKS.map(([label, fg, bg, min]) => {
    const exact = contrastExact(roles[fg], roles[bg]);
    return { label, fg, bg, ratio: contrastRatio(roles[fg], roles[bg]), min, pass: exact >= min };
  });
}

/* ---------- output ---------- */

const DENSITY = {
  comfortable: { control: "44px", compact: "40px", pad: "1rem" },
  compact: { control: "36px", compact: "32px", pad: "0.75rem" },
  dense: { control: "32px", compact: "28px", pad: "0.5rem" },
};

function cssVars(map, indent = "  ") {
  return Object.entries(map)
    .map(([k, v]) => `${indent}--color-${k}: ${v};`)
    .join("\n");
}

function scaleVars(scale, prefix) {
  return Object.entries(scale)
    .map(([k, v]) => `  --color-${prefix}-${k}: ${v};`)
    .join("\n");
}

export function renderCss(tokens, rawConfig) {
  const config = requireConfig(rawConfig);
  const { light, dark, neutralScale, accentScale } = tokens;
  const d = DENSITY[config.density];

  return `/* Generated by chisel tokens. Edit chisel.tokens.json and regenerate. */
:root {
  color-scheme: light dark;

  /* space */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-7: 3rem;
  --space-8: 4rem;
  --space-9: 6rem;
  --space-10: 8rem;
  --space-11: 12rem;
  --space-12: 16rem;

  /* type */
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
  --text-2xl: clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem);
  --text-3xl: clamp(2rem, 1.4rem + 2.6vw, 3.5rem);
  --leading-display: 1.1;
  --leading-heading: 1.25;
  --leading-ui: 1.4;
  --leading-body: 1.55;
  --leading-loose: 1.7;
  --weight-regular: 400;
  --weight-emphasis: 600;
  --tracking-tight: -0.02em;
  --tracking-normal: 0;
  --tracking-wide: 0.02em;

  /* shape */
  --radius-control: ${config.radius.control}px;
  --radius-surface: ${config.radius.surface}px;
  --shadow-1: 0 1px 2px rgb(0 0 0 / 0.06), 0 2px 8px rgb(0 0 0 / 0.04);
  --shadow-2: 0 4px 12px rgb(0 0 0 / 0.07), 0 12px 32px rgb(0 0 0 / 0.10);
  --control-height: ${d.control};
  --control-pad: ${d.pad};

  /* motion */
  --dur-1: 100ms;
  --dur-2: 160ms;
  --dur-3: 240ms;
  --dur-4: 320ms;
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --ease-in-out: cubic-bezier(0.45, 0, 0.2, 1);

  /* type families */
  --font-sans: "${config.font.sans}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "${config.font.mono}", ui-monospace, "SFMono-Regular", "Cascadia Mono", monospace;

  /* scales */
${scaleVars(neutralScale, "neutral")}
${scaleVars(accentScale, "accent")}

  /* light roles */
${cssVars(light)}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${cssVars(dark, "    ")}
  }
}

[data-theme="dark"] {
  color-scheme: dark;
${cssVars(dark)}
}

[data-theme="light"] {
  color-scheme: light;
${cssVars(light)}
}
`;
}

const SPACE_STEPS = Array.from({ length: 12 }, (_, i) => i + 1);
const TEXT_SIZES = [
  ["xs", "ui"],
  ["sm", "ui"],
  ["base", "body"],
  ["lg", "body"],
  ["xl", "heading"],
  ["2xl", "heading"],
  ["3xl", "display"],
];

export function renderTailwind(tokens, rawConfig = {}) {
  const config = requireConfig(rawConfig);
  const lines = [];
  if (config.tailwind.resetPalette) {
    lines.push("  /* Removes the stock palette: only the roles below exist as colour utilities. */");
    lines.push("  --color-*: initial;");
  }
  for (const role of Object.keys(tokens.light)) lines.push(`  --color-${role}: var(--color-${role});`);
  lines.push("  --radius-control: var(--radius-control);");
  lines.push("  --radius-surface: var(--radius-surface);");
  lines.push("  --font-sans: var(--font-sans);");
  lines.push("  --font-mono: var(--font-mono);");
  for (const n of SPACE_STEPS) lines.push(`  --spacing-${n}: var(--space-${n});`);
  for (const [size, leading] of TEXT_SIZES) {
    lines.push(`  --text-${size}: var(--text-${size});`);
    lines.push(`  --text-${size}--line-height: var(--leading-${leading});`);
  }
  for (const name of ["display", "heading", "ui", "body", "loose"]) {
    lines.push(`  --leading-${name}: var(--leading-${name});`);
  }
  lines.push("  --font-weight-regular: var(--weight-regular);");
  lines.push("  --font-weight-emphasis: var(--weight-emphasis);");
  for (const name of ["tight", "normal", "wide"]) lines.push(`  --tracking-${name}: var(--tracking-${name});`);
  for (let n = 1; n <= 4; n++) lines.push(`  --transition-duration-${n}: var(--dur-${n});`);
  lines.push("  --ease-out: var(--ease-out);");
  lines.push("  --ease-in-out: var(--ease-in-out);");
  lines.push("  --shadow-1: var(--shadow-1);");
  lines.push("  --shadow-2: var(--shadow-2);");

  return `/* Tailwind v4 theme. Import after tokens.css, and keep tokens.css unlayered
   or in a later layer. "inline" makes utilities read the runtime variables, so
   dark mode and [data-theme] switches work without a rebuild. */
@theme inline {
${lines.join("\n")}
}
`;
}

/* ---------- cli ---------- */

const HELP = `chisel tokens

  --config <file>   JSON config (see references/tokens.md)
  --out <dir>       output directory, default src/styles
  --accent <hue>    accent hue in degrees, overrides the config
  --neutral <hue>   neutral hue in degrees, overrides the config
  --name <name>     project name shown in the report
  --help            this text

Writes tokens.css, theme.css, tokens.json and prints a contrast report.
Exit 0: all pairs pass. Exit 1: a pair failed. Exit 2: bad arguments or config.`;

async function main() {
  const args = parseArgs(process.argv.slice(2), {
    flags: ["help"],
    values: ["config", "out", "accent", "neutral", "name"],
    aliases: { h: "help" },
  });

  if (args.help) {
    console.log(HELP);
    return;
  }

  let raw = {};
  if (args.config) {
    const file = resolve(args.config);
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch {
      throw new UsageError(`Cannot read config: ${file}`);
    }
    try {
      raw = JSON.parse(text);
    } catch (err) {
      throw new UsageError(`Config is not valid JSON: ${file} (${err.message})`);
    }
  }

  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    raw = { ...raw, accent: { ...(raw.accent ?? {}) }, neutral: { ...(raw.neutral ?? {}) } };
    if (args.accent !== undefined) raw.accent.hue = toNumber("accent", args.accent);
    if (args.neutral !== undefined) raw.neutral.hue = toNumber("neutral", args.neutral);
    if (args.name !== undefined) raw.name = args.name;
  }

  const { config, errors, warnings } = normalizeConfig(raw);
  for (const w of warnings) console.error(`warning: ${w}`);
  if (errors.length) throw new UsageError(`Invalid config:\n  - ${errors.join("\n  - ")}`);

  const tokens = buildTokens(config);
  const lightChecks = checkPairs(tokens.light);
  const darkChecks = checkPairs(tokens.dark);

  const outDir = resolve(args.out ?? "src/styles");
  await mkdir(outDir, { recursive: true });

  await writeFile(join(outDir, "tokens.css"), renderCss(tokens, config));
  await writeFile(join(outDir, "theme.css"), renderTailwind(tokens, config));
  await writeFile(
    join(outDir, "tokens.json"),
    JSON.stringify(
      {
        schema: 2,
        name: config.name,
        config,
        light: tokens.light,
        dark: tokens.dark,
        scales: { neutral: tokens.neutralScale, accent: tokens.accentScale },
        contrast: { light: lightChecks, dark: darkChecks },
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    ) + "\n",
  );

  console.log(`\n${config.name} — wrote ${outDir}`);
  console.log(`  accent ${tokens.light.accent}  surface ${tokens.light.surface}  ink ${tokens.light.ink}\n`);

  const print = (title, checks) => {
    console.log(title);
    for (const c of checks) {
      console.log(`  ${c.pass ? "pass" : "FAIL"}  ${String(c.ratio).padEnd(5)} (min ${c.min})  ${c.label}`);
    }
    console.log("");
  };
  print("light", lightChecks);
  print("dark", darkChecks);

  const failed = [...lightChecks, ...darkChecks].filter((c) => !c.pass);
  if (failed.length) {
    console.error(`${failed.length} contrast pair(s) below minimum. Adjust the config.`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof UsageError ? err.message : err);
    process.exit(err instanceof UsageError ? 2 : 1);
  });
}

/* Builders and renderers are exported above; this file is also a CLI. */
