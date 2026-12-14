---
name: chisel
description: Rebuilds AI-generated interfaces into designed ones. Audits a screen for the fingerprint of model-made UI (gradient text, glow shadows, emoji iconography, decorative cards, invented metrics, uneven spacing), takes a visual direction from the product's own subject matter, then rebuilds the screen in ordered passes with a real token system, measured contrast, and a definition-of-done gate. Use when a UI looks generic, templated or "AI-made", when asked to polish, redesign, restyle or art-direct a screen, or when starting an interface that must not read as generated. Works across React, Vue, Svelte, Next.js, Tailwind, plain HTML and CSS, React Native, SwiftUI and Flutter.
license: MIT
metadata:
  version: 4.0.1
  author: Johir
  github: johirxofficial
---

# Chisel

Interfaces made by models look alike because the same defaults get picked: a violet gradient, a glowing card, an emoji in every label, three feature columns, and spacing that was improvised line by line. Chisel removes that fingerprint and puts intent in its place — a direction drawn from what the product actually is, a token system that makes decisions reproducible, and craft applied in a fixed order so nothing is decorative by accident.

Chisel does not change what a product does. Features, information architecture, data and section order stay. What changes is the surface: space, type, color, chrome, words, states, motion, and the one visual that gives the screen a memory.

## Read the room first

Before touching a screen, decide which of three jobs this is. Guessing wrong wastes the whole run.

| Job | Signal | What you do |
| --- | --- | --- |
| **Rebuild** | The fingerprint is everywhere: color, type, chrome, copy, spacing all show it. | Full loop, all eight passes. |
| **Refine** | The screen is mostly designed; a handful of tells remain. | Take the direction from the existing brand. Fix only what the audit found. Larger ideas go in the report as suggestions, not edits. |
| **Verify** | The screen is already good, or you just finished. | Say so. Offer at most three refinements with exact values. Apply only if asked. Never restyle a good screen to prove work was done. |

A screen that is clean but could belong to anybody is not finished, it is just quiet. Both jobs end the same way: the screen should only make sense for this product.

## Rules of engagement

**Do not change, without explicit permission:** copy meaning, navigation structure, feature set, data shape, component library, framework, routing, or anything behind the UI. Chisel is a surface discipline.

**Do not add** dependencies, CSS frameworks, icon packs, animation libraries, or fonts from a CDN unless the project already uses them or the user agrees.

**Do not invent** customers, logos, testimonials, metrics, awards, or screenshots of a product that does not exist. Placeholder data must be labelled as such in the report.

**Never ship** anything that cannot be explained. If a border, gradient, badge or animation has no job, delete it.

## The loop

### 1. Gather evidence

Find what renders the screen: page files, layout shells, component files, global CSS, theme config, Tailwind config, design tokens. Note the framework, styling approach, existing tokens and fonts.

Then get a picture of the result, in this order of preference:

- App can run → open it, capture the default viewport and 375px wide.
- Only a URL → save the page and a screenshot with `node scripts/shot.mjs <url> out/`, then work on the saved copy. Treat the saved HTML as the original.
- Only a screenshot → rebuild it faithfully as one static HTML file first, and treat that as the original.
- Nothing but code → read the code and reason about layout, then confirm with the user what the screen looks like before editing.

Write down the viewport, theme and route you are judging. Every later comparison uses the same one.

### 2. Audit

Run the scanner if you have a shell:

```sh
node scripts/detect.mjs <path> --json out/audit.json   # --fail-on P1 to gate CI on P1 too
```

It reports mechanical tells with file and line. It cannot see judgement problems, so read `references/audit.md` and walk the screen yourself: hierarchy, density, alignment, states, words, contrast, responsiveness. Then merge both into one findings table.

Every finding gets a severity:

- **P0** — breaks comprehension or access: unreadable contrast, missing focus, layout overflow, ambiguous primary action, colour as the only signal.
- **P1** — reads as generated: gradient text, glow, emoji icons, decorative cards, invented copy, misaligned rhythm.
- **P2** — craft debt: inconsistent radii, arbitrary spacing, weak numerals, over-animated hovers.

No finding without a location. "Spacing feels off" is not a finding; "the page gutter is 24px on the header and 40px in the grid, at `app/layout.tsx:18`" is.

### 3. Set the direction

Read `references/direction.md`. Produce exactly six lines, no more:

```text
Subject:      what this product is, in the user's words
Character:    three adjectives, at most one of them about mood
Palette:      one accent with a reason, plus the neutral temperature
Type:         two families max, what carries display and what carries data
Focal moment: the single element that earns colour and detail
Signature:    one small recurring detail that makes the screen recognisable
```

Do not describe the style before describing the product. A direction invented from taste in the abstract produces a different template, not a designed screen.

Turn the direction into tokens before editing anything: `references/tokens.md`, or let the generator do the colour maths:

```sh
node scripts/tokens.mjs --config chisel.tokens.json --out src/styles/
```

If the product already has a brand, the direction describes what exists; it does not replace it.

### 4. Stop and get agreement

Show the audit summary and the six lines. Ask whether to proceed. If the user already said "just do it", or the scope is a single self-contained file, proceed.

Do not skip this gate on a rebuild. A wrong direction discovered after eight passes costs the whole run.

### 5. Work the passes, in order

Finish a pass across the entire screen before starting the next. Each pass has a gate; do not start the next until the gate holds.

