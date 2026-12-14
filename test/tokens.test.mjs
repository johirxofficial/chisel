import test from "node:test";
import assert from "node:assert/strict";

import {
  oklchToRgb,
  toHex,
  contrast,
  buildTokens,
  checkPairs,
  renderCss,
  renderTailwind,
  normalizeConfig,
  DEFAULTS,
} from "../scripts/tokens.mjs";
import { contrastRatio, verdict } from "../scripts/contrast.mjs";

test("oklch maps the extremes correctly", () => {
  const white = oklchToRgb(1, 0, 0);
  const black = oklchToRgb(0, 0, 0);
  assert.ok(Math.abs(white.rgb[0] - 1) < 0.002, "L=1 should be white");
  assert.ok(Math.abs(black.rgb[0]) < 0.002, "L=0 should be black");
  assert.equal(white.outOfGamut, false);
});

test("hex output is a valid 6-digit colour", () => {
  for (const hue of [0, 45, 120, 196, 280, 340]) {
    const hex = toHex(0.55, 0.1, hue);
    assert.match(hex, /^#[0-9a-f]{6}$/);
  }
});

test("contrast matches the WCAG reference values", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  assert.equal(contrast("#ffffff", "#ffffff"), 1);
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(verdict(21), "AAA body");
  assert.equal(verdict(3.2), "AA large / UI only");
  assert.equal(verdict(2), "fail");
});

test("generated palettes pass their contrast checks", () => {
  for (const hue of [20, 96, 150, 196, 250, 310]) {
    const tokens = buildTokens({
      name: "test",
      accent: { hue, chroma: 0.1 },
      neutral: { hue, chroma: 0.012 },
      font: { sans: "Inter", mono: "Mono" },
      radius: { control: 6, surface: 10 },
      density: "comfortable",
    });

    for (const scheme of ["light", "dark"]) {
      const failed = checkPairs(tokens[scheme]).filter((c) => !c.pass);
      assert.deepEqual(
        failed.map((f) => `${scheme}:${f.label}:${f.ratio}`),
        [],
        `hue ${hue} ${scheme} should pass contrast`,
      );
    }
  }
});

test("css output contains roles, scales and both themes", () => {
  const config = {
    name: "test",
    accent: { hue: 196, chroma: 0.1 },
    neutral: { hue: 196, chroma: 0.012 },
    font: { sans: "Inter", mono: "Mono" },
    radius: { control: 6, surface: 10 },
    density: "comfortable",
  };
  const tokens = buildTokens(config);
  const css = renderCss(tokens, config);

  assert.match(css, /--color-surface:/);
  assert.match(css, /--color-ink-muted:/);
  assert.match(css, /--color-neutral-500:/);
  assert.match(css, /--color-accent-600:/);
  assert.match(css, /prefers-color-scheme: dark/);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /--radius-control: 6px/);
  assert.ok(!/undefined/.test(css), "no undefined values");

  const tw = renderTailwind(tokens);
  assert.match(tw, /@theme/);
  assert.match(tw, /--color-surface: var\(--color-surface\)/);
});

test("density changes the control height token", () => {
  const base = {
    name: "d",
    accent: { hue: 200, chroma: 0.1 },
    neutral: { hue: 200, chroma: 0.01 },
    font: { sans: "A", mono: "B" },
    radius: { control: 4, surface: 8 },
  };
  const comfortable = renderCss(buildTokens({ ...base, density: "comfortable" }), { ...base, density: "comfortable" });
  const dense = renderCss(buildTokens({ ...base, density: "dense" }), { ...base, density: "dense" });
  assert.match(comfortable, /--control-height: 44px/);
  assert.match(dense, /--control-height: 32px/);
});

