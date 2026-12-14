# Chisel

[![version](https://img.shields.io/badge/version-4.0.1-14615a)](CHANGELOG.md)
[![license](https://img.shields.io/badge/license-MIT-14615a)](LICENSE)
[![node](https://img.shields.io/badge/node-%E2%89%A520-14615a)](package.json)
[![tests](https://github.com/johirxofficial/chisel/actions/workflows/test.yml/badge.svg)](https://github.com/johirxofficial/chisel/actions/workflows/test.yml)

**A design skill for AI coding agents.** It turns interfaces that look machine-made into interfaces that look designed — and gives any model the method to do it.

Most AI-generated UI fails in the same places: violet gradients, glowing cards, emoji icons, three equal feature columns, invented metrics, copy that promises feelings, and spacing that changes from block to block. Chisel is an agent skill that names those failures, derives a visual direction from the product itself, and rebuilds the screen in ordered passes with real design tokens and a measurable definition of done.

It does not change what a product does. It changes how it presents itself.

Built and maintained by [Johir](https://github.com/johirxofficial).

## What it looks like

![The Chisel example dashboard: a coastal survey table with one teal accent, four type roles, tabular numerals and a single focal chart](assets/after.jpg)

*`examples/after.html` — the same Tidepool dashboard, rebuilt.*

| | Before | After |
| --- | --- | --- |
| Direction | none | drawn from the product's subject |
| Colour | gradient accent, glow, glass | one accent, three uses, quiet chrome |
| Spacing | improvised | one scale, four repeating distances |
| Type | many sizes, no measure | four roles, 66ch measure, tabular numerals |
| States | hover only | full matrix, keyboard, reduced motion |
| Verification | "looks better" | contrast checks, scanner diff, gate list |

Open `examples/before.html` and `examples/after.html` in a browser. Same fake product, same content, same features. Only the craft changed.

```sh
node scripts/detect.mjs examples/before.html   # 60+ findings
node scripts/detect.mjs examples/after.html    # 0 findings
```

## Install

Chisel is a plain `SKILL.md` directory with references and Node scripts. Any agent that can read files and run shell commands can use it.

**OpenCode**

```sh
git clone https://github.com/johirxofficial/chisel
mkdir -p ~/.config/opencode/skills
cp -r chisel ~/.config/opencode/skills/
```

Or keep it per project: copy it to `.opencode/skills/chisel/`. It is discovered automatically.

**Claude Code**

```sh
mkdir -p ~/.claude/skills
cp -r chisel ~/.claude/skills/
```

For one project only, use `.claude/skills/` inside that project. Then run `/chisel` or just ask for it by name.

**Codex and other `~/.agents` tools**

```sh
mkdir -p ~/.agents/skills
cp -r chisel ~/.agents/skills/
```

**Cursor, Windsurf, Cline, Gemini CLI, Antigravity**

Point the tool at `SKILL.md` as a rule, or copy the directory into its skills folder. The instructions are model-agnostic and contain no vendor-specific calls.

**Chat-only models**

Paste `portable/chisel-prompt.md` into the conversation. It is a self-contained version with the audit, the passes, the bans and the done list, for models that cannot load files.

## Use

Ask in your own words. The skill is written to be picked up when a UI looks generic.

```text
Clean up this dashboard. It looks like every other AI-generated SaaS page.
Audit the landing page and rebuild the hero, keep the rest.
Does this settings screen look designed? Fix what is wrong, leave what is good.
Start a new invoicing app that must not look templated.
```

A run has three possible scopes, and Chisel decides which one before editing:

- **Rebuild** — the fingerprint is everywhere. Full eight-pass treatment.
- **Refine** — the screen is mostly designed. Fix what the audit found, keep the brand.
- **Verify** — the screen is already good. Say so, suggest at most three refinements.

It audits first, proposes a six-line direction, and waits for agreement before touching code. If the screen is fine, it says so and stops.

## The eight passes

Each pass finishes across the whole screen before the next starts, and each has a gate that must hold.

1. **System** — one token layer: space, type, radii, elevation, motion, colour roles.
2. **Structure** — grid, containers, reading order, narrow screens.
3. **Type** — four roles, measure, numerals, hierarchy that survives greyscale.
4. **Colour** — surface roles, accent budget, measured contrast, derived dark theme.
5. **Chrome** — one button set, one input style, cards only where they are the right container.
6. **Words** — labels that name objects, errors with a cause and a next step.
7. **Detail** — empty, loading, error, overflow, long strings, RTL and CJK.
8. **Motion and media** — motion with a job, reduced-motion path, one honest focal visual.

## Tools

Small, dependency-free Node scripts. They work offline and never install anything.

| Command | Does |
| --- | --- |
| `node scripts/detect.mjs <path>` | Scans source for 33 known generation artefacts, with file and line. `--json` for a machine-readable audit, `--fail-on P1` to gate CI. |
| `node scripts/tokens.mjs --config chisel.tokens.json --out src/styles` | Builds an OKLCH palette from one hue pair, writes `tokens.css`, a Tailwind v4 `@theme inline`, and `tokens.json`. |
| `node scripts/contrast.mjs "#111" "#fafafa"` | WCAG contrast for any pair, or `--tokens tokens.json` to re-measure a whole palette. Ratios are truncated, never rounded up to a pass. |
| `node scripts/shot.mjs <url\|file> out/` | Optional screenshots via Playwright, plus a saved copy of the rendered page for link-only audits. |

Example config:

```json
{
  "name": "tidepool",
  "accent": { "hue": 196, "chroma": 0.1 },
  "neutral": { "hue": 196, "chroma": 0.012 },
  "font": { "sans": "Inter", "mono": "IBM Plex Mono" },
  "radius": { "control": 6, "surface": 10 },
  "density": "comfortable"
}
```

The generator fits lightness until every text and UI role clears its minimum on every surface it can sit on, prints every pair, and exits non-zero if one still fails. Set `"tailwind": { "resetPalette": true }` to drop the stock Tailwind palette from the generated theme.

## What is inside

```text
chisel/
├── SKILL.md                 the method the agent loads
├── references/
│   ├── audit.md             the fingerprint catalogue, severity, edge cases
│   ├── direction.md         deriving character from the product
│   ├── tokens.md            token architecture and dark derivation
│   ├── type.md              scale, measure, numerals, loading
│   ├── color.md             roles, accent budget, contrast
│   ├── space-layout.md      rhythm, grids, density, responsive
│   ├── components.md        buttons, inputs, nav, tables, dialogs, states
│   ├── copy.md              labels, errors, empty states, banned words
│   ├── motion.md            durations, reduced motion, perceived speed
│   ├── visuals.md           the focal moment, charts, images, budget
│   ├── i18n.md              RTL, CJK, expansion, plurals
│   ├── platforms.md         Tailwind, React, Vue, Svelte, RN, SwiftUI, Flutter
│   └── report.md            audit table and final report
├── scripts/                 detect · tokens · contrast · shot (+ lib/ shared maths and arg parsing)
├── examples/                the same product, before and after
├── portable/                a one-file prompt for chat-only models
├── test/                    node --test (unit, CLI and example-gate tests)
├── chisel.tokens.json       example token config
├── CHANGELOG.md
└── CONTRIBUTING.md
```

## Design principles

- **Intent over minimalism.** The goal is not fewer elements, it is every element having a reason.
- **One focal moment.** Colour, detail and size go to the thing worth remembering; everything else recedes.
- **Measured, not eyeballed.** Contrast, spacing and targets have numbers. "Feels cleaner" is not evidence.
- **Subject before style.** A direction derived from the product's material, unit of work and audience beats any trend.
- **Nothing invented.** No fake customers, metrics or awards. Sample data is plausible and labelled.
- **Stop when it is good.** Rewriting a designed screen to show effort is a failure mode, not a service.

## Test

```sh
node --test
```

Runs on Node 20, 22, 24 and 26.

## License

MIT. Use it, change it, ship it commercially. A link back is welcome but not required.