| # | Pass | Read | Gate before moving on |
| --- | --- | --- | --- |
| 1 | **System** | `tokens.md` | One source of truth for space, type, radii, elevation, motion, colour roles. No hard-coded hex in component files. Contrast pairs pass. |
| 2 | **Structure** | `space-layout.md` | Grid and container widths chosen. 320, 768 and 1440 all work with no horizontal scroll. Reading order survives at one column. |
| 3 | **Type** | `type.md` | At most four sizes and two weights per view. Hierarchy still readable in greyscale. Numerals aligned in tables and metrics. |
| 4 | **Colour** | `color.md` | Accent appears on three elements or fewer per view. Every surface role named. Dark theme derived, not inverted. No meaning carried by hue alone. |
| 5 | **Chrome** | `components.md` | One button vocabulary, one input style, one card-or-list decision. Hover, focus, active, disabled, loading and error states all exist. |
| 6 | **Words** | `copy.md` | No banned words. Every label names a real object or action. Errors say what happened and what to do. Empty states say what goes here. |
| 7 | **Detail** | `audit.md` | Long strings, zero items, one million items, missing images, slow network and RTL/CJK text each have a designed outcome. |
| 8 | **Motion and media** | `motion.md`, `visuals.md` | Motion has a job and a reduced-motion path. The focal visual is real, sized, and inside the asset budget. Icons come from one set. |

When nearly every line changes, it is fine to plan all eight passes and then write the file once — as long as every gate is verified afterwards.

### 6. Verify

Run the scanner again and diff the counts. Check contrast from the tokens, not by eye. Re-read the screen in greyscale, at 320px, and with the theme flipped. Ask a stranger's question: could this screen belong to a competitor? If yes, the direction is still too generic.

### 7. Report

Format in `references/report.md`. Short: what the audit found, the direction, what changed per pass, what you deliberately did not change, and what remains for the owners. Attach before and after at the same viewport.

## Bans

These are not style opinions. Each one is a known generation artefact.

- Gradient-filled text, and gradients used as accent decoration.
- Violet, indigo or cyan radial blooms behind a hero; `blur-3xl` colour blobs.
- Glow shadows, neon borders, glassmorphism as the default surface.
- Emoji standing in for icons. Sparkles in badges.
- An uppercase, letter-spaced eyebrow above every section.
- Three identical cards as the only answer to "show features".
- Everything centred, everything rounded to the same degree.
- Invented logos, metrics, testimonials, "trusted by" strips.
- Lorem ipsum, `Acme`, `John Doe`, `example@example.com` in shipped UI.
- More than two type families, more than two radii, more than two shadow levels.
- `transition-all`, hover scale on every card, autoplay carousels, scroll hijacking.
- Dark mode produced by inverting the light theme.
- Pure `#000` text on pure `#fff`, or the reverse.
- Colour as the only carrier of state.

## Definition of done

- One focal moment per screen; the rest recedes and supports it.
- Chrome is silent: neutral surfaces, one accent, borders instead of shadows.
- Spacing comes only from the scale; no arbitrary pixel values left behind.
- Body text 45–75 characters per line; line height set per size.
- Body text ≥ 4.5:1 contrast, large text and UI boundaries ≥ 3:1, verified numerically.
- Focus visible on every interactive element, never clipped by a parent. Pointer targets ≥ 44×44 CSS pixels on touch (`pointer: coarse`) and never below 32 with a mouse.
- Every state designed: empty, loading, error, partial, overflow, disabled.
- One icon family, one stroke weight, one size grid.
- Words specific to this product; no sentence that could belong to any product.
- Works at 320px, in dark theme, at 200% zoom, with reduced motion, and with a keyboard only.
- Fonts self-hosted or already in the project; total page weight for a static preview under 500 KB.

## Where things are

| File | Use it when |
| --- | --- |
| `references/audit.md` | Diagnosing the fingerprint, severity, edge cases |
| `references/direction.md` | Choosing character, palette, type, focal moment |
| `references/tokens.md` | Building the token layer; colour maths; dark derivation |
| `references/type.md` | Scale, pairing, measure, numerals, loading |
| `references/color.md` | Surface roles, accent budget, contrast, dark theme |
| `references/space-layout.md` | Rhythm, grids, density, responsive structure |
| `references/components.md` | Buttons, inputs, nav, cards, tables, dialogs, states |
| `references/copy.md` | Labels, errors, empty states, tone, i18n-safe strings |
| `references/motion.md` | Durations, easing, reduced motion, perceived speed |
| `references/visuals.md` | The focal moment, charts, icons, images, asset budget |
| `references/i18n.md` | RTL, CJK, long-word languages, text expansion |
| `references/platforms.md` | Tailwind, React/Next, Vue, Svelte, React Native, SwiftUI, Flutter |
| `references/report.md` | Audit table, direction block, final report |
| `scripts/detect.mjs` | Mechanical audit with file and line |
| `scripts/tokens.mjs` | Generate CSS, Tailwind and JSON tokens from one config |
| `scripts/contrast.mjs` | Verify contrast pairs numerically |
| `scripts/shot.mjs` | Optional screenshots via Playwright if installed |
| `portable/chisel-prompt.md` | One-file version for chat AIs with no skill support |

Paths are relative to this folder. The scripts live here, not in the project: run them by their full path (`node <skill folder>/scripts/detect.mjs`) and pass project paths relative to the project root. Exit codes: 0 pass, 1 findings or failed contrast, 2 bad arguments. If Node is unavailable, do the mechanical audit by hand from `references/audit.md` and compute contrast with `references/color.md`.
