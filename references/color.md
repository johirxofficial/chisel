# Colour

Colour is the fastest way to make a screen look generated, because generators reach for the same three moves: a violet-to-blue gradient, a glow, and an accent repeated until it means nothing.

The fix is not less colour. It is colour with a job.

## Assign roles, then stop

| Role | Where it may appear | Budget |
| --- | --- | --- |
| Surface | Page, panels, inputs | Unlimited |
| Raised | Popovers, modals, sticky headers | Only things that float |
| Sunken | Wells, inactive regions, code blocks | As needed |
| Border | Structure, dividers, control outlines | Unlimited |
| Ink | Primary text, icons | Unlimited |
| Ink muted | Secondary text, metadata | Unlimited |
| Ink subtle | Captions, units, axis labels. Still text: 4.5:1 | Unlimited |
| Accent | Focal moment and primary action | Three uses per view |
| Accent ink | Text and icons on accent | Only on accent |
| Focus | Focus ring | Every interactive element |
| Danger / success / warning | Status only, with a non-colour cue | Only when true |

Accent budget is the whole discipline. Pick the three: usually the focal visual, the primary button, and one live indicator. Links can be ink with an underline; active nav can be a rule or a weight change. Anything that wants accent and did not make the three stays ink.

## Build neutrals with a temperature

Never use `#fff`, `#000` or pure `#888`. Tint neutrals toward the product's hue at low chroma, and keep the tint consistent from surface to border.

Warm (editorial, material): hue 60–90, chroma 0.004–0.012 (OKLCH). Cool (instrument): hue 220–260. Exact hue match to accent is allowed and is the safest default.

The steps that matter: surface, sunken, border, border-strong, ink-muted, ink. Six is enough; a full 50–900 ramp invites misuse.

## Contrast, measured

| Content | Minimum | Target |
| --- | --- | --- |
| Body text | 4.5:1 | 7:1 |
| Large text (≥24px, or ≥19px bold) | 3:1 | 4.5:1 |
| UI boundary and icons | 3:1 | 3:1 |
| Focus ring against adjacent colours | 3:1 | 4.5:1 |
| Disabled text | exempt | still readable, ~3:1 |
| Decorative | exempt | must not carry meaning |

Compute, do not eyeball. `node scripts/contrast.mjs "#2b2b2b" "#faf8f4"` for a pair, `--pair ink surface --tokens tokens.json` for roles, or `--tokens tokens.json` alone for the whole palette. Ratios are truncated, so 4.496 reads as 4.49 and fails.

Muted and subtle text are the usual casualty: measure both on the sunken surface too, it is the darkest background they sit on. `#888` on white is 3.5:1 and fails for body. Darken to `#6b6b6b` (5.3:1) or darker.

## Gradients

Allowed when they describe light: metal falloff, sky, depth in a scene, a soft vignette behind a rendered object. Rules:

- Stops stay within one hue family, or move along lightness only.
- No gradient as a button fill, a text fill, or a border on a control.
- No conic rainbow, no mesh gradient as a background, no animated gradient.
- If the gradient is removed and the screen loses meaning, it was doing the focal moment's job by accident. Reconsider.

## Dark theme

Derive it. Six rules:

1. Backgrounds are not black. Use a dark tinted neutral around 12–18% lightness.
2. Elevation is lightness: raised surfaces are lighter than the page, sunken are darker.
3. Reduce accent chroma 20–30%; increase lightness until the accent reads at 4.5:1 against the page.
4. Borders become lighter than the surface but usable, not glowing. Never use white at low opacity for text.
5. Shadows barely read on dark. Use borders and lightness for separation.
6. Re-check every pair. Inversion fails contrast more often than not.

Ship dark only if every screen was checked in it. A half-finished dark theme is worse than none.

## Colour-blindness and state

Never use hue alone. Pair with:

- position (status column),
- shape (filled vs hollow dot),
- icon (check, dash, cross),
- text (label on the badge),
- weight (active vs inactive row).

Test the palette in a deuteranopia simulation before shipping. Red/green status pairs are the classic failure.

## Anti-patterns

- Violet/indigo/cyan as the default accent, especially as a gradient.
- Glow: `box-shadow: 0 0 40px rgba(99,102,241,.5)`.
- Glassmorphism: translucent white panels with `backdrop-filter: blur()`.
- Gradient text on a headline.
- Rainbow chart palettes with eight categorical colours.
- Accent-coloured borders on every card.
- Neutral text at 0.5 opacity to look "subtle".
- Coloured shadows that tint the whole page.
- Dark mode as `#000` with white text and saturated accents.
- Status dots with no label and no shape difference.

## Colour gate

- Every colour is a role token.
- Accent on three elements or fewer.
- All text pairs verified numerically; failures fixed at the token level.
- Greyscale screenshot still conveys every state.
- Dark and light both pass, on every screen touched.
- No gradient, glow or blur left that cannot be explained in one sentence.