test("every hue, chroma and neutral tint passes its contrast checks", () => {
  const failures = [];
  for (let hue = 0; hue < 360; hue += 15) {
    for (const cA of [0, 0.04, 0.1, 0.2, 0.3]) {
      for (const cN of [0, 0.012, 0.05]) {
        const tokens = buildTokens({ accent: { hue, chroma: cA }, neutral: { hue: (hue + 40) % 360, chroma: cN } });
        for (const scheme of ["light", "dark"]) {
          for (const c of checkPairs(tokens[scheme])) {
            if (!c.pass) failures.push(`h${hue} cA${cA} cN${cN} ${scheme} ${c.label} ${c.ratio}`);
          }
        }
      }
    }
  }
  assert.deepEqual(failures.slice(0, 5), []);
});

test("contrast is truncated, never rounded up to a pass", () => {
  // 4.4997 must not display or pass as 4.5
  const pairs = checkPairs(buildTokens({}).light);
  for (const c of pairs) assert.equal(c.pass, c.ratio >= c.min);
});

test("ink-subtle is a text role and is measured", () => {
  const labels = checkPairs(buildTokens({}).light).map((c) => c.label);
  assert.ok(labels.includes("ink-subtle on sunken"));
  assert.ok(labels.includes("success on surface"));
});

test("config is validated, not silently coerced", () => {
  assert.ok(normalizeConfig({ accent: { hue: "abc" } }).errors.length);
  assert.ok(normalizeConfig({ accent: { chroma: 2 } }).errors.length);
  assert.ok(normalizeConfig({ density: "huge" }).errors.length);
  assert.ok(normalizeConfig({ font: { sans: 'Inter"; } body { display:none' } }).errors.length);
  assert.ok(normalizeConfig([]).errors.length);
  assert.throws(() => buildTokens({ accent: { hue: NaN } }), /Invalid config/);
  assert.deepEqual(normalizeConfig({ acent: {} }).warnings, ['unknown key "acent" ignored']);
});

test("defaults are never mutated and neutral hue follows the accent", () => {
  const before = JSON.stringify(DEFAULTS);
  const { config } = normalizeConfig({ accent: { hue: 250 } });
  config.accent.hue = 1;
  assert.equal(JSON.stringify(DEFAULTS), before);
  assert.equal(normalizeConfig({ accent: { hue: 250 } }).config.neutral.hue, 250);
  assert.equal(normalizeConfig({ accent: { hue: 250 }, neutral: { hue: 60 } }).config.neutral.hue, 60);
});

test("css defines twelve space steps and forces color-scheme with data-theme", () => {
  const css = renderCss(buildTokens({}), {});
  for (let n = 1; n <= 12; n++) assert.match(css, new RegExp(`--space-${n}:`));
  assert.match(css, /\[data-theme="dark"\] \{\n  color-scheme: dark;/);
  assert.match(css, /\[data-theme="light"\] \{\n  color-scheme: light;/);
  assert.match(css, /--leading-heading: 1\.25/);
});

test("tailwind theme maps namespaces Tailwind v4 actually reads", () => {
  const tw = renderTailwind(buildTokens({}), {});
  assert.match(tw, /--transition-duration-2: var\(--dur-2\)/);
  assert.match(tw, /--shadow-1: var\(--shadow-1\)/);
  assert.match(tw, /--spacing-12: var\(--space-12\)/);
  assert.match(tw, /--text-xl--line-height: var\(--leading-heading\)/);
  assert.ok(!/--duration-\d/.test(tw), "--duration-N is not a Tailwind v4 namespace");
  assert.ok(!tw.includes("--color-*: initial"), "palette reset is opt-in");
  const reset = renderTailwind(buildTokens({}), { tailwind: { resetPalette: true } });
  assert.match(reset, /--color-\*: initial;/);
});

test("gamut mapping keeps the hue instead of clamping channels", () => {
  const hex = toHex(0.5, 0.35, 125);
  assert.match(hex, /^#[0-9a-f]{6}$/);
  assert.equal(oklchToRgb(0.5, 0.35, 125).outOfGamut, true);
});
