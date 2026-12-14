# Changelog

All notable changes to Chisel are recorded here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning follows [Semantic Versioning](https://semver.org/).

## [4.0.1] — 2026-12-14

### Fixed

- `outline-none` was excused by any mention of `:focus-visible`, including `focus-visible:outline-none`, `:focus-visible { outline: none }` and `focus-visible:ring-0`, which remove the indicator themselves. Only a visible focus style — ring, border, shadow, background, underline or a non-zero outline — excuses a reset now. `references/audit.md` describes the same rule.
- The test suite failed on a CRLF checkout (`core.autocrlf=true` on Windows) because the frontmatter parser matched `\n` only. `.gitattributes` pins LF and the parser accepts both endings.
- Unknown short flags such as `-z` were treated as file paths and produced a confusing error. They are usage errors that name the flag.
- `contrast.mjs --tokens` kept a stored "pass" when a role was missing from a hand-edited `tokens.json`. A missing role now fails.
- CI runs the current Node release as well (20, 22, 24 and 26).

## [4.0.0] — 2026-12-14

Major release: generated tokens changed (contrast now fitted, new role-named line heights), the scanner rule set grew from 27 to 33, and the skill name is now `chisel`.

### Breaking

- `SKILL.md` frontmatter `name` is `chisel` (was `Chisel`). Agent Skills loaders such as OpenCode require lowercase kebab-case matching the folder.
- `--leading-tight` is replaced by role-named `--leading-display` (1.1), `--leading-heading` (1.25) and `--leading-ui` (1.4); `--leading-body` and `--leading-loose` stay. `references/tokens.md` described roles, the generator did not.
- Generated colours moved. Light `accent` is darker when needed so it reads as text (4.5:1) on surface; `ink-subtle`, `border-strong`, `danger`, `success` and `warning` are fitted per scheme. Regenerate `tokens.css`.
- When a config sets only `accent.hue`, the neutral hue now follows it instead of silently staying at 196. Set `neutral.hue` to pin it.
- Invalid configs (`NaN` hue, unknown `density`, quotes in a font name) now exit 2 with a message. They used to produce `#NaNNaNNaN` or unsafe CSS.

### Fixed

- `node --test test/` crashed on Node 22+. Everything now uses `node --test`, and CI runs Node 20, 22 and 24.
- `tokens.mjs` exited 1 for valid hues (for example 125° at high chroma) because `accent-ink` on `accent` fell under 4.5:1. Lightness is fitted; a 4,800-palette sweep and a test guard it.
- Contrast was rounded to two decimals before comparison, so 4.496 passed as 4.5. Ratios are compared exactly and displayed truncated.
- `ink-subtle` was ~4.0:1 in light themes and never checked. It is now a text role, and `success`, `warning`, `danger` are checked at 4.5:1 on all three surfaces.
- Tailwind theme: `--duration-N` is not a Tailwind v4 namespace (`duration-2` compiled to `2ms`) and `shadow-1` never existed. Now `--transition-duration-N` and `--shadow-N`; spacing covers 1–12; `text-*` utilities take role line heights. Verified by compiling with Tailwind 4.3.
- `--space-11` and `--space-12` were documented but not generated.
- Forced `[data-theme]` blocks did not set `color-scheme`, so form controls and scrollbars followed the OS instead.
- Out-of-gamut colours were channel-clamped, which shifts hue. They are now gamut-mapped by reducing chroma.
- `--accent` / `--neutral` without a config mutated the shared defaults; `--accent` with no value became hue 1.
- `contrast.mjs --tokens file` (as documented in README and `tokens.md`) threw; it now checks the whole palette, and re-measures instead of trusting stored results. `--json` works in palette mode. `--scheme` filters.
- Unknown CLI flags were silently ignored in every script. They are errors now.
- Scanner false positives: `exclamation` fired on `=>`, `{!x && …}` and `!=`; `outline-none` was excused by its own `focus:outline-none`, or by a bare `:focus { outline: none }`, and ignored a single occurrence.
- `shot.mjs` saved the 375px DOM as "original"; it saves the widest. HTML is escaped, a missing Chromium exits 2 with the install hint.
- `examples/after.html` broke its own gates: `ink-subtle` 3.6:1, control borders 2.1:1, 36px and 34px targets, five font weights, a dozen sizes, a focus ring clipped by `overflow: hidden`, no reduced-motion path, chart labels shrinking to ~5px on phones, `div` lists, an 11px label. All fixed and now tested.
- Docs: `tokens.md` colour values and `border-strong` (76% failed 3:1), `direction.md` neutral chroma written as "3–8%", `components.md` "white" destructive text, target size stated three ways, portable prompt "~10 steps" vs twelve, CHANGELOG "15 tests" (there were 23).

### Added

- Six scanner rules: `img-alt`, `zoom-lock` (P0), `clickable-div`, `autoplay`, `tiny-text`, `font-cdn`. `marketing-filler` also catches `empower`, `robust`, `intuitive`, `delightful`, `ecosystem`, `trusted by`; `hover-scale` also catches CSS `:hover { transform: scale() }`.
- `detect.mjs --fail-on P0|P1|P2|none`, `scanText()` export, skipped-file report for bundles over 1.5 MB, case-insensitive extensions, O(log n) line lookup.
- Config validation with warnings for unknown keys; `tailwind.resetPalette`; `tokens.json` `schema: 2`.
- Shared `scripts/lib/color.mjs` and `scripts/lib/cli.mjs`.
- `references/audit.md` lists every scanner rule; a test keeps it complete.
- 85+ tests: palette sweep, CLI exit codes, scanner edge cases, example contrast, type budget, version consistency, frontmatter validity.

## [3.0.0] — 2026-12-13

First public release. Owner: [johirxofficial](https://github.com/johirxofficial).

### Added

- `SKILL.md` with triage (rebuild / refine / verify), eight ordered passes and a gate per pass.
- Thirteen references: audit catalogue, direction, tokens, type, colour, space and layout, components, copy, motion, visuals, i18n, platforms, reporting.
- `scripts/detect.mjs` — 27 rules for generation artefacts, with file and line, severity, `--json` and a CI exit code.
- `scripts/tokens.mjs` — OKLCH palette from one hue pair; writes `tokens.css`, Tailwind v4 `@theme inline`, `tokens.json` and a contrast report.
- `scripts/contrast.mjs` — WCAG ratios for any pair, a whole palette, or one named pair.
- `scripts/shot.mjs` — optional Playwright screenshots at several widths, plus a saved copy of the rendered page for link-only audits.
- `portable/chisel-prompt.md` — a one-file version for chat models with no skill support.
- `examples/before.html` and `examples/after.html` — the same product, before and after the passes.
- 15 tests covering colour maths, contrast, palette generation, CSS output and every scanner rule.

### Fixed

- Tailwind `@theme` output referenced its own variables (`--color-surface: var(--color-surface)`), which is a cyclic declaration. It is now `@theme inline`, so utilities inline the runtime variable.
- Generated shadows used the light-theme border colour, which read as a light halo in dark mode. They are neutral black now.
- `shot.mjs` claimed to save the page for link-only audits but only captured images. It now writes `<slug>-original.html` with a `<base>` tag.
- Script entry-point detection broke on paths containing spaces or `%`. All scripts use `pathToFileURL`.
- Example dashboard used three inline `style` attributes that its own rules ban.
- README listed 24 scanner rules; the scanner has 27. A test now guards the count.
- `--name` help text described a filename prefix that was never used; it names the report now.

### Notes

- Node 20 or newer for the scripts. No runtime dependencies.
- Playwright and ffmpeg are never required; screenshots are optional.
