# Tokens

A screen styled by hand drifts. A screen styled by tokens cannot drift, because there are only so many values it can use and every one of them was chosen once.

Tokens are the first pass for a reason: every later change edits a name, not a value. If a component file still contains a hex code or a pixel margin after this pass, the pass is not done.

## The minimum set

Do not invent more than this. Every extra token is a decision nobody will remember.

| Group | Tokens | Rule |
| --- | --- | --- |
| Space | `space-1` … `space-12` | One scale, base 4px, geometric-ish steps. Nothing outside it |
| Type size | `text-xs` … `text-3xl` | Four used per view, the rest reserved for rare cases |
| Line height | `leading-display` 1.1, `leading-heading` 1.25, `leading-ui` 1.4, `leading-body` 1.55, `leading-loose` 1.7 | Tied to role, not chosen per component. Loose is for CJK and long-form |
| Weight | `weight-regular`, `weight-emphasis` | Two only |
| Tracking | `tracking-tight`, `tracking-normal`, `tracking-wide` | `wide` only for small caps or codes |
| Radius | `radius-control`, `radius-surface` | Two only |
| Elevation | `shadow-1`, `shadow-2` | One for popovers, one for modals. Everything else is a border |
| Motion | `dur-1` … `dur-4`, `ease-out`, `ease-in-out` | Four durations, two curves |
| Colour roles | surface, raised, sunken, border, border-strong, ink, ink-muted, ink-subtle, accent, accent-hover, accent-ink, focus, danger, success, warning | Roles, never shades, in components |
| Fonts | `font-sans`, `font-mono` | Two families maximum |

Role names describe jobs, not appearance. `--color-surface` survives a rebrand; `--color-gray-100` does not.

## Spacing scale

Base 4px, doubling with two intermediate steps. Twelve steps is enough for any interface; if something needs 72px, it is 64 or 80. The generator writes all twelve.

```css
--space-1: 0.25rem;  /*  4 */
--space-2: 0.5rem;   /*  8 */
--space-3: 0.75rem;  /* 12 */
--space-4: 1rem;     /* 16 */
--space-5: 1.5rem;   /* 24 */
--space-6: 2rem;     /* 32 */
--space-7: 3rem;     /* 48 */
--space-8: 4rem;     /* 64 */
--space-9: 6rem;     /* 96 */
--space-10: 8rem;    /* 128 */
--space-11: 12rem;   /* 192 */
--space-12: 16rem;   /* 256 */
```

Rules:

- Inside a component, use the smallest steps (1–5). Between components, 5–7. Between page regions, 7–9.
- Repeated gaps must use the same step. If a card grid is `space-5`, the section stack above it is not `space-6` "for air".
- Padding and margin come from the same scale. There is no separate inset scale.
- Optical corrections are allowed, but name them (`--space-optical-1`) and use them in one place only.

## Type scale

Pick a ratio and keep it: 1.2 for dense tools, 1.25 for most products, 1.333 for editorial display. Do not hand-tune sizes per component.

Preferred: fluid between two known widths, so mobile is not an afterthought.

```css
--text-xs:   0.75rem;
--text-sm:   0.875rem;
--text-base: 1rem;
--text-lg:   1.125rem;
--text-xl:   clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
--text-2xl:  clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem);
--text-3xl:  clamp(2rem, 1.4rem + 2.6vw, 3.5rem);
```

Line height follows the role, not the size token: display, heading, UI label, body. The Tailwind theme maps each `text-*` size to its role.

## Radius and elevation

Two radii, chosen from the product's material. A precision instrument wants 2–4px; a consumer tool can take 8–12px. Pills are a decision for one component, not a global radius.

Elevation is not a decoration budget. Use borders for structure and shadow only for things that genuinely float above the page, and then pick one of two levels. Prefer a shadow with a soft, low-opacity spread in the neutral hue over pure black.

## Colour roles and derivation

Light theme. These are starting lightnesses; `scripts/tokens.mjs` moves text and boundary roles along lightness until they clear their minimum on every surface, so the written values can end a few points darker:

```css
--color-surface:        oklch(98.4% 0.006 var(--hue-neutral));
--color-surface-raised: oklch(99.8% 0.004 var(--hue-neutral));
--color-surface-sunken: oklch(95.5% 0.008 var(--hue-neutral));
--color-border:         oklch(89% 0.012 var(--hue-neutral));   /* decorative, exempt */
--color-border-strong:  oklch(63% 0.018 var(--hue-neutral));   /* control edges: 3:1 */
--color-ink:            oklch(23% 0.020 var(--hue-neutral));   /* 7:1 */
--color-ink-muted:      oklch(45.5% 0.016 var(--hue-neutral)); /* 4.5:1 on all three surfaces */
--color-ink-subtle:     oklch(55% 0.014 var(--hue-neutral));   /* 4.5:1 on all three surfaces: it is text */
--color-accent:         oklch(54% 0.100 var(--hue-accent));    /* 4.5:1: usable as text */
--color-accent-hover:   oklch(47% 0.100 var(--hue-accent));
--color-accent-ink:     oklch(99% 0.006 var(--hue-neutral));
```

Dark theme is **derived, not inverted**:

1. Keep the hue family. Reduce chroma by about 20–30% so saturated colours do not vibrate on dark.
2. Raise the accent's lightness until it reads against a dark surface, but keep it below white so it does not glow.
3. Build elevation with lightness, not shadow: raised surfaces are lighter, sunken are darker.
4. Desaturate borders and lower contrast between surface and raised; dark interfaces need less separation, not more.
5. Re-check every contrast pair. Inversion guarantees nothing.

Never ship a dark theme whose only difference is `filter: invert()` or swapped black and white.

## Generate instead of hand-rolling

`scripts/tokens.mjs` builds a full palette in OKLCH from one hue pair, writes CSS, a Tailwind v4 `@theme inline` block and a JSON file, fits lightness so contrast holds, and reports every pair.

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

```sh
node scripts/tokens.mjs --config chisel.tokens.json --out src/styles
node scripts/contrast.mjs --tokens src/styles/tokens.json   # re-measures every pair
```

Optional: `"tailwind": { "resetPalette": true }` adds `--color-*: initial` so `bg-indigo-500` and the other stock colours stop existing. Leave it off in a project that already uses them.

Keep `chisel.tokens.json` in the repository. It is the design decision, written down.

## Wiring it into the project

**Tailwind v4** — the generated `theme.css` uses `@theme inline`, so utilities resolve to the runtime variables from `tokens.css` without defining them twice. Utilities such as `bg-surface` and `text-ink-muted` come from the roles. Set `tailwind.resetPalette` in the config (or delete the stock palette yourself) so `indigo-500` is not available. Import `tokens.css` unlayered or in a later layer than `theme`: Tailwind declares the same variable names inside `@layer theme`, and the unlayered value must win.

**Tailwind v3** — map the same variables into `theme.extend.colors` with `var(--color-*)` values.

**CSS modules or plain CSS** — import `tokens.css` once at the document root and use `var()` everywhere. No component-local constants.

**CSS-in-JS** — read the tokens from the generated JSON at build time so values are typed and cannot be typed wrong.

**React Native / SwiftUI / Flutter** — port the JSON into the platform's theme object; do not re-invent the palette by hand.

## Token audit

A pass is only finished when all of these are true:

- No hex, `rgb()` or `hsl()` outside the token file.
- No spacing value that is not a token (search for `px` in component styles).
- No component defines its own radius, shadow or duration.
- Every colour in a component is a role.
- Contrast pairs verified from `tokens.json`, not visually.
- The same tokens render both themes; nothing is hard-coded to light.
