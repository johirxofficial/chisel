# Report

The report is a work product, not a victory lap. It should let someone who was not in the room understand what was wrong, what was decided, and how to check it.

Keep it under a page and a half. Link to artifacts instead of pasting them.

## Audit summary

One table, sorted by severity. No prose before it.

```markdown
| Sev | Finding | Location | Fix |
| --- | --- | --- | --- |
| P0 | Body text at 3.1:1 on surface | app/globals.css:44 | Use ink-muted token |
| P1 | Gradient headline text | components/Hero.tsx:21 | Solid ink, display scale |
| P1 | Six feature cards, equal weight | app/page.tsx:60–112 | Lead item + list |
| P2 | 17px and 23px body sizes | components/* | Snap to scale |
```

Then two or three sentences at most: what kind of screen this is, what the main problem was, and which mode you ran (rebuild, refine, verify).

## Direction

The six lines, verbatim:

```markdown
Subject:      coastal survey records for restoration crews
Character:    exact, weathered, calm
Palette:      oxidised teal accent on sand-tinted neutrals
Type:         humanist sans for UI, tabular numerals for readings
Focal moment: the salinity trace across the current window
Signature:    site codes in a fixed narrow monospace column
```

If the user approved changes to it, note them in one line.

## What changed, by pass

Only passes that produced something. One or two lines each.

```markdown
**System** — introduced `tokens.css` and removed 41 hard-coded values.
**Structure** — 12-column grid, 7/5 hero, 88rem cap; single column under 768.
**Type** — four roles, one size jump, 66ch measure, tabular numerals.
**Colour** — teal accent limited to trace, primary action, live dot; dark theme derived.
**Chrome** — one button set, one input style, panels instead of cards in the station list.
**Words** — labels name objects; empty and error states written.
**Detail** — overflow, zero-data, slow sync and RTL cases designed.
**Motion** — three durations, reduced-motion path, no hover scaling.
```

## What you deliberately did not change

This section protects trust. List:

- Copy meaning, IA, features, routes, components kept.
- Any finding left in place and why (for example, a P1 that needs a product decision).
- Anything that requires the owner: brand assets, real data, a CMS field, a legal review.

## Evidence

- Before/after at 320px, 768px and 1440px, same route and theme.
- Greyscale screenshot showing the focal moment.
- Contrast results from `scripts/contrast.mjs`.
- Scanner diff: before and after counts.
- Model, date, and which mode ran.

## Handoff

Short, concrete, for whoever owns the code next:

```markdown
- Tokens live in src/styles/tokens.css; edit chisel.tokens.json and regenerate.
- The focal chart reads from `useSalinitySeries`; swap the data source in one place.
- The dark theme was derived, not designed; confirm the accent with brand before launch.
- Three P2s remain: footer alignment, stale tooltip, and the export dialog's focus return.
```

## Honesty rules

- Do not claim a state was designed if it was not.
- Do not claim contrast was checked without output.
- Do not describe a redesign as a polish, or the reverse.
- If the run was truncated, say which passes were not finished.
- If the screen was already good, the report is short and says so.
