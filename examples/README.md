# Example

Two versions of the same product. Same content, same features, same fake data. `before.html` was written the way a model writes when it has no direction. `after.html` is the same dashboard after the eight passes.

Product: **Tidepool**, coastal survey records for restoration crews.

## before.html

Every banned pattern in one page: violet radial blooms, gradient headline, glass cards with glow, emoji icons, tracked uppercase eyebrows, three equal feature cards, invented metrics, "John Doe", "Acme", centred everything, eight gradients, `transition: all`, hover scaling.

```sh
node ../scripts/detect.mjs before.html
```

## after.html

- Direction taken from the subject: salt, sand, weathered instruments.
- Sand-tinted paper neutrals, one oxidised teal accent, used three times.
- One focal moment: the salinity trace crossing its target, with direct labels.
- Table over cards; tabular numerals; right-aligned readings.
- Status by shape and label, not colour alone: filled circle, diamond, hollow ring.
- Full dark theme derived by lightness, not inversion.
- Keyboard skip link, visible focus, labelled chart, `aria-current`, real captions.
- Three spacing distances repeat across the page.
- Two weights and four size roles. Measured text pairs ≥ 4.5:1 and control edges ≥ 3:1 in both themes; a test checks this.
- 44px targets on touch, a reduced-motion path, and chart labels that scale up when the SVG shrinks on phones.

```sh
node ../scripts/detect.mjs after.html   # 0 findings
```

## Read the diff

Open both at 1440px, then at 375px. The differences worth copying:

1. The accent is a decision, not a default.
2. The chart is the only thing allowed to be interesting.
3. Numbers are set for comparison, not for decoration.
4. Status reads without colour.
5. Nothing moves on hover except a background step and a border.

Neither file is a template. The next screen for the same product should look related but not identical — same tokens, different focal moment.
